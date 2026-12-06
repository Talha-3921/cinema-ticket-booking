import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth-user";
import { PageBackground } from "@/components/layout/PageBackground";
import { CheckoutClient } from "@/components/booking/CheckoutClient";
import { Button } from "@/components/ui/Button";
import { findMovie } from "@/lib/db/movies";
import { findShowtime, previewSeats } from "@/lib/db/showtimes";
import { publicId } from "@/lib/db/contracts";
import { bookingSeatsInput } from "@/lib/booking-input";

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
        <CheckoutContent searchParams={searchParams} />
      </Suspense>
    </PageBackground>
  );
}

async function CheckoutContent({ searchParams }: Pick<PageProps<"/checkout">, "searchParams">) {
  const query = await searchParams;
  const id = publicId.safeParse(query.showtimeId);
  const seatSelection = bookingSeatsInput.safeParse(typeof query.seats === "string" && query.seats.length <= 4000 ? query.seats.split(",") : []);
  const ids = seatSelection.success ? seatSelection.data : [];
  const user = await requireUser("/checkout");
  const showtime = id.success && ids.length ? await findShowtime(id.data) : null;
  const [movie, available] = showtime ? await Promise.all([findMovie(showtime.movieId), previewSeats(showtime.id)]) : [null, []];
  const seats = available.filter(seat => ids.includes(seat.id) && seat.status === "available");
  if (!showtime || !movie || !seats.length || seats.length !== ids.length) return (
    <main className="checkout-recovery"><h1>CHOOSE YOUR SEATS FIRST</h1><p>Choose available seats for a future screening.</p><Button href={showtime ? "/booking/" + showtime.movieId + "?showtimeId=" + showtime.id : "/movies"}>{showtime ? "Choose Seats" : "Browse Movies"}</Button></main>
  );
  return <CheckoutClient key={showtime.id + ":" + ids.join(",")} movie={movie} cinema={showtime.cinema} showtime={showtime} seats={seats}
    initialCustomer={{ fullName: user.name, email: user.email, phone: "" }} />;
}
