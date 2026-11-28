import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { movies } from "@/data/movies";
import {
  getMovieById,
  getRelatedMovies,
  getShowtimes,
  getCinemasForMovie,
} from "@/lib/catalog";
import { MovieDetails } from "@/components/movies/MovieDetails";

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
export default async function MoviePage({ params }: MoviePageProps) {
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
