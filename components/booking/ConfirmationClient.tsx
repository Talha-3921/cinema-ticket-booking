"use client";

import Image from "next/image";
import { useBooking } from "@/context/BookingContext";
import { getRelatedMovies } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { MovieCarousel } from "@/components/movies/MovieCarousel";
import { DigitalTicket } from "./DigitalTicket";

export interface ConfirmationClientProps {
  bookingId?: string;
}
export function ConfirmationClient({ bookingId }: ConfirmationClientProps) {
  const { confirmedBookings, isHydrated } = useBooking();
  const booking = confirmedBookings.find((item) => item.id === bookingId);
  if (!isHydrated)
    return (
      <main className="confirmation-recovery" role="status">
        <p>Loading your mock ticket…</p>
      </main>
    );
  if (!booking)
    return (
      <main className="confirmation-recovery">
        <h1>NO CONFIRMED TICKET FOUND</h1>
        <p>
          Complete a booking first, or return from Checkout with its booking ID.
          Mock tickets are kept in memory during your current visit.
        </p>
        <Button href="/movies">Browse Movies</Button>
      </main>
    );
  return (
    <main className="confirmation-content">
      <header className="confirmation-heading">
        <Image
          src="/assets/icons/confirmed.svg"
          alt=""
          width={100}
          height={100}
          preload
        />
        <h1>BOOKING CONFIRMED</h1>
        <p>Your movie ticket is ready!</p>
      </header>
      <DigitalTicket
        booking={booking}
        actions={[
          { id: "download", label: "Download Ticket", kind: "print" },
          {
            id: "history",
            label: "View My Tickets",
            kind: "link",
            href: "/tickets",
            variant: "secondary",
          },
        ]}
      />
      <MovieCarousel
        title="MORE LIKE THIS"
        movies={getRelatedMovies(booking.movie.id)}
        movieHrefBase="/movies"
        className="confirmation-related"
      />
    </main>
  );
}
