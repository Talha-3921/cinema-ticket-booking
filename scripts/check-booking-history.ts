import assert from "node:assert/strict";
import {
  filterBookingHistory,
  isUpcomingBooking,
} from "../lib/booking-history";
import { createBookingState, updateBookingState } from "../lib/booking-state";
import { getShowtimeSeats } from "../lib/seats";
import { showtimes } from "../data/showtimes";

const before = Date.parse("2026-11-29T12:00:00Z");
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
  bookingId: "booking-history-test",
  createdAt: "2026-11-29T12:00:00Z",
});
const booking = state.bookings[0];
assert.equal(isUpcomingBooking(booking, before), true);
assert.equal(
  filterBookingHistory(state.bookings, "upcoming", before).length,
  1,
);
assert.equal(filterBookingHistory(state.bookings, "past", before).length, 0);
const later = structuredClone(booking);
later.id = "later-booking";
later.showtime.startsAt = "2026-12-10T14:00:00+05:00";
assert.deepEqual(
  filterBookingHistory([later, booking], "upcoming", before).map(
    (item) => item.id,
  ),
  [booking.id, later.id],
);
assert.deepEqual(
  filterBookingHistory(
    [booking, later],
    "past",
    Date.parse("2026-12-20T00:00:00Z"),
  ).map((item) => item.id),
  [later.id, booking.id],
);
const started = Date.parse(showtime.startsAt);
assert.equal(
  isUpcomingBooking(booking, started),
  false,
  "Exact showtime boundary is past",
);
assert.equal(filterBookingHistory(state.bookings, "past", started).length, 1);
const rejected = updateBookingState(state, {
  type: "cancel",
  bookingId: booking.id,
  now: started,
});
assert.equal(rejected.bookings[0].status, "confirmed");
assert.ok(rejected.error);
const cancelled = updateBookingState(state, {
  type: "cancel",
  bookingId: booking.id,
  now: before,
});
assert.equal(cancelled.bookings[0].status, "cancelled");
assert.equal(
  filterBookingHistory(cancelled.bookings, "upcoming", before).length,
  0,
);
assert.equal(
  filterBookingHistory(cancelled.bookings, "past", before).length,
  1,
  "Future cancelled tickets belong to Past",
);
assert.strictEqual(
  updateBookingState(cancelled, {
    type: "cancel",
    bookingId: booking.id,
    now: before,
  }),
  cancelled,
  "Duplicate cancellation is a no-op",
);
assert.equal(
  getShowtimeSeats(showtime.id, cancelled.bookings).find(
    (item) => item.id === seat.id,
  )?.status,
  "available",
);
assert.equal(
  state.bookings[0].status,
  "confirmed",
  "Previous state remains unchanged",
);
console.log(
  "PASS upcoming/past/status filtering, exact-time boundary, expired cancellation rejection, duplicate cancellation guard, immutable state and released seats",
);
