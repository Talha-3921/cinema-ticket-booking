import type { Movie } from "@/types";
import { formatDuration } from "@/lib/format";
export interface MovieMetadataProps {
  movie: Movie;
}
export function MovieMetadata({ movie }: MovieMetadataProps) {
  return (
    <ul aria-label="Movie information" className="detail-metadata">
      <li>{movie.genre}</li>
      <li>{formatDuration(movie.durationMinutes)}</li>
      <li>{movie.ageRating}</li>
    </ul>
  );
}
