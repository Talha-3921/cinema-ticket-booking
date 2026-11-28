import { movies } from "@/data/movies";
import { cinemas } from "@/data/cinemas";
import { showtimes } from "@/data/showtimes";
import type { Cinema, Movie, Showtime } from "@/types";

export function getMovieById(id: string): Movie | undefined {
  return movies.find((movie) => movie.id === id);
}

export function getMovieBySlug(slug: string): Movie | undefined {
  return movies.find((movie) => movie.slug === slug);
}

/** Same-genre matches first, then the remaining catalog in stable order. */
export function getRelatedMovies(movieId: string, limit = 3): Movie[] {
  const movie = getMovieById(movieId);
  if (!movie || !Number.isFinite(limit) || limit <= 0) return [];
  const others = movies.filter((candidate) => candidate.id !== movieId);
  return [
    ...others.filter((candidate) => candidate.genre === movie.genre),
    ...others.filter((candidate) => candidate.genre !== movie.genre),
  ].slice(0, Math.floor(limit));
}

export function getCinemaById(id: string): Cinema | undefined {
  return cinemas.find((cinema) => cinema.id === id);
}

export function getCinemas(city?: string): Cinema[] {
  return cinemas.filter((cinema) => city === undefined || cinema.city === city);
}

export interface ShowtimeFilters {
  movieId?: Movie["id"];
  /** YYYY-MM-DD, in the cinema's Asia/Karachi time zone. */
  date?: string;
  cinemaId?: Cinema["id"];
}

/** Fixed demo schedule: no implicit Date.now() or live availability filtering. */
export function getShowtimes(filters: ShowtimeFilters = {}): Showtime[] {
  return showtimes
    .filter(
      (showtime) =>
        (filters.movieId === undefined ||
          showtime.movieId === filters.movieId) &&
        (filters.date === undefined || showtime.date === filters.date) &&
        (filters.cinemaId === undefined ||
          showtime.cinemaId === filters.cinemaId),
    )
    .sort(
      (first, second) =>
        first.startsAt.localeCompare(second.startsAt) ||
        first.id.localeCompare(second.id),
    );
}

export function getShowtimeById(id: string): Showtime | undefined {
  return showtimes.find((showtime) => showtime.id === id);
}

export function getCinemasForMovie(movieId: string): Cinema[] {
  const cinemaIds = new Set(
    getShowtimes({ movieId }).map((showtime) => showtime.cinemaId),
  );
  return cinemas.filter((cinema) => cinemaIds.has(cinema.id));
}
