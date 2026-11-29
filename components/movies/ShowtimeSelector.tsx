import Image from "next/image";
import type { Cinema, Movie, Showtime } from "@/types";
import { CinemaSelector } from "./CinemaSelector";
import { DateSelector } from "./DateSelector";
export interface ShowtimeSelection {
  cinemaId: string;
  date: string;
  format: Showtime["format"];
  showtimeId: string;
}
export interface ShowtimeSelectorProps {
  movie: Movie;
  cinemas: readonly Cinema[];
  showtimes: readonly Showtime[];
  selection: ShowtimeSelection;
  onChange: (selection: ShowtimeSelection) => void;
  variant?: "details" | "booking";
}
export function ShowtimeSelector({
  movie,
  cinemas,
  showtimes,
  selection,
  onChange,
  variant = "details",
}: ShowtimeSelectorProps) {
  const cinema = cinemas.find((item) => item.id === selection.cinemaId);
  const available = showtimes.filter(
    (item) =>
      item.movieId === movie.id &&
      item.cinemaId === selection.cinemaId &&
      item.date === selection.date &&
      item.format === selection.format,
  );
  function update(patch: Partial<ShowtimeSelection>) {
    const next = { ...selection, ...patch };
    const match = showtimes.find(
      (item) =>
        item.movieId === movie.id &&
        item.cinemaId === next.cinemaId &&
        item.date === next.date &&
        item.format === next.format,
    );
    onChange({ ...next, showtimeId: match?.id ?? "" });
  }
  return (
    <div
      className={`detail-showtimes ${variant === "booking" ? "booking-showtimes" : ""}`}
    >
      <div className="detail-showtime-bar">
        {variant === "booking" && (
          <h2 className="booking-time-heading">Select Showtime</h2>
        )}
        {variant === "booking" && (
          <h2 className="booking-cinema-heading">Select Cinema</h2>
        )}
        <CinemaSelector
          variant={variant === "booking" ? "cards" : "select"}
          cinemas={cinemas}
          value={selection.cinemaId}
          onChange={(cinemaId) => {
            const first = showtimes.find(
              (item) => item.movieId === movie.id && item.cinemaId === cinemaId,
            );
            update({ cinemaId, format: first?.format ?? "2D" });
          }}
        />
        <div
          role="group"
          aria-label="Available showtimes"
          className="detail-time-options"
        >
          {available.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selection.showtimeId === item.id}
              onClick={() => onChange({ ...selection, showtimeId: item.id })}
            >
              {new Intl.DateTimeFormat("en-US", {
                hour: "numeric",
                minute: "2-digit",
                timeZone: item.timeZone,
              }).format(new Date(item.startsAt))}
            </button>
          ))}
        </div>
        <DateSelector
          value={selection.date}
          disabled={movie.status === "coming-soon" || !showtimes.length}
          onChange={(date) => update({ date })}
        />
        <label className="detail-format">
          <Image
            src="/assets/icons/detail-projector.svg"
            alt=""
            width={20}
            height={18}
          />
          <span className="sr-only">Screen format</span>
          <select
            aria-label="Screen format"
            value={selection.format}
            disabled={!cinema}
            onChange={(event) =>
              update({ format: event.target.value as Showtime["format"] })
            }
          >
            {(cinema?.supportedFormats ?? ["2D"]).map((format) => (
              <option key={format} value={format}>
                {format}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!available.length && (
        <p role="status" className="detail-availability">
          {movie.status === "coming-soon"
            ? "COMING SOON — showtimes have not been announced. Booking is unavailable."
            : "No showtimes for this cinema, date and format. Choose another selection."}
        </p>
      )}
    </div>
  );
}
