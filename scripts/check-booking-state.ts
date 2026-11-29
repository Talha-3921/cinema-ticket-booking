import assert from "node:assert/strict";
import { showtimes } from "../data/showtimes";
import {
  createBookingState,
  getDraftBooking,
  updateBookingState,
} from "../lib/booking-state";
import { getShowtimeSeats } from "../lib/seats";

const first = showtimes[0];
const second = showtimes.find((item) => item.id !== first.id)!;
let state = createBookingState();
assert.equal(getDraftBooking(state), null);
assert.deepEqual(getShowtimeSeats(first.id), getShowtimeSeats(first.id));
assert.deepEqual(getShowtimeSeats("missing"), []);
const seats = getShowtimeSeats(first.id);
assert.equal(seats.length, 160);
assert.equal(new Set(seats.map((seat) => seat.id)).size, 160);
assert.ok(
  seats.every(
    (seat) =>
      seat.showtimeId === first.id && seat.auditorium === first.auditorium,
  ),
);
const available = seats.filter((seat) => seat.status === "available");
const occupied = seats.find((seat) => seat.status === "occupied")!;
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: first.movieId,
  showtimeId: first.id,
});
state = updateBookingState(state, { type: "select-seat", seatId: occupied.id });
assert.equal(state.seatIds.length, 0);
assert.ok(state.error);
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[0].id,
});
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[0].id,
});
assert.equal(state.seatIds.length, 1);
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[1].id,
});
assert.equal(getDraftBooking(state)?.totalPkr, first.pricePkr * 2);
state = updateBookingState(state, {
  type: "deselect-seat",
  seatId: available[1].id,
});
assert.equal(getDraftBooking(state)?.totalPkr, first.pricePkr);
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: first.movieId,
  showtimeId: first.id,
});
assert.equal(state.seatIds.length, 1, "Same session preserves selection");
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: second.movieId,
  showtimeId: second.id,
});
assert.equal(state.seatIds.length, 0, "Changed session clears selection");
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[0].id,
});
assert.equal(state.seatIds.length, 0, "Cross-session seat rejected");
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: first.movieId,
  showtimeId: first.id,
});
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[0].id,
});
state = updateBookingState(state, {
  type: "confirm",
  bookingId: "test-incomplete",
  createdAt: "2026-11-28T12:00:00Z",
});
assert.equal(state.bookings.length, 0);
state = updateBookingState(state, {
  type: "update-customer",
  details: {
    fullName: "Demo Student",
    email: "demo@example.test",
    phone: "03000000000",
  },
});
state = updateBookingState(state, {
  type: "select-payment",
  paymentMethodId: "not-a-method",
});
assert.equal(state.paymentMethodId, null);
state = updateBookingState(state, {
  type: "select-payment",
  paymentMethodId: "payment-cash",
});
state = updateBookingState(state, {
  type: "confirm",
  bookingId: "test-booking-1",
  createdAt: "2026-11-28T12:00:00Z",
});
assert.equal(state.bookings.length, 1);
assert.equal(state.lastConfirmedBookingId, "test-booking-1");
assert.equal(getDraftBooking(state), null);
const snapshot = JSON.stringify(state.bookings[0]);
assert.equal(state.bookings[0].totalPkr, first.pricePkr);
assert.notEqual(
  state.bookings[0].showtime,
  first,
  "Ticket owns a copied fixture",
);
assert.equal(
  getShowtimeSeats(first.id, state.bookings).find(
    (seat) => seat.id === available[0].id,
  )?.status,
  "occupied",
);
assert.deepEqual(
  getShowtimeSeats(second.id, state.bookings),
  getShowtimeSeats(second.id),
  "Other sessions are unaffected",
);
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: first.movieId,
  showtimeId: first.id,
});
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[0].id,
});
assert.equal(state.seatIds.length, 0, "Confirmed ticket blocks reselection");
state = updateBookingState(state, {
  type: "update-customer",
  details: { fullName: "Changed draft" },
});
state = updateBookingState(state, { type: "clear-draft" });
assert.equal(
  JSON.stringify(state.bookings[0]),
  snapshot,
  "Draft edits/clear do not change ticket",
);
state = updateBookingState(state, {
  type: "cancel",
  bookingId: "test-booking-1",
});
assert.equal(state.bookings[0].status, "cancelled");
assert.equal(
  getShowtimeSeats(first.id, state.bookings).find(
    (seat) => seat.id === available[0].id,
  )?.status,
  "available",
);
assert.equal(
  getShowtimeSeats(first.id, state.bookings).find(
    (seat) => seat.id === occupied.id,
  )?.status,
  "occupied",
  "Fixture occupancy is not released",
);
state = updateBookingState(state, { type: "clear-draft" });
assert.equal(state.bookings.length, 1, "Cancelled history survives clear");
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: "movie-winter-atlas",
  showtimeId: first.id,
});
assert.equal(state.showtimeId, null);
assert.ok(state.error);
state = updateBookingState(state, {
  type: "select-showtime",
  movieId: first.movieId,
  showtimeId: first.id,
});
state = updateBookingState(state, {
  type: "select-seat",
  seatId: available[0].id,
});
state = updateBookingState(state, {
  type: "update-customer",
  details: {
    fullName: "Another Demo",
    email: "other@example.test",
    phone: "03000000000",
  },
});
state = updateBookingState(state, {
  type: "select-payment",
  paymentMethodId: "payment-wallet",
});
state = updateBookingState(state, {
  type: "confirm",
  bookingId: "test-booking-1",
  createdAt: "2026-11-28T12:01:00Z",
});
assert.equal(
  state.bookings.length,
  1,
  "Duplicate IDs rejected, including cancelled tickets",
);
state = updateBookingState(state, {
  type: "confirm",
  bookingId: "test-booking-2",
  createdAt: "2026-11-28T12:01:00Z",
});
assert.equal(
  state.bookings.filter((booking) => booking.status === "confirmed").length,
  1,
);
assert.equal(
  state.bookings.filter((booking) => booking.status === "cancelled").length,
  1,
);
state = updateBookingState(state, {
  type: "confirm",
  bookingId: "test-booking-3",
  createdAt: "2026-11-28T12:01:00Z",
});
assert.equal(
  state.bookings.length,
  2,
  "Rapid duplicate confirmation cannot produce another ticket",
);
console.log(
  "PASS booking state: deterministic/scoped occupancy, selection guards, derived prices, reset rules, confirmation validation, independent snapshots, cancellation/release, retained history and duplicate protection",
);
