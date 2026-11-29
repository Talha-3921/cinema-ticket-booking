import type { BookingSnapshot } from "@/types";
import { paymentMethods } from "@/data/payment-methods";
import { getCinemaById, getMovieById, getShowtimeById } from "./catalog";
import { getShowtimeSeats } from "./seats";

export const bookingSessionKey = "newxlist.mock-tickets.v1";

/** Only ticket references are persisted. Customer names/contact details and draft data stay in React memory. */
export function encodeBookingSession(
  bookings: readonly BookingSnapshot[],
): string {
  return JSON.stringify({
    version: 1,
    tickets: bookings
      .slice(-100)
      .map(
        ({
          id,
          showtimeId,
          seatIds,
          paymentMethodId,
          totalPkr,
          status,
          createdAt,
        }) => ({
          id,
          showtimeId,
          seatIds,
          paymentMethodId,
          totalPkr,
          status,
          createdAt,
        }),
      ),
  });
}
export function decodeBookingSession(
  serialized: string | null,
): BookingSnapshot[] {
  if (!serialized) return [];
  try {
    const data = JSON.parse(serialized);
    if (
      data?.version !== 1 ||
      !Array.isArray(data.tickets) ||
      data.tickets.length > 100
    )
      return [];
    const result: BookingSnapshot[] = [];
    for (const record of data.tickets) {
      if (
        !record ||
        typeof record.id !== "string" ||
        !/^booking-[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(
          record.id,
        ) ||
        result.some((ticket) => ticket.id === record.id)
      )
        continue;
      const showtime =
        typeof record.showtimeId === "string"
          ? getShowtimeById(record.showtimeId)
          : undefined;
      const movie = showtime ? getMovieById(showtime.movieId) : undefined;
      const cinema = showtime ? getCinemaById(showtime.cinemaId) : undefined;
      const paymentMethod = paymentMethods.find(
        (method) => method.id === record.paymentMethodId,
      );
      if (
        !showtime ||
        movie?.status !== "now-showing" ||
        !cinema ||
        !paymentMethod ||
        !["confirmed", "cancelled"].includes(record.status) ||
        typeof record.createdAt !== "string" ||
        !Number.isFinite(Date.parse(record.createdAt))
      )
        continue;
      if (
        !Array.isArray(record.seatIds) ||
        !record.seatIds.length ||
        record.seatIds.length > 160 ||
        new Set(record.seatIds).size !== record.seatIds.length ||
        !record.seatIds.every((id: unknown) => typeof id === "string")
      )
        continue;
      const seats = getShowtimeSeats(showtime.id).filter((seat) =>
        record.seatIds.includes(seat.id),
      );
      if (
        seats.length !== record.seatIds.length ||
        seats.some((seat) => seat.status === "occupied") ||
        record.totalPkr !== seats.length * showtime.pricePkr
      )
        continue;
      if (
        record.status === "confirmed" &&
        result.some(
          (ticket) =>
            ticket.status === "confirmed" &&
            ticket.showtimeId === showtime.id &&
            ticket.seatIds.some((id) => record.seatIds.includes(id)),
        )
      )
        continue;
      result.push(
        structuredClone({
          id: record.id,
          showtimeId: showtime.id,
          seatIds: record.seatIds,
          paymentMethodId: paymentMethod.id,
          totalPkr: record.totalPkr,
          status: record.status,
          createdAt: record.createdAt,
          movie,
          cinema,
          showtime,
          seats: seats.map((seat) => ({
            ...seat,
            status: "occupied" as const,
          })),
          paymentMethod,
          customer: { fullName: "", email: "", phone: "" },
        }),
      );
    }
    return result;
  } catch {
    return [];
  }
}
