import Image from "next/image";
import type { ReactNode } from "react";
import type { Cinema, Movie, Seat, Showtime } from "@/types";
import { formatDuration } from "@/lib/format";

export interface BookingSummaryProps {
  movie: Movie;
  cinema?: Cinema;
  showtime?: Showtime;
  selectedSeats: readonly Seat[];
  totalPkr: number;
  children?: ReactNode;
}
export function BookingSummary({
  movie,
  cinema,
  showtime,
  selectedSeats,
  totalPkr,
  children,
}: BookingSummaryProps) {
  return (
    <aside className="booking-summary" aria-labelledby="booking-summary-title">
      <h2 id="booking-summary-title">Booking Summary</h2>
      <div className="booking-summary-movie">
        <div className="booking-summary-poster">
          <Image
            src={movie.poster}
            alt={`${movie.title} poster`}
            fill
            sizes="122px"
            className="object-cover"
          />
          <span aria-hidden="true" />
        </div>
        <div>
          <h3>{movie.title}</h3>
          <p>{movie.genre}</p>
          <p>{formatDuration(movie.durationMinutes)}</p>
          <p>{movie.ageRating}</p>
        </div>
      </div>
      <dl className="booking-summary-fields">
        <div>
          <dt>Showtime</dt>
          <dd className="booking-summary-time">
            {showtime ? (
              <>
                <span>
                  {new Intl.DateTimeFormat("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: showtime.timeZone,
                  }).format(new Date(showtime.startsAt))}
                </span>
                <span>
                  {new Intl.DateTimeFormat("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: showtime.timeZone,
                  }).format(new Date(showtime.startsAt))}
                </span>
              </>
            ) : (
              "Choose a valid showtime"
            )}
          </dd>
        </div>
        <div>
          <dt>Cinema</dt>
          <dd>{cinema?.name ?? "No cinema selected"}</dd>
        </div>
        <div>
          <dt>Seats</dt>
          <dd className="booking-summary-seats" aria-live="polite">
            {selectedSeats.length
              ? selectedSeats
                  .map((seat) => `${seat.row}${seat.number}`)
                  .join(", ")
              : "No seats selected"}
            <span className="booking-quantity">
              {selectedSeats.length}{" "}
              {selectedSeats.length === 1 ? "ticket" : "tickets"}
            </span>
          </dd>
        </div>
      </dl>
      <div className="booking-summary-total">
        <span>Total Price</span>
        <output aria-label="Total price" aria-live="polite">
          {totalPkr.toLocaleString("en-PK")} PKR
        </output>
      </div>
      {children}
    </aside>
  );
}
