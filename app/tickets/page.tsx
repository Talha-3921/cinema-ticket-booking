import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth-user";
import { listOwnedBookings } from "@/lib/db/bookings";
import { PageBackground } from "@/components/layout/PageBackground";
import { MyTicketsClient } from "@/components/booking/MyTicketsClient";

export const metadata: Metadata = {
  title: "My Tickets",
  description:
    "View your upcoming, past and cancelled bookings, print simulated tickets and manage your reservations.",
};
export default function TicketsPage() {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      lockOnScroll
      className="tickets-page"
    >
      <Suspense fallback={<p role="status" className="account-status">Loading tickets…</p>}>
        <TicketHistory />
      </Suspense>
    </PageBackground>
  );
}

async function TicketHistory() {
  const user = await requireUser("/tickets");
  return <MyTicketsClient bookings={await listOwnedBookings(user.id)} />;
}
