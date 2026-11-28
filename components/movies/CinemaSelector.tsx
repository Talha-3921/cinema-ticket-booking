import Image from "next/image";
import type { Cinema } from "@/types";
export interface CinemaSelectorProps {
  cinemas: readonly Cinema[];
  value: string;
  onChange: (id: string) => void;
}
export function CinemaSelector({
  cinemas,
  value,
  onChange,
}: CinemaSelectorProps) {
  const cinema = cinemas.find((item) => item.id === value);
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
