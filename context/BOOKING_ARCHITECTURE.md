# Phase 3.1 booking state

Phase 3.5 update: /tickets consumes confirmedBookings/cancelledBookings through MyTicketsClient. ConfirmDialog guards UI confirmation, and cancelBooking supplies Date.now() to the pure transition to reject elapsed showtimes. Repeated cancellation is a no-op. Existing occupancy derivation releases cancelled reservations. See components/booking/HISTORY.md for filter semantics, integration and tests.

Phase 3.4 update: useBooking now exposes isHydrated and restores validated ticket references from sessionStorage after hydration. Customer names/contact details and draft data are excluded. This supports navigation to the deferred My Tickets route without losing confirmed mock tickets. See components/booking/CONFIRMATION.md and lib/booking-session.ts. Historical no-persistence notes below describe the original Phase 3.1 implementation.

BookingProvider is mounted once in the Server Component root layout. It renders no
wrapper element, so the existing layouts, spacing and fonts are unchanged. Client
consumers call useBooking(); using the hook outside the provider throws a clear error.
React useState holds a single state object; functional updates use the pure transitions
in lib/booking-state.ts so rapid/batched actions use the latest state. No persistence,
backend, API, external state library or payment credentials are added. Reloading
resets all demo state, including tickets.

## State and actions

The hook exposes selectedMovieId, selectedShowtimeId, seats, selectedSeats,
customerDetails, selectedPaymentMethod, draftBooking, totalPkr, confirmedBookings,
cancelledBookings, lastConfirmedBookingId and error.

- selectShowtime(movieId, showtimeId) validates both IDs and the now-showing status.
  A changed session clears seats; the same session preserves seats. Invalid input
  clears the draft and sets error, without deleting tickets. Customer/payment details
  otherwise remain when changing a valid session.
- selectSeat(seatId) rejects occupied, unknown and cross-session seats; repeated
  selection is idempotent. deselectSeat(seatId) removes a selection.
- updateCustomerDetails(partial) merges name/email/phone; selectPaymentMethod(id)
  accepts a data/payment-methods.ts ID or null. These are mock choices only.
- confirmBooking() requires a valid session, available seats, nonblank customer
  fields and a known mock payment choice. Checkout must add its own friendly field
  format validation. Confirmation rechecks occupancy and creates a deep-copied
  BookingSnapshot with a crypto.randomUUID ID and ISO creation timestamp. Randomness
  is generated in the event handler, outside React's replayable state updater.
- Successful confirmation clears the draft and sets lastConfirmedBookingId. Use
  that value in a client effect for subsequent navigation; confirmBooking returns
  void because state updates are asynchronous. On failure inspect error; no ticket
  is created. Duplicate IDs and repeated confirmation of an empty draft are rejected.
- cancelBooking(id) retains a cancelled history entry and releases only that ticket's
  seats. Repeated cancellation is harmless. Unknown IDs set error.
- clearDraftBooking() clears the session/seats/customer/payment/error, preserving
  all confirmed/cancelled tickets and lastConfirmedBookingId.

totalPkr and draftBooking are derived on every render from selected seat IDs and
the selected fixture's pricePkr. No mutable draft total is stored. Confirmed tickets
store their historical total and independent copies of movie, cinema, showtime,
seats, payment method and customer details. Updating the draft or fixture objects
cannot alter those snapshots. Treat context values as read-only and always use actions.

## Seats

Seat now includes showtimeId and auditorium alongside the original fields. Seat IDs
are `${showtimeId}:${row}${number}`. lib/seats.ts defines a provisional 10-row (A–J),
16-seat-per-row fixture, without rendering a seat map. It hashes the showtime ID to
produce stable occupied positions; no Math.random or render-time clock is used.
Confirmed tickets add occupied seats only to their own showtime. Cancelled tickets
do not add occupancy, and cancellation never releases the base fixture's occupied seats.
Unknown showtimes have no seats. All layout/status changes must remain session scoped.

## Data flow into future pages

1. Movie Details currently keeps its own selector state and navigates using the
   existing `/booking/[movieId]?showtimeId=...` contract. No current Details markup
   or local selection behavior was changed in this subdivision.
2. Future Seat Selection must await/validate route inputs, resolve fixtures, then
   initialize the provider via selectShowtime from a client effect (not during render).
   The provider validates again. Render hook.seats and call selectSeat/deselectSeat.
3. Future Checkout reads draftBooking/selectedSeats/totalPkr, updates customer details
   and selects one of the mock methods. Guard direct visits with no draft or seats.
4. Confirmation calls confirmBooking once, waits for lastConfirmedBookingId and reads
   the matching confirmed snapshot. Do not depend on draft state after confirmation.
5. Future Confirmation/My Tickets display stored snapshots; cancelBooking moves a
   ticket into cancelledBookings. Clearing or starting another draft preserves history.

None of those booking pages is implemented by Phase 3.1. Before adding them, consult
PHASE_3_HANDOFF.md and DESIGN_SYSTEM.md. The fixed schedule remains 5–8 December 2026
in Asia/Karachi. No expiry based on today's clock is introduced into this demo.

## Verification

Run `npx tsc --noEmit` for types and
`npx --yes --package=tsx tsx scripts/check-booking-state.ts` for state invariants.
The state checks exercise occupancy, price derivation, confirmation/cancellation,
snapshot isolation, duplicate guards and preservation of history. They do not
claim to test booking-page UI, which remains intentionally absent.
