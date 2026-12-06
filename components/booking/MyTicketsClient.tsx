"use client";

import { useEffect, useState } from "react";
import type { Booking } from "@/types";
import { useBooking } from "@/context/BookingContext";
import {
  filterBookingHistory,
  isUpcomingBooking,
  type BookingHistoryFilter,
} from "@/lib/booking-history";
import { FilterTabs } from "@/components/ui/FilterTabs";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { DigitalTicket, type DigitalTicketAction } from "./DigitalTicket";

export function MyTicketsClient() {
  const { confirmedBookings, cancelledBookings, cancelBooking, isHydrated } =
    useBooking();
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
  const all = [...confirmedBookings, ...cancelledBookings];
  const visible = now === null ? [] : filterBookingHistory(all, filter, now);
  const pending = confirmedBookings.find((booking) => booking.id === pendingId);
  function requestCancellation(booking: Booking) {
    setPendingId(booking.id);
  }
  function confirmCancellation() {
    if (!pending) return;
    if (!isUpcomingBooking(pending, Date.now())) {
      setFeedback(
        "This showtime has already started and can no longer be cancelled.",
      );
      setNow(Date.now());
    } else {
      cancelBooking(pending.id);
      setFeedback(
        `Booking ${pending.id} cancelled. Your mock seats have been released. Find the cancelled ticket under Past. No real refund was processed.`,
      );
    }
    setPendingId(null);
  }
  return (
    <main className="tickets-content">
      <header className="tickets-heading">
        <h1>MY TICKETS</h1>
        <p>Your upcoming and past bookings.</p>
        <p className="text-sm">Account ticket history will be available when persistent booking is enabled.</p>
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
          {feedback}
        </p>
        {!isHydrated || now === null ? (
          <p role="status" className="tickets-empty">
            Loading your mock tickets…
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
                      : filter === "past"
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
            ? `Cancel your mock booking for ${pending.movie.title}? Your locally reserved seats will be released. No real refund is processed.`
            : "This booking is no longer available."
        }
        confirmLabel="Confirm Cancellation"
        onCancel={() => setPendingId(null)}
        onConfirm={confirmCancellation}
      />
    </main>
  );
}
