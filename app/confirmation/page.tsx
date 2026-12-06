import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBackground } from "@/components/layout/PageBackground";
import { ConfirmationClient } from "@/components/booking/ConfirmationClient";
import { requireUser } from "@/lib/auth-user";
import { ownBooking } from "@/lib/db/bookings";
import { publicId } from "@/lib/db/contracts";
import { findMovie, relatedMovies } from "@/lib/db/movies";

export const metadata: Metadata = {
  title: "Booking Confirmation",
  description:
    "View your confirmed mock cinema booking, copy its booking ID and print a simulated digital ticket.",
};
interface ConfirmationPageProps {
  searchParams: Promise<{ bookingId?: string | string[] }>;
}
export default function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      lockOnScroll
      className="confirmation-page"
    >
      <Suspense
        fallback={
          <main className="confirmation-recovery" role="status">
            <p>Loading your mock ticket…</p>
          </main>
        }
      >
        <ConfirmedBooking searchParams={searchParams} />
      </Suspense>
    </PageBackground>
  );
}

async function ConfirmedBooking({ searchParams }: ConfirmationPageProps) {
  const { bookingId } = await searchParams;
  const path = typeof bookingId === "string" ? "/confirmation?bookingId=" + encodeURIComponent(bookingId) : "/confirmation";
  const user = await requireUser(path);
  const id = publicId.safeParse(bookingId);
  const booking = id.success ? await ownBooking(user.id, id.data) : null;
  if (!booking || booking.status === "pending") return <ConfirmationClient />;
  const movie = await findMovie(booking.movie.id);
  const related = movie ? await relatedMovies(movie.id, movie.genres) : [];
  return <ConfirmationClient booking={booking} related={related} />;
}
