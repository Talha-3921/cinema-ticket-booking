"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useBooking } from "@/context/BookingContext";
import { getMovieById, getShowtimeById, getCinemaById } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { BookingSummary } from "./BookingSummary";
import { CustomerForm } from "./CustomerForm";

export function CheckoutClient({ preview = false }: { preview?: boolean }) {
  const booking = useBooking();
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const locked = useRef(false);
  const previousConfirmation = useRef<string | null>(null);
  const draft = booking.draftBooking;
  const movie = draft ? getMovieById(draft.movieId) : undefined;
  const showtime = draft ? getShowtimeById(draft.showtimeId) : undefined;
  const cinema = showtime ? getCinemaById(showtime.cinemaId) : undefined;
  const valid = !!(
    movie?.status === "now-showing" &&
    showtime?.movieId === movie.id &&
    cinema &&
    draft &&
    draft.seatIds.length > 0 &&
    booking.selectedSeats.length === draft.seatIds.length &&
    booking.selectedSeats.every(
      (seat) => seat.showtimeId === showtime.id && seat.status === "selected",
    )
  );
  useEffect(() => {
    if (!submitted) return;
    const confirmed = booking.confirmedBookings.find(
      (item) =>
        item.id === booking.lastConfirmedBookingId &&
        item.id !== previousConfirmation.current,
    );
    if (confirmed)
      router.push(
        `/confirmation?bookingId=${encodeURIComponent(confirmed.id)}`,
      );
    else if (booking.error) locked.current = false;
  }, [
    submitted,
    booking.confirmedBookings,
    booking.lastConfirmedBookingId,
    booking.error,
    router,
  ]);
  function confirm() {
    if (preview || locked.current || !valid) return;
    locked.current = true;
    previousConfirmation.current = booking.lastConfirmedBookingId;
    setSubmitted(true);
    booking.confirmBooking();
  }
  if (submitted && !booking.error && !draft)
    return (
      <main className="checkout-recovery" role="status">
        <h1>BOOKING CONFIRMED</h1>
        <p>Opening your booking confirmation…</p>
      </main>
    );
  if (!valid || !movie || !showtime || !cinema)
    return (
      <main className="checkout-recovery">
        <h1>CHOOSE YOUR SEATS FIRST</h1>
        <p>
          Select a movie, a valid showtime and at least one available seat
          before completing your booking.
        </p>
        <Button href="/movies">Browse Movies</Button>
      </main>
    );
  return (
    <main className="checkout-layout">
      <section
        className="checkout-customer-panel"
        aria-labelledby="checkout-heading"
      >
        <h1 id="checkout-heading">COMPLETE YOUR BOOKING</h1>
        <p className="checkout-subtitle">
          Just few more details to confirm your seat
        </p>
        {preview ? <p role="status" className="account-message">Checkout is a preview. Reservations and payments are disabled until persistent booking is implemented.</p> : <CustomerForm
          customer={booking.customerDetails}
          paymentMethodId={booking.selectedPaymentMethod?.id ?? null}
          onCustomerChange={booking.updateCustomerDetails}
          onPaymentChange={booking.selectPaymentMethod}
          onConfirm={confirm}
          busy={submitted && !booking.error}
          bookingError={booking.error}
        />}
      </section>
      <BookingSummary
        movie={movie}
        cinema={cinema}
        showtime={showtime}
        selectedSeats={booking.selectedSeats}
        totalPkr={booking.totalPkr}
      />
    </main>
  );
}
