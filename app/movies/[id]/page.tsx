import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { movies } from "@/data/movies";
import {
  getMovieById,
  getRelatedMovies,
  getShowtimes,
  getCinemasForMovie,
} from "@/lib/catalog";
import { MovieDetails } from "@/components/movies/MovieDetails";
import { MovieLoadingState } from "@/components/movies/MovieLoadingState";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}
export function generateStaticParams() {
  return movies.map((movie) => ({ id: movie.id }));
}
export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = getMovieById(id);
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
  const movie = getMovieById(id);
  if (!movie) notFound();
  return (
    <MovieDetails
      movie={movie}
      showtimes={getShowtimes({ movieId: id })}
      cinemas={getCinemasForMovie(id)}
      relatedMovies={getRelatedMovies(id)}
    />
  );
}
