import "server-only";
import { access } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Movie } from "@/types";
import type { MovieInput, MovieQuery } from "./contracts";
import { CatalogError, catalogWrite, conflict, missing, pageResult } from "./core";

const fallback = "/assets/backgrounds/dune.webp";
export const movieSelect = {
  publicId: true, slug: true, title: true, synopsis: true, tagline: true, durationMinutes: true,
  language: true, year: true, status: true, audienceRating: true, ageRating: true, artwork: true,
  artworkAlt: true, poster: true, backdrop: true, featured: true, cast: true, crew: true, titleOffsetY: true,
  genres: { select: { name: true }, orderBy: { name: "asc" } },
} satisfies Prisma.MovieSelect;
type MovieRow = Prisma.MovieGetPayload<{ select: typeof movieSelect }>;
function credits(value: Prisma.JsonValue): Movie["cast"] {
  return Array.isArray(value) ? value.flatMap(item => {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.name !== "string" || typeof item.role !== "string") return [];
    return [{ name: item.name, role: item.role }];
  }) : [];
}
export function movieDto(row: MovieRow) {
  const { publicId, genres, titleOffsetY, status, cast, crew, ...details } = row;
  return { ...details, id: publicId, genre: genres.map(g => g.name).join(", "), genres: genres.map(g => g.name),
    status: status === "now-showing" ? "now-showing" : "coming-soon",
    cast: credits(cast), crew: credits(crew), titleOffsetY: titleOffsetY ?? undefined, showtimeIds: [] as string[],
  } satisfies Movie & { featured: boolean; genres: string[] };
}
export const findMovie = cache(async (id: string) => {
  const row = await prisma.movie.findUnique({ where: { publicId: id }, select: movieSelect });
  return row ? movieDto(row) : null;
});
export async function listMovies({ q, genre, language, status, page, limit }: MovieQuery) {
  const where: Prisma.MovieWhereInput = {
    ...(genre && { genres: { some: { name: genre } } }), ...(language && { language }), ...(status && { status }),
    ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { genres: { some: { name: { contains: q, mode: "insensitive" } } } }] }),
  };
  const [rows, total] = await Promise.all([
    prisma.movie.findMany({ where, select: movieSelect, orderBy: { id: "asc" }, skip: (page - 1) * limit, take: limit }),
    prisma.movie.count({ where }),
  ]);
  return pageResult(rows.map(movieDto), total, page, limit);
}
export async function movieLanguages() {
  return (await prisma.movie.findMany({ distinct: ["language"], select: { language: true }, orderBy: { language: "asc" } })).map(row => row.language);
}
export function movieOptions(includeId?: string) {
  return prisma.movie.findMany({
    where: { OR: [{ status: "now-showing" }, ...(includeId ? [{ publicId: includeId }] : [])] },
    select: { publicId: true, title: true }, orderBy: { title: "asc" },
  });
}
export async function homeMovies() {
  const [featured, spotlight] = await Promise.all([
    prisma.movie.findFirst({ where: { featured: true }, orderBy: { id: "desc" }, select: movieSelect }),
    prisma.movie.findMany({ where: { featured: false }, orderBy: { id: "asc" }, take: 3, select: movieSelect }),
  ]);
  return { featured: featured ? movieDto(featured) : null, spotlight: spotlight.map(movieDto) };
}
export async function relatedMovies(id: string, genres: string[]) {
  const select = { select: movieSelect, orderBy: { id: "asc" } } as const;
  const matches = await prisma.movie.findMany({ ...select, where: { publicId: { not: id }, genres: { some: { name: { in: genres } } } }, take: 3 });
  const rest = matches.length < 3 ? await prisma.movie.findMany({
    ...select, where: { publicId: { notIn: [id, ...matches.map(row => row.publicId)] } }, take: 3 - matches.length,
  }) : [];
  return [...matches, ...rest].map(movieDto);
}
async function localImage(value?: string) {
  if (!value) return fallback;
  // Callers validate the URL syntax before checking the file.
  try { await access(path.join(process.cwd(), "public", value)); return value; }
  catch { throw new CatalogError(400, "Artwork must refer to a local image that exists."); }
}
export async function saveMovie(input: MovieInput, id?: string) {
  const { genres, artwork, poster, backdrop, ...fields } = input;
  const [image, portrait, background] = await Promise.all([localImage(artwork), localImage(poster), localImage(backdrop)]);
  return catalogWrite(async db => {
    const existing = id ? await db.movie.findUnique({ where: { publicId: id } }) : null;
    if (id && !existing) missing("Movie not found.");
    if (existing && fields.durationMinutes > existing.durationMinutes) {
      const now = new Date();
      const own = await db.showtime.findMany({ where: { movieId: existing.id, startsAt: { gt: now }, status: "SCHEDULED" },
        select: { id: true, auditoriumId: true, startsAt: true } });
      for (const session of own) {
        const next = await db.showtime.findFirst({
          where: { auditoriumId: session.auditoriumId, status: "SCHEDULED", id: { not: session.id },
            startsAt: { gte: session.startsAt, lt: new Date(session.startsAt.getTime() + fields.durationMinutes * 60000) } },
          select: { id: true },
        });
        if (next) conflict("The new duration would overlap another scheduled screening.");
      }
    }
    const slug = fields.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || "movie";
    const names = [...new Set(genres.map(name => name.trim().replace(/\s+/g, " ")))];
    const genreRows = await Promise.all(names.map(name => db.genre.upsert({ where: { name }, create: { name, movieIds: [] }, update: {} })));
    const genreIds = genreRows.map(genre => genre.id);
    const data = { ...fields, artwork: image, artworkAlt: fields.title + " artwork", poster: portrait, backdrop: background, genreIds };
    const row = existing
      ? await db.movie.update({ where: { id: existing.id }, data })
      : await db.movie.create({ data: { ...data, slug, publicId: "movie-" + randomUUID() } });
    const removed = (existing?.genreIds ?? []).filter(genreId => !genreIds.includes(genreId));
    for (const genreId of removed) {
      const genre = await db.genre.findUnique({ where: { id: genreId } });
      if (genre) await db.genre.update({ where: { id: genreId }, data: { movieIds: genre.movieIds.filter(movieId => movieId !== row.id) } });
    }
    for (const genre of genreRows) {
      await db.genre.update({ where: { id: genre.id }, data: { movieIds: [...new Set([...genre.movieIds, row.id])] } });
    }
    return movieDto(await db.movie.findUniqueOrThrow({ where: { id: row.id }, select: movieSelect }));
  });
}
export function deleteMovie(id: string) {
  return catalogWrite(async db => {
    const row = await db.movie.findUnique({ where: { publicId: id } });
    if (!row) missing("Movie not found.");
    if (await db.showtime.count({ where: { movieId: row.id } })) conflict("Remove unbooked showtimes before deleting this movie. Booked sessions must stay in history.");
    for (const genre of await db.genre.findMany({ where: { id: { in: row.genreIds } } })) {
      await db.genre.update({ where: { id: genre.id }, data: { movieIds: genre.movieIds.filter(movieId => movieId !== row.id) } });
    }
    await db.movie.delete({ where: { id: row.id } });
  });
}
