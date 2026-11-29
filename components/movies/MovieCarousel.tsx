"use client";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import type { Movie } from "@/types";
import { MovieCard } from "./MovieCard";
import { IconButton } from "@/components/ui/IconButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
export interface MovieCarouselProps {
  movies: readonly Movie[];
  title: string;
  subtitle?: string;
  className?: string;
  /** Supply links only once the corresponding pages exist. */
  getMovieHref?: (movie: Movie) => string;
  movieHrefBase?: string;
}
export function MovieCarousel({
  movies,
  title,
  subtitle,
  className = "",
  getMovieHref,
  movieHrefBase,
}: MovieCarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const [start, setStart] = useState(0);
  const orderedMovies = [...movies.slice(start), ...movies.slice(0, start)];
  function move(direction: number) {
    const element = track.current;
    if (!element || movies.length < 2) return;
    const maximum = element.scrollWidth - element.clientWidth;
    if (maximum <= 1) {
      setStart(
        (current) => (current + direction + movies.length) % movies.length,
      );
      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const step =
      (element.querySelector("article")?.getBoundingClientRect().width ?? 488) +
      (window.innerWidth < 600 ? 20 : 44);
    element.scrollTo({
      left:
        direction > 0 && element.scrollLeft >= maximum - 2
          ? 0
          : direction < 0 && element.scrollLeft <= 2
            ? maximum
            : element.scrollLeft + direction * step,
      behavior: reduced ? "instant" : "smooth",
    });
  }
  return (
    <section aria-labelledby={headingId} className={className}>
      <SectionHeading id={headingId} title={title} subtitle={subtitle} />
      <div className="movie-carousel-row relative mt-[29px] flex max-w-[1675px] items-center gap-[50px]">
        <div
          ref={track}
          tabIndex={0}
          aria-label="Movies; scroll horizontally to browse"
          className="movie-carousel-track flex min-w-0 gap-[44px] overflow-x-auto overscroll-x-contain snap-x snap-mandatory"
        >
          <>
            {orderedMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                href={
                  getMovieHref?.(movie) ??
                  (movieHrefBase
                    ? `${movieHrefBase}/${encodeURIComponent(movie.id)}`
                    : undefined)
                }
                className="snap-start"
              />
            ))}
          </>
        </div>
        <IconButton
          label="Next movies"
          onClick={() => move(1)}
          disabled={movies.length < 2}
          className="carousel-next h-[74.304px] w-[73px]"
        >
          <Image
            src="/assets/icons/carousel-next.svg"
            alt=""
            width={73}
            height={74}
            style={{ width: "100%", height: "auto" }}
          />
        </IconButton>
      </div>
      <button
        type="button"
        onClick={() => move(-1)}
        className="sr-only focus:not-sr-only"
      >
        Previous movies
      </button>
    </section>
  );
}
