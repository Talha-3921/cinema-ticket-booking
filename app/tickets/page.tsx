import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountGate } from "@/components/auth/AccountGate";
import { PageBackground } from "@/components/layout/PageBackground";
import { MyTicketsClient } from "@/components/booking/MyTicketsClient";

export const metadata: Metadata = {
  title: "My Tickets",
  description:
    "View upcoming, past and cancelled mock cinema bookings, print digital tickets and manage local reservations.",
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
        <AccountGate path="/tickets"><MyTicketsClient /></AccountGate>
      </Suspense>
    </PageBackground>
  );
}
