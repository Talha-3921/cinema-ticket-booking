"use client";

import { useEffect, useState, useTransition } from "react";
import type { TicketBooking } from "@/types";
import { cancelBookingAction } from "@/app/booking-actions";
import {
  filterBookingHistory,
  isUpcomingBooking,
  type BookingHistoryFilter,
} from "@/lib/booking-history";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { DigitalTicket, type DigitalTicketAction } from "./DigitalTicket";

export function MyTicketsClient({ bookings }: { bookings: TicketBooking[] }) {
  const [cancelled, setCancelled] = useState<Record<string, TicketBooking>>({});
  const [busy, startTransition] = useTransition();
  const [filter, setFilter] = useState<BookingHistoryFilter>("upcoming");
  const [now, setNow] = useState<number | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    const update = () => setNow(Date.now());
    const frame = requestAnimationFrame(update);
    const interval = setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(interval);
      window.removeEventListener("focus", update);
    };
  }, []);
  const all = bookings.map(booking => cancelled[booking.id] ?? booking);
  const visible = now === null ? [] : filterBookingHistory(all, filter, now);
  const pending = all.find((booking) => booking.id === pendingId);
  function requestCancellation(booking: TicketBooking) {
    if (busy) return;
    setPendingId(booking.id);
  }
  function confirmCancellation() {
    if (!pending || busy) return;
    setPendingId(null);
    startTransition(async () => {
      try {
        const result = await cancelBookingAction(pending.id);
        if (!result.booking) {
          setFeedback(result.error ?? "Unable to cancel this booking.");
          return;
        }
        const booking = result.booking;
        setCancelled(current => ({ ...current, [booking.id]: booking }));
        setFeedback("Booking cancelled and seats released. The booking is in Past. No refund was processed.");
      } catch {
        setFeedback("The request was interrupted. Refresh your tickets to check the latest status.");
      }
    });
  }
  return (
    <main className="tickets-content">
      <header className="tickets-heading">
        <h1>MY TICKETS</h1>
        <p>Your upcoming and past bookings.</p>
      </header>
      <div className="tickets-main">
        <FilterTabs<BookingHistoryFilter>
          value={filter}
          onChange={setFilter}
          options={[
            { label: "Upcoming", value: "upcoming" },
            { label: "Past", value: "past" },
          ]}
          label="Booking history"
          showChevron={false}
          className="tickets-filters"
        />
        <p role="status" className="tickets-feedback">
          {busy ? "Cancelling booking…" : feedback}
        </p>
        {now === null ? (
          <p role="status" className="tickets-empty">
            Loading your tickets…
          </p>
        ) : visible.length ? (
          <div className="tickets-list">
            {visible.map((booking) => {
              const actions: DigitalTicketAction[] =
                booking.status === "confirmed"
                  ? [
                      {
                        id: "download",
                        label: "Download Ticket",
                        kind: "print",
                      },
                    ]
                  : [];
              if (isUpcomingBooking(booking, now))
                actions.push({
                  id: "cancel",
                  label: "Cancel Booking",
                  kind: "button",
                  variant: "secondary",
                  onClick: requestCancellation,
                });
              return (
                <DigitalTicket
                  key={booking.id}
                  booking={booking}
                  variant="history"
                  statusLabel={
                    booking.status === "cancelled"
                      ? "CANCELLED — no real refund processed"
                      : booking.status === "pending" ? "PENDING" : filter === "past"
                        ? "PAST SHOWTIME"
                        : undefined
                  }
                  actions={actions}
                />
              );
            })}
          </div>
        ) : (
          <section className="tickets-empty">
            <h2>
              {filter === "upcoming"
                ? "NO UPCOMING BOOKINGS"
                : "NO PAST BOOKINGS"}
            </h2>
            <p>
              {filter === "upcoming"
                ? "Discover a movie and choose your seats to create a mock ticket."
                : "Completed showtimes and cancelled bookings will appear here."}
            </p>
            <Button href="/movies">Browse Movies</Button>
          </section>
        )}
      </div>
      <ConfirmDialog
        open={!!pendingId}
        title="Cancel this booking?"
        description={
          pending
            ? `Cancel your booking for ${pending.movie.title}? Your seats will be released. No refund is processed.`
            : "This booking is no longer available."
        }
        confirmLabel="Confirm Cancellation"
        onCancel={() => setPendingId(null)}
        onConfirm={confirmCancellation}
      />
    </main>
  );
}
