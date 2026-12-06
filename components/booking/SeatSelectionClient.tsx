"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Cinema, Movie, Seat, Showtime } from "@/types";
import { MovieMetadata } from "@/components/movies/MovieMetadata";
import {
  ShowtimeSelector,
  type ShowtimeSelection,
} from "@/components/movies/ShowtimeSelector";
import { Button } from "@/components/ui/Button";
import { SeatMap } from "./SeatMap";
import { BookingSummary } from "./BookingSummary";

export interface SeatSelectionClientProps {
  movie: Movie;
  initialShowtime: Showtime;
  cinemas: readonly Cinema[];
  showtimes: readonly Showtime[];
  availableSeats: readonly Seat[];
}
export function SeatSelectionClient({
  movie,
  initialShowtime,
  cinemas,
  showtimes,
  availableSeats,
}: SeatSelectionClientProps) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  useEffect(() => {
    function refresh() {
      if (document.visibilityState === "visible") router.refresh();
    }
    const timer = window.setInterval(refresh, 20000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [router]);
  const [selection, setSelection] = useState<ShowtimeSelection>({
    cinemaId: initialShowtime.cinemaId,
    date: initialShowtime.date,
    format: initialShowtime.format,
    showtimeId: initialShowtime.id,
  });
  const showtime = showtimes.find(
    (item) =>
      item.id === selection.showtimeId &&
      item.movieId === movie.id &&
      item.cinemaId === selection.cinemaId &&
      item.date === selection.date &&
      item.format === selection.format,
  );
  const cinema = cinemas.find((item) => item.id === selection.cinemaId);
  const ready = showtime?.id === initialShowtime.id;
  const seats = ready ? availableSeats.map(seat => ({
    ...seat, status: seat.status === "available" && selectedIds.includes(seat.id) ? "selected" as const : seat.status,
  })) : [];
  const selectedSeats = seats.filter(seat => seat.status === "selected");
  const canProceed = ready && selectedSeats.length > 0;
  return (
    <main className="seat-selection-layout">
      <div className="booking-poster">
        <Image
          src={movie.poster}
          alt={`${movie.title} portrait poster`}
          fill
          preload
          sizes="(max-width: 599px) 80vw, 314px"
          className="object-cover"
        />
        <span aria-hidden="true" />
      </div>
      <header className="booking-movie-heading">
        <h1>{movie.title.toUpperCase()}</h1>
        <p>{movie.tagline}</p>
        <MovieMetadata movie={movie} />
        <p>Seats are reserved when you confirm your booking.</p>
        {ready && selectedIds.length > selectedSeats.length && <p role="status">Some selected seats are now occupied. Review your selection.</p>}
      </header>
      <section
        className="booking-selection-controls"
        aria-label="Change cinema and showtime"
      >
        <ShowtimeSelector
          variant="booking"
          movie={movie}
          cinemas={cinemas}
          showtimes={showtimes}
          selection={selection}
          onChange={next => {
            setSelection(next);
            setSelectedIds([]);
            if (next.showtimeId && next.showtimeId !== initialShowtime.id) {
              router.replace("/booking/" + encodeURIComponent(movie.id) + "?showtimeId=" + encodeURIComponent(next.showtimeId), { scroll: false });
            }
          }}
        />
      </section>
      {showtime ? (
        <SeatMap
          seats={seats}
          disabled={!ready}
          onToggle={seat => {
            if (ready && seat.status !== "occupied") setSelectedIds(ids =>
              ids.includes(seat.id) ? ids.filter(id => id !== seat.id) : [...ids, seat.id]);
          }}
        />
      ) : (
        <section
          className="booking-seat-panel booking-unavailable"
          role="status"
        >
          <h2>No showtime available</h2>
          <p>Choose a scheduled date, cinema and format to select seats.</p>
          <Button href={`/movies/${movie.id}`} variant="secondary">
            Back to Movie
          </Button>
        </section>
      )}
      <BookingSummary
        movie={movie}
        cinema={cinema}
        showtime={showtime}
        selectedSeats={selectedSeats}
        totalPkr={selectedSeats.length * (showtime?.pricePkr ?? 0)}
      >
        <Button
          className="booking-proceed"
          disabled={!canProceed}
          onClick={() => {
            if (canProceed && showtime) router.push("/checkout?" + new URLSearchParams({ showtimeId: showtime.id, seats: selectedSeats.map(seat => seat.id).join(",") }));
          }}
        >
          Proceed to Booking
        </Button>
        <p className="sr-only" role="status">
          {!canProceed
            ? "Select at least one available seat and a valid showtime to proceed."
            : `${selectedSeats.length} tickets ready for checkout.`}
        </p>
      </BookingSummary>
    </main>
  );
}
