"use client";
import Image from "next/image";
import { useId, useState, type ReactNode } from "react";
import type { Cinema, Movie, Showtime } from "@/types";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { ShowtimeSelector, type ShowtimeSelection } from "./ShowtimeSelector";

export interface MovieDetailTabsProps {
  movie: Movie;
  cinemas: readonly Cinema[];
  showtimes: readonly Showtime[];
  children: ReactNode;
}
const tabs = ["Showtimes", "About", "Cast & Crew", "Reviews"] as const;
export function MovieDetailTabs({
  movie,
  cinemas,
  showtimes,
  children,
}: MovieDetailTabsProps) {
  const first =
    movie.status === "now-showing"
      ? showtimes.find((item) => item.movieId === movie.id)
      : undefined;
  const [selection, setSelection] = useState<ShowtimeSelection>({
    cinemaId: first?.cinemaId ?? "",
    date: first?.date ?? "",
    format: first?.format ?? "2D",
    showtimeId: first?.id ?? "",
  });
  const [active, setActive] = useState<(typeof tabs)[number]>("Showtimes");
  const [bookmarked, setBookmarked] = useState(false);
  const id = useId();
  const selected =
    movie.status === "now-showing"
      ? showtimes.find(
          (item) =>
            item.id === selection.showtimeId &&
            item.movieId === movie.id &&
            item.cinemaId === selection.cinemaId &&
            item.date === selection.date &&
            item.format === selection.format,
        )
      : undefined;
  return (
    <>
      {children}
      <div className="detail-actions">
        {selected ? (
          <Button
            href={`/booking/${encodeURIComponent(movie.id)}?showtimeId=${encodeURIComponent(selected.id)}`}
          >
            Book Tickets
          </Button>
        ) : (
          <Button disabled>Book Tickets</Button>
        )}
        <IconButton
          label={bookmarked ? "Remove bookmark" : "Bookmark movie"}
          aria-pressed={bookmarked}
          onClick={() => setBookmarked(!bookmarked)}
          className="detail-bookmark"
        >
          <Image
            src="/assets/icons/detail-bookmark.svg"
            alt=""
            width={51}
            height={52}
          />
        </IconButton>
        <span role="status" className="sr-only">
          {bookmarked ? `${movie.title} bookmarked for this visit.` : ""}
        </span>
      </div>
      <div role="tablist" aria-label="Movie details" className="detail-tabs">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={active === tab}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={active === tab ? 0 : -1}
            onClick={() => setActive(tab)}
            onKeyDown={(event) => {
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? 3
                    : (index + (event.key === "ArrowRight" ? 1 : 3)) % 4;
              setActive(tabs[next]);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }}
          >
            {tab}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={active !== tab}
          tabIndex={0}
          className={`detail-tabpanel ${tab !== "Showtimes" ? "detail-copy-panel" : ""}`}
        >
          {tab === "Showtimes" && (
            <ShowtimeSelector
              movie={movie}
              cinemas={cinemas}
              showtimes={showtimes}
              selection={selection}
              onChange={setSelection}
            />
          )}
          {tab === "About" && (
            <p>
              {movie.synopsis} Released {movie.year}. Language: {movie.language}
              .{" "}
              {movie.status === "coming-soon"
                ? "Coming soon."
                : "Now showing. See Showtimes for available screenings."}
            </p>
          )}
          {tab === "Cast & Crew" &&
            (movie.cast.length + movie.crew.length ? (
              <ul>
                {[...movie.cast, ...movie.crew].map((person) => (
                  <li key={`${person.name}-${person.role}`}>
                    {person.name} — {person.role}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Cast and crew credits were not supplied for this movie.</p>
            ))}
          {tab === "Reviews" && (
            <p>
              Demo audience rating: {movie.audienceRating.toFixed(1)} / 10. This
              is a mock score, not a live audience review. No written reviews
              have been supplied.
            </p>
          )}
        </div>
      ))}
    </>
  );
}
