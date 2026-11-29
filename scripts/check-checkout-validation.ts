import assert from "node:assert/strict";
import {
  isPakistaniMobile,
  validateCustomer,
} from "../lib/checkout-validation";
import { createBookingState, updateBookingState } from "../lib/booking-state";
import { getShowtimeSeats } from "../lib/seats";
import { showtimes } from "../data/showtimes";

for (const phone of [
  "03001234567",
  "0300-1234567",
  "+923001234567",
  "+92 300 1234567",
  "00923001234567",
])
  assert.equal(isPakistaniMobile(phone), true, phone);
for (const phone of [
  "",
  "123",
  "0300123456",
  "+913001234567",
  "0300abc1234567",
  "+9203001234567",
  "030012345678",
])
  assert.equal(isPakistaniMobile(phone), false, phone);
assert.deepEqual(
  Object.keys(
    validateCustomer({ fullName: "   ", email: "invalid", phone: "123" }),
  ).sort(),
  ["email", "fullName", "phone"],
);
for (const email of [
  "a@b",
  "@example.com",
  "demo@.com",
  "demo @example.com",
  "demo@example..com",
])
  assert.ok(
    validateCustomer({ fullName: "Demo Student", email, phone: "03001234567" })
      .email,
  );
assert.deepEqual(
  validateCustomer({
    fullName: " Demo Student ",
    email: " demo@example.test ",
    phone: "+92 300 1234567",
  }),
  {},
);

const showtime = showtimes[0];
let draft = updateBookingState(createBookingState(), {
  type: "select-showtime",
  movieId: showtime.movieId,
  showtimeId: showtime.id,
});
const seats = getShowtimeSeats(showtime.id)
  .filter((seat) => seat.status === "available")
  .slice(0, 2);
for (const seat of seats)
  draft = updateBookingState(draft, { type: "select-seat", seatId: seat.id });
draft = updateBookingState(draft, {
  type: "select-payment",
  paymentMethodId: "payment-wallet",
});
draft = updateBookingState(draft, {
  type: "update-customer",
  details: { fullName: "Demo Student", email: "invalid", phone: "123" },
});
const confirm = {
  type: "confirm" as const,
  bookingId: "checkout-test-1",
  createdAt: "2026-11-29T00:00:00Z",
};
assert.equal(
  updateBookingState(draft, confirm).bookings.length,
  0,
  "Context rejects invalid customer data even outside the form",
);
draft = updateBookingState(draft, {
  type: "update-customer",
  details: { email: "demo@example.test", phone: "0300-1234567" },
});
const confirmed = updateBookingState(draft, confirm);
assert.equal(confirmed.bookings.length, 1);
const ticket = confirmed.bookings[0];
assert.equal(ticket.movie.id, showtime.movieId);
assert.equal(ticket.cinema.id, showtime.cinemaId);
assert.deepEqual(ticket.showtime, showtime);
assert.deepEqual(
  ticket.seatIds,
  seats.map((seat) => seat.id),
);
assert.equal(ticket.totalPkr, showtime.pricePkr * 2);
assert.equal(ticket.paymentMethodId, "payment-wallet");
assert.equal(ticket.customer.email, "demo@example.test");
assert.equal(confirmed.lastConfirmedBookingId, ticket.id);
assert.equal(
  updateBookingState(confirmed, { ...confirm, bookingId: "checkout-test-2" })
    .bookings.length,
  1,
  "Repeated confirmation cannot create another ticket",
);
const changed = updateBookingState(confirmed, {
  type: "update-customer",
  details: { fullName: "Changed draft" },
});
assert.equal(changed.bookings[0].customer.fullName, "Demo Student");
assert.ok(
  getShowtimeSeats(showtime.id, confirmed.bookings)
    .filter((seat) => ticket.seatIds.includes(seat.id))
    .every((seat) => seat.status === "occupied"),
);
console.log(
  "PASS customer validation, supported phone formats, context validation, independent confirmed details, occupied seats and duplicate protection",
);
