"use client";

import { useEffect, useRef, useState } from "react";
import { ticketQrPayload } from "@/lib/ticket";

export interface TicketQRCodeProps {
  bookingId: string;
  cancelled?: boolean;
}
export function TicketQRCode({
  bookingId,
  cancelled = false,
}: TicketQRCodeProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  useEffect(() => {
    if (cancelled) return;
    let disposed = false;
    const element = canvas.current;
    import("qrcode")
      .then(
        (qr) =>
          element &&
          qr.toCanvas(element, ticketQrPayload(bookingId), {
            width: 302,
            margin: 4,
            errorCorrectionLevel: "M",
          }),
      )
      .then(() => {
        if (!disposed) setStatus("ready");
      })
      .catch(() => {
        if (!disposed) setStatus("error");
      });
    return () => {
      disposed = true;
    };
  }, [bookingId, cancelled]);
  if (cancelled)
    return (
      <figure className="ticket-qr ticket-qr-cancelled">
        <div
          className="cancelled-qr"
          role="img"
          aria-label="Cancelled ticket; QR code disabled"
        >
          CANCELLED
        </div>
        <figcaption>
          Mock booking cancelled.
          <br />
          No real refund was processed.
        </figcaption>
      </figure>
    );
  return (
    <figure className="ticket-qr">
      <canvas
        ref={canvas}
        width={302}
        height={302}
        role="img"
        aria-label="Mock QR code containing a simulated ticket identifier"
        aria-busy={status === "loading"}
        data-qr-status={status}
      />
      {status === "error" && (
        <p role="alert">
          QR preview unavailable. Use the booking ID for this demonstration.
        </p>
      )}
      <figcaption>
        Simulated ticket QR.
        <br />
        Not valid for cinema entry.
      </figcaption>
    </figure>
  );
}
