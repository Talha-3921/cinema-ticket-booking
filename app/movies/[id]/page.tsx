import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findMovie, relatedMovies } from "@/lib/db/movies";
import { movieShowtimes } from "@/lib/db/showtimes";
import { MovieDetails } from "@/components/movies/MovieDetails";
import { MovieLoadingState } from "@/components/movies/MovieLoadingState";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}
export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = await findMovie(id);
  if (!movie) notFound();
  return { title: movie.title, description: movie.synopsis };
}
export default function MoviePage({ params }: MoviePageProps) {
  return (
    <Suspense fallback={<MovieLoadingState label="Loading movie details…" />}>
      <MovieContent params={params} />
    </Suspense>
  );
}

async function MovieContent({ params }: MoviePageProps) {
  const { id } = await params;
  const movie = await findMovie(id);
  if (!movie) notFound();
  const [showtimes, related] = await Promise.all([movieShowtimes(id), relatedMovies(id, movie.genres)]);
  return (
    <MovieDetails
      movie={movie}
      showtimes={showtimes}
      cinemas={[...new Map(showtimes.map(showtime => [showtime.cinemaId, showtime.cinema])).values()]}
      relatedMovies={related}
    />
  );
}
