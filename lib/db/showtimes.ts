import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ShowtimeInput, ShowtimeQuery } from "./contracts";
import { cinemaDto, cinemaSelect } from "./cinemas";
import { CatalogError, catalogWrite, conflict, karachiInstant, karachiParts, missing, pageResult } from "./core";

const select = {
  publicId: true, startsAt: true, format: true, pricePkr: true, status: true,
  movie: { select: { publicId: true, title: true } },
  auditorium: { select: { id: true, name: true, cinema: { select: cinemaSelect } } },
} satisfies Prisma.ShowtimeSelect;
type Row = Prisma.ShowtimeGetPayload<{ select: typeof select }>;
function dto(row: Row) {
  return {
    id: row.publicId, movieId: row.movie.publicId, movieTitle: row.movie.title, cinemaId: row.auditorium.cinema.publicId,
    cinema: cinemaDto(row.auditorium.cinema), auditorium: row.auditorium.name, auditoriumId: row.auditorium.id,
    startsAt: row.startsAt.toISOString(), isFuture: row.startsAt.getTime() > Date.now(), timeZone: "Asia/Karachi", ...karachiParts(row.startsAt),
    format: row.format === "3D" ? "3D" as const : "2D" as const, pricePkr: row.pricePkr, status: row.status,
  };
}
function criteria(query: Partial<ShowtimeQuery>, admin: boolean): Prisma.ShowtimeWhereInput {
  const dayStart = query.date && karachiInstant(query.date, "00:00");
  const now = new Date();
  return {
    ...(admin ? {} : { status: "SCHEDULED", format: { in: ["2D", "3D"] } }),
    ...(!admin || query.date ? { startsAt: {
      ...(admin ? {} : { gt: now }),
      ...(dayStart ? { gte: dayStart, lt: new Date(dayStart.getTime() + 86400000) } : {}),
    } } : {}),
    ...(!admin || query.movieId ? { movie: { ...(admin ? {} : { status: "now-showing" }), ...(query.movieId ? { publicId: query.movieId } : {}) } } : {}),
    ...(query.cinemaId ? { auditorium: { cinema: { publicId: query.cinemaId } } } : {}),
  };
}
export async function listShowtimes(query: ShowtimeQuery, admin = false) {
  const where = criteria(query, admin);
  const [rows, total] = await Promise.all([
    prisma.showtime.findMany({ where, select, orderBy: [{ startsAt: "asc" }, { id: "asc" }], skip: (query.page - 1) * query.limit, take: query.limit }),
    prisma.showtime.count({ where }),
  ]);
  return pageResult(rows.map(dto), total, query.page, query.limit);
}
export async function movieShowtimes(movieId: string) {
  return (await prisma.showtime.findMany({ where: criteria({ movieId }, false), orderBy: { startsAt: "asc" }, select })).map(dto);
}
export async function findShowtime(id: string, admin = false) {
  const row = await prisma.showtime.findFirst({ where: { publicId: id, ...criteria({}, admin) }, select });
  return row ? dto(row) : null;
}
export async function previewSeats(id: string) {
  const row = await prisma.showtime.findFirst({ where: { publicId: id, ...criteria({}, false) }, select: {
    auditorium: { select: { name: true, cinema: { select: { publicId: true } }, seats: { orderBy: [{ row: "asc" }, { number: "asc" }], select: { id: true, row: true, number: true } } } },
    reservations: { select: { seatId: true } },
  } });
  if (!row) return [];
  const occupied = new Set(row.reservations.map(item => item.seatId));
  return row.auditorium.seats.map(seat => ({
    ...seat, cinemaId: row.auditorium.cinema.publicId, auditorium: row.auditorium.name, showtimeId: id,
    status: occupied.has(seat.id) ? "occupied" as const : "available" as const,
  }));
}
export function saveShowtime(input: ShowtimeInput, id?: string) {
  return catalogWrite(async db => {
    const existing = id ? await db.showtime.findUnique({ where: { publicId: id } }) : null;
    if (id && !existing) missing("Showtime not found.");
    const startsAt = karachiInstant(input.date, input.time);
    const movie = await db.movie.findUnique({ where: { publicId: input.movieId }, select: { id: true, durationMinutes: true, status: true } });
    if (!movie) missing("Movie not found.");
    const auditorium = await db.auditorium.findUnique({ where: { id: input.auditoriumId }, select: { cinema: { select: cinemaSelect } } });
    if (!auditorium || auditorium.cinema.publicId !== input.cinemaId) throw new CatalogError(400, "Select an auditorium in the selected cinema.");
    if (!auditorium.cinema.supportedFormats.includes(input.format)) throw new CatalogError(400, "The cinema does not support this format.");
    if (existing) {
      const [bookings, reservations] = await Promise.all([
        db.booking.count({ where: { showtimeId: existing.id } }),
        db.seatReservation.count({ where: { showtimeId: existing.id } }),
      ]);
      if (bookings || reservations) conflict("This showtime has booking history or reservations and cannot be changed here.");
    }
    if (input.status === "SCHEDULED") {
      if (movie.status !== "now-showing" || startsAt <= new Date()) throw new CatalogError(400, "Schedule a future time for a now-showing movie.");
      const endsAt = new Date(startsAt.getTime() + movie.durationMinutes * 60000);
      const neighbours = await db.showtime.findMany({
        where: { auditoriumId: input.auditoriumId, status: "SCHEDULED", startsAt: {
          lt: endsAt, gt: new Date(startsAt.getTime() - 600 * 60000),
        }, ...(existing ? { id: { not: existing.id } } : {}) },
        select: { startsAt: true, movie: { select: { durationMinutes: true } } },
      });
      if (neighbours.some(slot => slot.startsAt.getTime() + slot.movie.durationMinutes * 60000 > startsAt.getTime())) conflict("This showtime overlaps another screening in the auditorium.");
    }
    const data = { movieId: movie.id, auditoriumId: input.auditoriumId, startsAt, format: input.format, pricePkr: input.pricePkr, status: input.status };
    return dto(existing ? await db.showtime.update({ where: { id: existing.id }, data, select })
      : await db.showtime.create({ data: { ...data, publicId: "show-" + randomUUID() }, select }));
  });
}
export function deleteShowtime(id: string) {
  return catalogWrite(async db => {
    const row = await db.showtime.findUnique({ where: { publicId: id }, select: { id: true } });
    if (!row) missing("Showtime not found.");
    const where = { showtimeId: row.id };
    const [bookings, reservations] = await Promise.all([db.booking.count({ where }), db.seatReservation.count({ where })]);
    if (bookings || reservations) conflict("This showtime is linked to booking history or reservations.");
    await db.showtime.delete({ where: { id: row.id } });
  });
}
