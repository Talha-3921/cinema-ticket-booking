"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelBookingAction } from "@/app/booking-actions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function CancelBookingButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  function confirm() {
    setOpen(false);
    startTransition(async () => {
      try {
        const result = await cancelBookingAction(id);
        setFeedback(result.error ?? "Booking cancelled. Seats released.");
        if (result.booking) router.refresh();
      } catch {
        setFeedback("The request was interrupted. Refresh to check the booking status.");
      }
    });
  }

  return <>
    <button type="button" className="admin-button" disabled={busy} onClick={() => setOpen(true)}>Cancel booking</button>
    {feedback && <p role="status">{feedback}</p>}
    <ConfirmDialog open={open} title="Cancel this booking?" description="The reserved seats will be released and the ticket will stay in history. No refund is processed."
      onConfirm={confirm} onCancel={() => setOpen(false)} confirmLabel="Confirm Cancellation" />
  </>;
}
