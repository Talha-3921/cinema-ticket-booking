"use client";

import Image from "next/image";
import type { Movie, TicketBooking } from "@/types";
import { Button } from "@/components/ui/Button";
import { MovieCarousel } from "@/components/movies/MovieCarousel";
import { DigitalTicket } from "./DigitalTicket";

export interface ConfirmationClientProps {
  booking?: TicketBooking;
  related?: Movie[];
}
export function ConfirmationClient({ booking, related = [] }: ConfirmationClientProps) {
  if (!booking)
    return (
      <main className="confirmation-recovery">
        <h1>NO CONFIRMED TICKET FOUND</h1>
        <p>
          Complete a booking or use My Tickets to find tickets for your account.
        </p>
        <Button href="/tickets">My Tickets</Button>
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
        <h1>{booking.status === "confirmed" ? "BOOKING CONFIRMED" : "BOOKING CANCELLED"}</h1>
        <p>{booking.status === "confirmed" ? "Your movie ticket is ready!" : "This booking remains in your ticket history."}</p>
      </header>
      <DigitalTicket
        booking={booking}
        actions={[
          ...(booking.status === "confirmed" ? [{ id: "download", label: "Download Ticket", kind: "print" as const }] : []),
          {
            id: "history",
            label: "View My Tickets",
            kind: "link",
            href: "/tickets",
            variant: "secondary",
          },
        ]}
      />
      {!!related.length && <MovieCarousel
        title="MORE LIKE THIS"
        movies={related}
        movieHrefBase="/movies"
        className="confirmation-related"
      />}
    </main>
  );
}
