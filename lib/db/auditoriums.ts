import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { missing } from "./core";

export async function listAuditoriums(cinemaId: string) {
  const cinema = await prisma.cinema.findUnique({
    where: { publicId: cinemaId },
    select: { auditoriums: { select: { id: true, name: true, rows: true, seatsPerRow: true }, orderBy: { name: "asc" } } },
  });
  if (!cinema) missing("Cinema not found.");
  return cinema.auditoriums;
}

export async function createAuditorium(db: Prisma.TransactionClient, cinemaId: string, input: { name: string; rows: number; seatsPerRow: number }) {
  const rows = "ABCDEFGHIJ".slice(0, input.rows).split("");
  const auditorium = await db.auditorium.create({ data: { cinemaId, name: input.name, rows, seatsPerRow: input.seatsPerRow } });
  await db.seat.createMany({ data: rows.flatMap(row =>
    Array.from({ length: input.seatsPerRow }, (_, index) => ({
      auditoriumId: auditorium.id, row, number: index + 1, label: row + (index + 1),
    })),
  ) });
}
