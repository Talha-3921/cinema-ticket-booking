import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth-user";
import { PageBackground } from "@/components/layout/PageBackground";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { Button } from "@/components/ui/Button";
import { findMovie } from "@/lib/db/movies";
import { findShowtime, previewSeats } from "@/lib/db/showtimes";
import { publicId, objectId } from "@/lib/db/contracts";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review the selected cinema session and seats.",
};
export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      className="checkout-page"
    >
      <Suspense fallback={<p role="status" className="account-status">Loading checkout…</p>}>
        <CheckoutPreview searchParams={searchParams} />
      </Suspense>
    </PageBackground>
  );
}

async function CheckoutPreview({ searchParams }: Pick<PageProps<"/checkout">, "searchParams">) {
  await requireUser("/checkout");
  const query = await searchParams;
  const id = publicId.safeParse(query.showtimeId);
  const ids = typeof query.seats === "string" && query.seats.length <= 4000 ? [...new Set(query.seats.split(","))] : [];
  const showtime = id.success && ids.length && ids.every(value => objectId.safeParse(value).success) ? await findShowtime(id.data) : null;
  const [movie, available] = showtime ? await Promise.all([findMovie(showtime.movieId), previewSeats(showtime.id)]) : [null, []];
  const seats = available.filter(seat => ids.includes(seat.id) && seat.status === "available");
  if (!showtime || !movie || !seats.length || seats.length !== ids.length) return (
    <main className="checkout-recovery"><h1>CHOOSE YOUR SEATS FIRST</h1><p>Choose available seats for a future screening.</p><Button href="/movies">Browse Movies</Button></main>
  );
  return <main className="checkout-layout">
    <section className="checkout-customer-panel"><h1 id="checkout-heading">COMPLETE YOUR BOOKING</h1>
      <p className="account-message" role="status">Checkout is a preview. Reservations and payments are disabled until persistent booking is implemented.</p>
    </section>
    <BookingSummary movie={movie} cinema={showtime.cinema} showtime={showtime} selectedSeats={seats} totalPkr={showtime.pricePkr * seats.length} />
  </main>;
}
