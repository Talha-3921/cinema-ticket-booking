import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findMovie } from "@/lib/db/movies";
import { movieShowtimes, previewSeats } from "@/lib/db/showtimes";
import { PageBackground } from "@/components/layout/PageBackground";
import { Button } from "@/components/ui/Button";
import { SeatSelectionClient } from "@/components/booking/SeatSelectionClient";
import { MovieLoadingState } from "@/components/movies/MovieLoadingState";
import { requireUser } from "@/lib/auth-user";

interface BookingPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ showtimeId?: string | string[] }>;
}
export async function generateMetadata({
  params,
}: BookingPageProps): Promise<Metadata> {
  const movie = await findMovie((await params).id);
  if (!movie) notFound();
  return {
    title: `Select Seats — ${movie.title}`,
    description: `Choose your cinema seats and review your mock booking for ${movie.title}.`,
  };
}
export default function BookingPage({
  params,
  searchParams,
}: BookingPageProps) {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      className="seat-selection-page"
    >
      <Suspense
        fallback={<MovieLoadingState label="Loading seat selection…" />}
      >
        <BookingContent params={params} searchParams={searchParams} />
      </Suspense>
    </PageBackground>
  );
}

async function BookingContent({ params, searchParams }: BookingPageProps) {
  const { id } = await params;
  const { showtimeId } = await searchParams;
  const path = "/booking/" + encodeURIComponent(id);
  await requireUser(typeof showtimeId === "string" ? path + "?showtimeId=" + encodeURIComponent(showtimeId) : path);
  const movie = await findMovie(id);
  if (!movie) notFound();
  const showtimes = await movieShowtimes(id);
  const showtime = showtimes.find(item => item.id === showtimeId);
  return showtime ? (
    <SeatSelectionClient
      key={`${movie.id}:${showtime.id}`}
      movie={movie}
      initialShowtime={showtime}
      cinemas={[...new Map(showtimes.map(item => [item.cinemaId, item.cinema])).values()]}
      showtimes={showtimes}
      availableSeats={await previewSeats(showtime.id)}
    />
  ) : (
    <main className="booking-recovery">
      <h1>
        {movie.status === "coming-soon" ? "COMING SOON" : "CHOOSE A SHOWTIME"}
      </h1>
      <p>
        {movie.status === "coming-soon"
          ? "Showtimes have not been announced for this movie."
          : "This showtime is unavailable, has already started, or belongs to another movie. Choose a future screening from the movie page."}
      </p>
      <Button href={`/movies/${encodeURIComponent(id)}`}>Back to Movie</Button>
    </main>
  );
}
