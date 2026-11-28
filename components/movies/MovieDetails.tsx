import Image from "next/image";
import type { Cinema, Movie, Showtime } from "@/types";
import { PageBackground } from "@/components/layout/PageBackground";
import { MovieCarousel } from "./MovieCarousel";
import { MovieMetadata } from "./MovieMetadata";
import { MovieDetailTabs } from "./MovieDetailTabs";
import { MockTrailer } from "./MockTrailer";

export interface MovieDetailsProps {
  movie: Movie;
  cinemas: readonly Cinema[];
  showtimes: readonly Showtime[];
  relatedMovies: readonly Movie[];
}
export function MovieDetails({
  movie,
  cinemas,
  showtimes,
  relatedMovies,
}: MovieDetailsProps) {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      className="movie-details-page"
    >
      <main>
        <div className="detail-layout">
          <div className="detail-poster">
            <Image
              src={movie.poster}
              alt={`${movie.title} portrait poster`}
              fill
              preload
              sizes="(max-width: 599px) 80vw, 397px"
              className="object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
            <MockTrailer movie={movie} />
          </div>
          <div
            className={`detail-info ${movie.title.length > 20 ? "detail-long-title" : ""}`}
          >
            <Image
              src={movie.backdrop}
              alt=""
              fill
              preload
              sizes="(max-width: 899px) 100vw, 74vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-control bg-black/30"
            />
            <MovieDetailTabs
              key={movie.id}
              movie={movie}
              cinemas={cinemas}
              showtimes={showtimes}
            >
              <h1>{movie.title.toUpperCase()}</h1>
              <p className="detail-tagline">{movie.tagline.toUpperCase()}</p>
              <MovieMetadata movie={movie} />
              <p className="detail-synopsis">{movie.synopsis}</p>
            </MovieDetailTabs>
          </div>
        </div>
        <MovieCarousel
          movies={relatedMovies.filter((item) => item.id !== movie.id)}
          title="MORE LIKE THIS"
          movieHrefBase="/movies"
          className="detail-related"
        />
      </main>
    </PageBackground>
  );
}
