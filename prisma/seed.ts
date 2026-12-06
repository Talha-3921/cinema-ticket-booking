import { PrismaClient, type Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { movies, featuredMovie } from "../data/movies";
import { cinemas } from "../data/cinemas";
import { showtimes } from "../data/showtimes";

const prisma = new PrismaClient();
const dayMs = 86_400_000;
const seatRows = "ABCDEFGHIJ".split("");
const seatsPerRow = 16;

async function seed() {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.pathname !== "/newxlist") throw new Error("Seed requires the newxlist database.");
  const genres = new Map<string, string>();
  const movieIds = new Map<string, string>();
  const auditoriumIds = new Map<string, string>();
  const linkedMovies = new Map<string, string[]>();

  for (const { id: publicId, genre, showtimeIds, ...details } of movies) {
    if (details.status === "coming-soon" && showtimeIds.length) throw new Error("Invalid coming-soon fixture.");
    let genreId = genres.get(genre);
    if (!genreId) {
      const record = await prisma.genre.upsert({ where: { name: genre }, create: { name: genre, movieIds: [] }, update: {} });
      genreId = record.id;
      genres.set(genre, genreId);
    }
    const fields = { ...details, featured: publicId === featuredMovie.id, genreIds: [genreId] };
    const record = await prisma.movie.upsert({ where: { publicId }, create: { publicId, ...fields }, update: fields });
    movieIds.set(publicId, record.id);
    linkedMovies.set(genreId, [...(linkedMovies.get(genreId) ?? []), record.id]);
  }
  const seededMovieIds = new Set(movieIds.values());
  for (const [id, ids] of linkedMovies) {
    const genre = await prisma.genre.findUniqueOrThrow({ where: { id } });
    await prisma.genre.update({
      where: { id },
      data: { movieIds: [...new Set([...genre.movieIds.filter(movieId => !seededMovieIds.has(movieId)), ...ids])] },
    });
  }
  for (const { id: publicId, ...details } of cinemas) {
    const cinema = await prisma.cinema.upsert({ where: { publicId }, create: { publicId, ...details }, update: details });
    const names = new Set(showtimes.filter(item => item.cinemaId === publicId).map(item => item.auditorium));
    for (const name of names) {
      const fields = { cinemaId: cinema.id, name, rows: seatRows, seatsPerRow };
      const auditorium = await prisma.auditorium.upsert({
        where: { cinemaId_name: { cinemaId: cinema.id, name } }, create: fields, update: {},
      });
      auditoriumIds.set(JSON.stringify([publicId, name]), auditorium.id);
      const existing = new Set((await prisma.seat.findMany({ where: { auditoriumId: auditorium.id }, select: { label: true } })).map(seat => seat.label));
      const seats = seatRows.flatMap(row => Array.from({ length: seatsPerRow }, (_, index) => ({
        auditoriumId: auditorium.id, row, number: index + 1, label: row + (index + 1),
      }))).filter(seat => !existing.has(seat.label));
      if (seats.length) await prisma.seat.createMany({ data: seats });
    }
  }
  const now = Date.now();
  const firstDay = new Date(now + 7 * dayMs).toISOString().slice(0, 10);
  for (const item of showtimes) {
    const movieId = movieIds.get(item.movieId);
    const auditoriumId = auditoriumIds.get(JSON.stringify([item.cinemaId, item.auditorium]));
    if (!movieId || !auditoriumId) throw new Error("Invalid catalog relation.");
    const offset = Number(item.date.slice(-2)) - 5;
    const date = new Date(Date.parse(firstDay) + offset * dayMs).toISOString().slice(0, 10);
    const fields = { movieId, auditoriumId, startsAt: new Date(date + "T" + item.time + ":00+05:00"), format: item.format, pricePkr: item.pricePkr };
    const existing = await prisma.showtime.findUnique({ where: { publicId: item.id } });
    if (existing && (existing.startsAt.getTime() > now || existing.status === "CANCELLED")) continue;
    if (existing && await prisma.showtime.findFirst({ where: { publicId: { startsWith: item.id + "-demo-" }, startsAt: { gt: new Date(now) }, status: "SCHEDULED" } })) continue;
    // Keep the original ID for existing links and never move a historic session.
    const publicId = existing ? item.id + "-demo-" + date : item.id;
    await prisma.showtime.upsert({ where: { publicId }, create: { publicId, ...fields }, update: {} });
  }
  if (process.env.SEED_DEMO_ACCOUNTS === "true") {
    const accounts: [string, string, string, Role][] = [
      ["Demo Admin", "admin@test.com", "Admin@123", "ADMIN"],
      ["Demo User", "user@test.com", "User@123", "USER"],
      ["Demo User Two", "user2@test.com", "User2@123", "USER"],
    ];
    for (const [name, email, password, role] of accounts) {
      await prisma.user.upsert({ where: { email }, create: { name, email, passwordHash: await hash(password, 12), role }, update: {} });
    }
  }
  const [movieCount, cinemaCount, seatCount, futureShowtimes, collectionIndexes] = await Promise.all([
    prisma.movie.count(), prisma.cinema.count(), prisma.seat.count(),
    prisma.showtime.count({ where: { startsAt: { gt: new Date() }, status: "SCHEDULED" } }),
    prisma.$runCommandRaw({ listIndexes: "SeatReservation" }),
  ]);
  console.log({ movieCount, cinemaCount, seatCount, futureShowtimes, reservationIndexes: collectionIndexes });
}

seed().catch(error => {
  console.error("Seed failed:", error instanceof Error ? error.name : "unknown error");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
