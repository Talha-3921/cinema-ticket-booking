import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { movies } from "@/data/movies";
import {
  getMovieById,
  getShowtimeById,
  getShowtimes,
  getCinemasForMovie,
} from "@/lib/catalog";
import { PageBackground } from "@/components/layout/PageBackground";
import { Button } from "@/components/ui/Button";
import { SeatSelectionClient } from "@/components/booking/SeatSelectionClient";
import { MovieLoadingState } from "@/components/movies/MovieLoadingState";
import { requireUser } from "@/lib/auth-user";

interface BookingPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ showtimeId?: string | string[] }>;
}
export function generateStaticParams() {
  return movies.map((movie) => ({ id: movie.id }));
}
export async function generateMetadata({
  params,
}: BookingPageProps): Promise<Metadata> {
  const movie = getMovieById((await params).id);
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
  const movie = getMovieById(id);
  if (!movie) notFound();
  const showtime =
    typeof showtimeId === "string" ? getShowtimeById(showtimeId) : undefined;
  const valid =
    showtime && showtime.movieId === movie.id && movie.status === "now-showing";
  return valid ? (
    <SeatSelectionClient
      key={`${movie.id}:${showtime.id}`}
      movie={movie}
      initialShowtime={showtime}
      cinemas={getCinemasForMovie(id)}
      showtimes={getShowtimes({ movieId: id })}
    />
  ) : (
    <main className="booking-recovery">
      <h1>
        {movie.status === "coming-soon" ? "COMING SOON" : "CHOOSE A SHOWTIME"}
      </h1>
      <p>
        {movie.status === "coming-soon"
          ? "Showtimes have not been announced for this movie."
          : "This showtime is missing or does not belong to this movie. Return to the movie to choose an available showtime."}
      </p>
      <Button href={`/movies/${encodeURIComponent(id)}`}>Back to Movie</Button>
    </main>
  );
}
