import type { Booking, BookingSnapshot } from "@/types";
import { getCinemaById, getMovieById, getShowtimeById } from "./catalog";

/** Prefer the immutable confirmation snapshot; also support the base Booking interface. */
export function resolveTicket(booking: Booking) {
  const snapshot = booking as Partial<BookingSnapshot>;
  const showtime = snapshot.showtime ?? getShowtimeById(booking.showtimeId);
  const movie =
    snapshot.movie ?? (showtime ? getMovieById(showtime.movieId) : undefined);
  const cinema =
    snapshot.cinema ??
    (showtime ? getCinemaById(showtime.cinemaId) : undefined);
  if (!showtime || !movie || !cinema) return undefined;
  return {
    movie,
    cinema,
    showtime,
    seatLabels: booking.seatIds.map((id) => id.split(":").at(-1) ?? id),
  };
}
/** Only the simulated identifier is encoded, never the booking/customer object. */
export function ticketQrPayload(bookingId: string): string {
  return `newxlist:demo-ticket:${bookingId}`;
}
