import type { TicketBooking } from "@/types";

export type BookingHistoryFilter = "upcoming" | "past";
export function isUpcomingBooking(
  booking: TicketBooking,
  now: number,
): boolean {
  return (
    booking.status === "confirmed" &&
    new Date(booking.showtime.startsAt).getTime() > now
  );
}
export function filterBookingHistory(
  bookings: readonly TicketBooking[],
  filter: BookingHistoryFilter,
  now: number,
): TicketBooking[] {
  return bookings
    .filter(
      (booking) => isUpcomingBooking(booking, now) === (filter === "upcoming"),
    )
    .sort((a, b) =>
      filter === "upcoming"
        ? a.showtime.startsAt.localeCompare(b.showtime.startsAt) ||
          a.id.localeCompare(b.id)
        : b.showtime.startsAt.localeCompare(a.showtime.startsAt) ||
          b.id.localeCompare(a.id),
    );
}
