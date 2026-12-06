"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Cinema, Movie, Showtime } from "@/types";
import { useBooking } from "@/context/BookingContext";
import { getShowtimeSeats } from "@/lib/seats";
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
}
export function SeatSelectionClient({
  movie,
  initialShowtime,
  cinemas,
  showtimes,
}: SeatSelectionClientProps) {
  const router = useRouter();
  const booking = useBooking();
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
  const {
    selectedMovieId,
    selectedShowtimeId,
    selectShowtime,
    clearDraftBooking,
  } = booking;
  useEffect(() => {
    if (
      showtime &&
      (selectedMovieId !== movie.id || selectedShowtimeId !== showtime.id)
    )
      selectShowtime(movie.id, showtime.id);
    else if (!showtime && selectedShowtimeId) clearDraftBooking();
  }, [
    showtime,
    movie.id,
    selectedMovieId,
    selectedShowtimeId,
    selectShowtime,
    clearDraftBooking,
  ]);
  const ready =
    !!showtime &&
    selectedMovieId === movie.id &&
    selectedShowtimeId === showtime.id;
  const selectedSeats = ready ? booking.selectedSeats : [];
  const seats = ready
    ? booking.seats
    : showtime
      ? getShowtimeSeats(showtime.id)
      : [];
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
        <p>Seat preview only. Reservations are unavailable in this phase.</p>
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
          onChange={setSelection}
        />
      </section>
      {showtime ? (
        <SeatMap
          seats={seats}
          disabled={!ready}
          onToggle={(seat) =>
            seat.status === "selected"
              ? booking.deselectSeat(seat.id)
              : booking.selectSeat(seat.id)
          }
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
        totalPkr={ready ? booking.totalPkr : 0}
      >
        <Button
          className="booking-proceed"
          disabled={!canProceed}
          onClick={() => {
            if (canProceed) router.push("/checkout");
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
