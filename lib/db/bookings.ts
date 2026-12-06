import "server-only";
import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { TicketBooking, TicketSnapshot } from "@/types";
import type { BookingInput } from "@/lib/booking-input";
import { CatalogError, catalogWrite, conflict, missing, pageResult } from "./core";

type Account = { id: string; role: "USER" | "ADMIN" };
const showtimeSelect = {
  id: true, publicId: true, auditoriumId: true, startsAt: true, pricePkr: true, format: true, status: true,
  movie: { select: { publicId: true, title: true, poster: true, status: true } },
  auditorium: { select: { name: true, cinema: { select: { name: true, supportedFormats: true } } } },
} satisfies Prisma.ShowtimeSelect;
type ShowtimeRow = Prisma.ShowtimeGetPayload<{ select: typeof showtimeSelect }>;

function snapshot(slot: ShowtimeRow): TicketSnapshot {
  return {
    movie: { id: slot.movie.publicId, title: slot.movie.title, poster: slot.movie.poster },
    cinema: { name: slot.auditorium.cinema.name },
    showtime: {
      id: slot.publicId, startsAt: slot.startsAt.toISOString(), timeZone: "Asia/Karachi",
      format: slot.format === "3D" ? "3D" : "2D", auditorium: slot.auditorium.name,
    },
  };
}

const storedSnapshot = z.object({
  movie: z.object({ id: z.string(), title: z.string(), poster: z.string() }),
  cinema: z.object({ name: z.string() }),
  showtime: z.object({
    id: z.string(), startsAt: z.iso.datetime(), timeZone: z.literal("Asia/Karachi"),
    format: z.enum(["2D", "3D"]), auditorium: z.string(),
  }),
});
const ticketSelect = {
  publicId: true, status: true, totalPkr: true, createdAt: true, cancelledAt: true, ticketSnapshot: true,
  seats: { select: { seatLabel: true }, orderBy: { id: "asc" } },
  showtime: { select: showtimeSelect },
} satisfies Prisma.BookingSelect;
type TicketRow = Prisma.BookingGetPayload<{ select: typeof ticketSelect }>;

function ticket(row: TicketRow): TicketBooking {
  const saved = storedSnapshot.safeParse(row.ticketSnapshot);
  const status = row.status === "CONFIRMED" ? "confirmed" : row.status === "CANCELLED" ? "cancelled" : "pending";
  return {
    ...(saved.success ? saved.data : snapshot(row.showtime)),
    id: row.publicId, totalPkr: row.totalPkr, status, createdAt: row.createdAt.toISOString(),
    cancelledAt: row.cancelledAt?.toISOString() ?? null, seatLabels: row.seats.map(seat => seat.seatLabel),
    canCancel: row.status === "CONFIRMED" && row.showtime.startsAt.getTime() > Date.now(),
  };
}

export async function ownBooking(userId: string, id: string) {
  const row = await prisma.booking.findFirst({ where: { publicId: id, userId }, select: ticketSelect });
  return row ? ticket(row) : null;
}

type ListFilters = { page: number; limit: number; status?: "PENDING" | "CONFIRMED" | "CANCELLED" };
type BookingPage = ReturnType<typeof pageResult<TicketBooking>>;
export function listOwnedBookings(userId: string): Promise<TicketBooking[]>;
export function listOwnedBookings(userId: string, filters: ListFilters): Promise<BookingPage>;
export async function listOwnedBookings(userId: string, filters?: ListFilters) {
  const where = { userId, status: filters?.status };
  const orderBy = [{ createdAt: "desc" as const }, { id: "desc" as const }];
  if (!filters) return (await prisma.booking.findMany({ where, select: ticketSelect, orderBy })).map(ticket);
  const [rows, total] = await Promise.all([
    prisma.booking.findMany({ where, select: ticketSelect, orderBy, skip: (filters.page - 1) * filters.limit, take: filters.limit }),
    prisma.booking.count({ where }),
  ]);
  return pageResult(rows.map(ticket), total, filters.page, filters.limit);
}

export async function adminBookings({ page, limit, q, status }: ListFilters & { q?: string }) {
  const contains = q ? { contains: q, mode: "insensitive" as const } : undefined;
  const where: Prisma.BookingWhereInput = {
    status,
    ...(contains ? { OR: [{ publicId: contains }, { customerName: contains }, { customerEmail: contains }] } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.booking.findMany({
      where, skip: (page - 1) * limit, take: limit, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { ...ticketSelect, customerName: true, customerEmail: true, customerPhone: true },
    }),
    prisma.booking.count({ where }),
  ]);
  return pageResult(rows.map(row => ({
    ...ticket(row), customer: { fullName: row.customerName, email: row.customerEmail, phone: row.customerPhone },
  })), total, page, limit);
}

function isWriteConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2002"].includes(error.code);
}

async function bookingWrite<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try { return await catalogWrite(work); }
    catch (error) {
      if (!isWriteConflict(error)) throw error;
      if (attempt === 3) conflict("Seat availability changed while you were booking. Review the seats and try again.");
      await new Promise(resolve => setTimeout(resolve, 80 * (attempt + 1)));
    }
  }
}

export function createBooking(userId: string, input: BookingInput) {
  // The same account and request UUID always resolve to the same unique reference.
  const publicId = "booking-" + createHash("sha256").update(userId + ":" + input.requestId).digest("hex").slice(0, 40);
  const customer = { customerName: input.customer.fullName, customerEmail: input.customer.email, customerPhone: input.customer.phone };
  return bookingWrite(async db => {
    const existing = await db.booking.findFirst({
      where: { publicId, userId },
      select: { ...ticketSelect, customerName: true, customerEmail: true, customerPhone: true, paymentMethod: true, seats: { select: { seatId: true } } },
    });
    if (existing) {
      const sameSeats = existing.seats.length === input.seatIds.length && existing.seats.every(seat => input.seatIds.includes(seat.seatId));
      if (!sameSeats || existing.showtime.publicId !== input.showtimeId || existing.paymentMethod !== input.paymentMethodId ||
          existing.customerName !== customer.customerName || existing.customerEmail !== customer.customerEmail || existing.customerPhone !== customer.customerPhone) {
        conflict("This request has already been used for another booking. Return to checkout to start a new request.");
      }
      return { created: false, id: publicId, status: existing.status.toLowerCase() };
    }

    const slot = await db.showtime.findUnique({ where: { publicId: input.showtimeId }, select: showtimeSelect });
    if (!slot) missing("Showtime not found.");
    if (slot.status !== "SCHEDULED" || slot.startsAt <= new Date() || slot.movie.status !== "now-showing" ||
        !["2D", "3D"].includes(slot.format) || !slot.auditorium.cinema.supportedFormats.includes(slot.format) || slot.pricePkr < 1) {
      conflict("This showtime is no longer available. Choose another screening.");
    }
    const seats = await db.seat.findMany({
      where: { auditoriumId: slot.auditoriumId, id: { in: input.seatIds } },
      orderBy: [{ row: "asc" }, { number: "asc" }],
      select: { id: true, label: true },
    });
    if (seats.length !== input.seatIds.length) throw new CatalogError(400, "Select valid seats from this auditorium.");
    if (await db.seatReservation.count({ where: { showtimeId: slot.id, seatId: { in: input.seatIds } } })) {
      conflict("One or more of your seats have been booked. Return to seat selection and choose available seats.");
    }

    const booking = await db.booking.create({
      data: {
        publicId, userId, showtimeId: slot.id, ...customer, status: "CONFIRMED",
        paymentMethod: input.paymentMethodId, totalPkr: slot.pricePkr * seats.length,
        ticketSnapshot: { ...snapshot(slot) },
      },
      select: { id: true },
    });
    await db.bookingSeat.createMany({
      data: seats.map(seat => ({ bookingId: booking.id, seatId: seat.id, seatLabel: seat.label, pricePkr: slot.pricePkr })),
    });
    await db.seatReservation.createMany({
      data: seats.map(seat => ({ bookingId: booking.id, showtimeId: slot.id, seatId: seat.id })),
    });
    return { created: true, id: publicId, status: "confirmed" };
  });
}

export function cancelBooking(account: Account, id: string) {
  return bookingWrite(async db => {
    const booking = await db.booking.findFirst({
      where: { publicId: id, ...(account.role === "ADMIN" ? {} : { userId: account.id }) },
      select: { id: true, status: true, showtime: { select: { startsAt: true } } },
    });
    if (!booking) missing("Booking not found.");
    const now = new Date();
    if (booking.status !== "CONFIRMED" || booking.showtime.startsAt <= now) {
      conflict("Only upcoming confirmed bookings can be cancelled.");
    }
    const updated = await db.booking.update({
      where: { id: booking.id }, data: { status: "CANCELLED", cancelledAt: now }, select: ticketSelect,
    });
    await db.seatReservation.deleteMany({ where: { bookingId: booking.id } });
    return ticket(updated);
  });
}
