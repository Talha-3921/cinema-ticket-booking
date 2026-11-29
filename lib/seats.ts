import type { BookingSnapshot, Seat } from "@/types";
import { getShowtimeById } from "./catalog";

export const seatRows = "ABCDEFGHIJ".split("");
export const seatsPerRow = 16;

/** Stable fixture occupancy: hash the showtime ID, never use random/render time. */
export function getShowtimeSeats(
  showtimeId: string,
  bookings: readonly BookingSnapshot[] = [],
): Seat[] {
  const showtime = getShowtimeById(showtimeId);
  if (!showtime) return [];
  let hash = 0;
  for (const character of showtimeId)
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  const occupied = new Set(
    bookings
      .filter(
        (booking) =>
          booking.status === "confirmed" && booking.showtimeId === showtimeId,
      )
      .flatMap((booking) => booking.seatIds),
  );
  return seatRows.flatMap((row, rowIndex) =>
    Array.from({ length: seatsPerRow }, (_, index) => {
      const number = index + 1;
      const id = `${showtimeId}:${row}${number}`;
      const mockOccupied = (hash + rowIndex * seatsPerRow + index) % 13 === 0;
      return {
        id,
        cinemaId: showtime.cinemaId,
        showtimeId,
        auditorium: showtime.auditorium,
        row,
        number,
        status: mockOccupied || occupied.has(id) ? "occupied" : "available",
      };
    }),
  );
}
