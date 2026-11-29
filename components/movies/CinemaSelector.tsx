import Image from "next/image";
import type { Cinema } from "@/types";
export interface CinemaSelectorProps {
  cinemas: readonly Cinema[];
  value: string;
  onChange: (id: string) => void;
  variant?: "select" | "cards";
}
export function CinemaSelector({
  cinemas,
  value,
  onChange,
  variant = "select",
}: CinemaSelectorProps) {
  const cinema = cinemas.find((item) => item.id === value);
  if (variant === "cards")
    return (
      <div className="booking-cinemas" role="group" aria-label="Cinema">
        {cinemas.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={value === item.id}
            onClick={() => onChange(item.id)}
          >
            <Image
              src="/assets/icons/detail-projector.svg"
              alt=""
              width={21}
              height={19}
            />
            <span>
              <span className="booking-cinema-name">{item.name}</span>
              <span className="booking-cinema-address">
                {item.location}, {item.city}
              </span>
            </span>
          </button>
        ))}
      </div>
    );
  return (
    <div className="detail-cinema">
      <Image
        src="/assets/icons/detail-theatre.svg"
        alt=""
        width={51}
        height={52}
      />
      <label>
        <span className="sr-only">Cinema</span>
        <select
          aria-label="Cinema"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={!cinemas.length}
        >
          {!cinemas.length && <option value="">No cinemas available</option>}
          {cinemas.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <span className="detail-cinema-location">
          {cinema ? `${cinema.location}, ${cinema.city}` : "No scheduled venue"}
        </span>
      </label>
    </div>
  );
}
