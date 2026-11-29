"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import type { Booking } from "@/types";
import { resolveTicket } from "@/lib/ticket";
import { Button } from "@/components/ui/Button";
import { BookingId } from "./BookingId";
import { TicketDetails } from "./TicketDetails";
import { TicketQRCode } from "./TicketQRCode";

export type DigitalTicketAction = {
  id: string;
  label: string;
  variant?: "primary" | "secondary";
} & (
  | { kind: "print" }
  | { kind: "link"; href: string }
  | { kind: "button"; onClick: (booking: Booking) => void }
);
export interface DigitalTicketProps {
  booking: Booking;
  actions?: readonly DigitalTicketAction[];
  variant?: "confirmation" | "history";
  statusLabel?: string;
}
export function DigitalTicket({
  booking,
  actions = [],
  variant = "confirmation",
  statusLabel,
}: DigitalTicketProps) {
  const ticket = resolveTicket(booking);
  const ref = useRef<HTMLElement>(null);
  const headingId = useId();
  const [printFeedback, setPrintFeedback] = useState("");
  function print() {
    if (!ref.current) return;
    if (booking.status !== "confirmed") {
      setPrintFeedback(
        "Cancelled bookings cannot be downloaded as valid mock tickets.",
      );
      return;
    }
    if (
      ref.current.querySelector("canvas")?.getAttribute("data-qr-status") ===
      "loading"
    ) {
      setPrintFeedback(
        "The mock QR code is still loading. Try Download Ticket again in a moment.",
      );
      return;
    }
    ref.current.dataset.printTicket = "true";
    const clean = () => {
      if (ref.current) delete ref.current.dataset.printTicket;
    };
    window.addEventListener("afterprint", clean, { once: true });
    setPrintFeedback(
      "Printable mock ticket opened. Choose Save as PDF or a printer.",
    );
    window.print();
  }
  if (!ticket)
    return (
      <p role="status">
        This ticket is unavailable. Choose another confirmed booking.
      </p>
    );
  const controls = !!actions.length && (
    <div className="digital-ticket-actions" data-action-count={actions.length}>
      {actions.map((action) =>
        action.kind === "link" ? (
          <Button key={action.id} href={action.href} variant={action.variant}>
            {action.label}
          </Button>
        ) : (
          <Button
            key={action.id}
            variant={action.variant}
            onClick={() =>
              action.kind === "print" ? print() : action.onClick(booking)
            }
            title={
              action.kind === "print"
                ? "Open a printable mock ticket; save as PDF using your browser"
                : undefined
            }
          >
            {action.label}
          </Button>
        ),
      )}
    </div>
  );
  return (
    <div className="digital-ticket-wrapper" data-variant={variant}>
      <article
        ref={ref}
        className={`digital-ticket digital-ticket-${variant}`}
        aria-labelledby={headingId}
        data-booking-id={booking.id}
        data-booking-status={booking.status}
      >
        <h2 id={headingId} className="sr-only">
          Digital ticket for {ticket.movie.title}
        </h2>
        {statusLabel && <p className="digital-ticket-status">{statusLabel}</p>}
        <div className="ticket-poster">
          <Image
            src={ticket.movie.poster}
            alt={`${ticket.movie.title} portrait poster`}
            fill
            sizes="(max-width:599px) 80vw,304px"
            className="object-cover"
          />
          <span aria-hidden="true" />
        </div>
        <div className="ticket-information">
          <BookingId key={booking.id} id={booking.id} />
          <TicketDetails booking={booking} />
        </div>
        <TicketQRCode
          key={`${booking.id}:${booking.status}`}
          bookingId={booking.id}
          cancelled={booking.status === "cancelled"}
        />
        {variant === "history" && controls}
        <p className="ticket-print-disclaimer">
          University frontend project — simulated ticket only. No real cinema
          entry or payment.
        </p>
      </article>
      {variant !== "history" && controls}
      {actions.some((action) => action.kind === "print") && (
        <p className="ticket-print-feedback" role="status">
          {printFeedback ||
            (variant === "history"
              ? "Print or save a simulated PDF ticket."
              : "Download opens a printable mock ticket. Use Save as PDF.")}
        </p>
      )}
    </div>
  );
}
