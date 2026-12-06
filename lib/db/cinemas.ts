import "server-only";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { CinemaInput } from "./contracts";
import { catalogWrite, conflict, missing } from "./core";
import { createAuditorium } from "./auditoriums";

export const cinemaSelect = { publicId: true, name: true, city: true, location: true, address: true, supportedFormats: true } as const;
export function cinemaDto({ publicId, supportedFormats, ...fields }: {
  publicId: string; name: string; city: string; location: string; address: string; supportedFormats: string[];
}) {
  return { ...fields, id: publicId, supportedFormats: supportedFormats.filter((format): format is "2D" | "3D" => format === "2D" || format === "3D") };
}
export async function listCinemas() {
  return (await prisma.cinema.findMany({ select: cinemaSelect, orderBy: { name: "asc" } })).map(cinemaDto);
}
export async function findCinema(id: string) {
  const row = await prisma.cinema.findUnique({ where: { publicId: id }, select: cinemaSelect });
  return row ? cinemaDto(row) : null;
}
export function saveCinema({ auditorium, supportedFormats, ...fields }: CinemaInput, id?: string) {
  return catalogWrite(async db => {
    const existing = id ? await db.cinema.findUnique({ where: { publicId: id } }) : null;
    if (id && !existing) missing("Cinema not found.");
    if (await db.cinema.findFirst({ where: {
      name: { equals: fields.name, mode: "insensitive" }, city: { equals: fields.city, mode: "insensitive" },
      ...(existing ? { id: { not: existing.id } } : {}),
    }, select: { id: true } })) conflict("That cinema already exists in this city.");
    if (existing && await db.showtime.count({ where: {
      auditorium: { cinemaId: existing.id }, status: "SCHEDULED", startsAt: { gt: new Date() }, format: { notIn: supportedFormats },
    } })) conflict("Cancel or change future showtimes before removing their format.");
    const data = { ...fields, supportedFormats: [...new Set(supportedFormats)] };
    const row = existing ? await db.cinema.update({ where: { id: existing.id }, data })
      : await db.cinema.create({ data: { ...data, publicId: "cinema-" + randomUUID() } });
    if (auditorium) await createAuditorium(db, row.id, auditorium);
    return cinemaDto(row);
  });
}
export function deleteCinema(id: string) {
  return catalogWrite(async db => {
    const cinema = await db.cinema.findUnique({ where: { publicId: id }, select: { id: true, auditoriums: { select: { id: true } } } });
    if (!cinema) missing("Cinema not found.");
    const auditoriumIds = cinema.auditoriums.map(row => row.id);
    if (await db.showtime.count({ where: { auditoriumId: { in: auditoriumIds } } })) conflict("Remove unbooked showtimes before deleting this cinema. Booked sessions must remain in history.");
    const seats = { auditoriumId: { in: auditoriumIds } };
    if (await db.seat.count({ where: { ...seats, OR: [{ bookingSeats: { some: {} } }, { reservations: { some: {} } }] } })) conflict("This cinema has seats linked to reservations or booking history.");
    await db.seat.deleteMany({ where: seats });
    await db.auditorium.deleteMany({ where: { id: { in: auditoriumIds } } });
    await db.cinema.delete({ where: { id: cinema.id } });
  });
}
