import assert from "node:assert/strict";
import type { Booking } from "../types";
import { createBookingState, updateBookingState } from "../lib/booking-state";
import { getShowtimeSeats } from "../lib/seats";
import {
  encodeBookingSession,
  decodeBookingSession,
} from "../lib/booking-session";
import { resolveTicket, ticketQrPayload } from "../lib/ticket";
import { showtimes } from "../data/showtimes";

const showtime = showtimes[0];
let state = updateBookingState(createBookingState(), {
  type: "select-showtime",
  movieId: showtime.movieId,
  showtimeId: showtime.id,
});
const seat = getShowtimeSeats(showtime.id).find(
  (seat) => seat.status === "available",
)!;
state = updateBookingState(state, { type: "select-seat", seatId: seat.id });
state = updateBookingState(state, {
  type: "update-customer",
  details: {
    fullName: "Demo Student",
    email: "demo@example.test",
    phone: "03001234567",
  },
});
state = updateBookingState(state, {
  type: "select-payment",
  paymentMethodId: "payment-cash",
});
state = updateBookingState(state, {
  type: "confirm",
  bookingId: "booking-12345678-1234-4234-9234-123456789012",
  createdAt: "2026-11-29T00:00:00Z",
});
const booking = state.bookings[0];
assert.ok(booking);
assert.equal(resolveTicket(booking)?.movie.id, showtime.movieId);
assert.deepEqual(resolveTicket(booking)?.seatLabels, [
  `${seat.row}${seat.number}`,
]);
const base: Booking = {
  id: booking.id,
  showtimeId: booking.showtimeId,
  seatIds: booking.seatIds,
  customer: booking.customer,
  paymentMethodId: booking.paymentMethodId,
  totalPkr: booking.totalPkr,
  status: booking.status,
  createdAt: booking.createdAt,
};
assert.equal(
  resolveTicket(base)?.movie.id,
  showtime.movieId,
  "Base Booking props resolve without requiring snapshot fields",
);
assert.equal(resolveTicket({ ...base, showtimeId: "unknown" }), undefined);
assert.equal(ticketQrPayload(booking.id), `newxlist:demo-ticket:${booking.id}`);
const saved = encodeBookingSession(state.bookings);
for (const value of [
  "Demo Student",
  "demo@example.test",
  "03001234567",
  "customer",
])
  assert.equal(saved.includes(value), false, "No customer details persisted");
const restored = decodeBookingSession(saved);
assert.equal(restored.length, 1);
assert.equal(restored[0].id, booking.id);
assert.equal(restored[0].totalPkr, booking.totalPkr);
assert.deepEqual(restored[0].seatIds, booking.seatIds);
assert.deepEqual(restored[0].customer, { fullName: "", email: "", phone: "" });
assert.equal(
  getShowtimeSeats(showtime.id, restored).find((item) => item.id === seat.id)
    ?.status,
  "occupied",
);
for (const value of [
  null,
  "invalid-json",
  '{"version":2,"tickets":[]}',
  '{"version":1,"tickets":[null]}',
])
  assert.deepEqual(decodeBookingSession(value), []);
const altered = JSON.parse(saved);
altered.tickets[0].totalPkr = 1;
assert.deepEqual(decodeBookingSession(JSON.stringify(altered)), []);
altered.tickets[0].totalPkr = booking.totalPkr;
altered.tickets.push({ ...altered.tickets[0] });
assert.equal(decodeBookingSession(JSON.stringify(altered)).length, 1);
const cancelled = updateBookingState(state, {
  type: "cancel",
  bookingId: booking.id,
});
const restoredCancelled = decodeBookingSession(
  encodeBookingSession(cancelled.bookings),
);
assert.equal(restoredCancelled[0].status, "cancelled");
assert.equal(
  getShowtimeSeats(showtime.id, restoredCancelled).find(
    (item) => item.id === seat.id,
  )?.status,
  "available",
);
console.log(
  "PASS Booking/base snapshot props, state-derived ticket details, identifier-only QR payload, contact-free session recovery, malformed data rejection and occupancy preservation",
);
