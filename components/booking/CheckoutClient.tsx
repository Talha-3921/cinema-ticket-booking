"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createBookingAction } from "@/app/booking-actions";
import type { Cinema, CustomerDetails, Movie, Seat, Showtime } from "@/types";
import { BookingSummary } from "./BookingSummary";
import { CustomerForm } from "./CustomerForm";
import { Button } from "@/components/ui/Button";

interface CheckoutProps {
  movie: Movie;
  cinema: Cinema;
  showtime: Showtime;
  seats: Seat[];
  initialCustomer: CustomerDetails;
}

export function CheckoutClient({ movie, cinema, showtime, seats, initialCustomer }: CheckoutProps) {
  const [customer, setCustomer] = useState(initialCustomer);
  const [paymentMethodId, setPayment] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();
  const requestId = useRef<string | null>(null);
  const locked = useRef(false);
  const router = useRouter();

  function confirm() {
    if (locked.current) return;
    locked.current = true;
    requestId.current ??= crypto.randomUUID();
    const input = { showtimeId: showtime.id, seatIds: seats.map(seat => seat.id), requestId: requestId.current, customer, paymentMethodId };
    setError("");
    startTransition(async () => {
      try {
        const result = await createBookingAction(input);
        if (result.id) {
          router.replace("/confirmation?bookingId=" + encodeURIComponent(result.id));
          return;
        }
        setError(result.error ?? "Unable to confirm your booking.");
      } catch {
        setError("The booking response was interrupted. Retry to recover the same booking.");
      } finally {
        locked.current = false;
      }
    });
  }

  return <main className="checkout-layout">
    <section className="checkout-customer-panel" aria-labelledby="checkout-heading">
      <h1 id="checkout-heading">COMPLETE YOUR BOOKING</h1>
      <p className="checkout-subtitle">Just few more details to confirm your seat</p>
      <CustomerForm customer={customer} paymentMethodId={paymentMethodId} busy={busy} bookingError={error}
        onCustomerChange={change => setCustomer(current => ({ ...current, ...change }))}
        onPaymentChange={setPayment} onConfirm={confirm} />
      {error && <Button variant="secondary" href={"/booking/" + movie.id + "?showtimeId=" + showtime.id}>Review Seats</Button>}
    </section>
    <BookingSummary movie={movie} cinema={cinema} showtime={showtime} selectedSeats={seats} totalPkr={showtime.pricePkr * seats.length} />
  </main>;
}
