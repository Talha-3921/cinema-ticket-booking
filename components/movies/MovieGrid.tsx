import type { Movie } from "@/types";
import { MovieCard } from "./MovieCard";
export interface MovieGridProps {
  movies: readonly Movie[];
}
export function MovieGrid({ movies }: MovieGridProps) {
  return (
    <div className="movie-grid" aria-label="Movie results">
      {movies.map((movie) => (
        <div key={movie.id} className="movie-grid-item">
          <MovieCard
            movie={movie}
            href={`/movies/${encodeURIComponent(movie.id)}`}
          />
        </div>
      ))}
    </div>
  );
}
