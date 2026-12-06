import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-user";
import { ownBooking } from "@/lib/db/bookings";
import { publicId } from "@/lib/db/contracts";
import { PageBackground } from "@/components/layout/PageBackground";
import { DigitalTicket } from "@/components/booking/DigitalTicket";

export const metadata = { title: "Booking Details", description: "View a ticket from your Newxlist account." };

type BookingDetailsProps = { params: Promise<{ id: string }> };
export default function BookingDetails({ params }: BookingDetailsProps) {
  return <PageBackground src="/assets/backgrounds/dune.webp" className="tickets-page" preload lockOnScroll>
    <Suspense fallback={<p role="status" className="account-status">Loading booking details…</p>}><Details params={params} /></Suspense>
  </PageBackground>;
}

async function Details({ params }: BookingDetailsProps) {
  const { id } = await params;
  const user = await requireUser("/dashboard/bookings/" + encodeURIComponent(id));
  if (!publicId.safeParse(id).success) notFound();
  const booking = await ownBooking(user.id, id);
  if (!booking) notFound();
  return <main className="tickets-content">
    <header className="tickets-heading"><h1>BOOKING DETAILS</h1><p>{booking.movie.title}</p></header>
    <div className="tickets-main">
      <DigitalTicket booking={booking} statusLabel={booking.status.toUpperCase()} actions={[
        ...(booking.status === "confirmed" ? [{ id: "download", label: "Download Ticket", kind: "print" as const }] : []),
        { id: "history", label: "My Tickets", kind: "link", href: "/tickets", variant: "secondary" },
      ]} />
    </div>
  </main>;
}
