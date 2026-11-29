import type { Seat as SeatRecord } from "@/types";

export interface SeatProps {
  seat: SeatRecord;
  disabled?: boolean;
  onToggle: (seat: SeatRecord) => void;
}
export function Seat({ seat, disabled = false, onToggle }: SeatProps) {
  return (
    <button
      type="button"
      className={`booking-seat booking-seat-${seat.status}`}
      data-seat-id={seat.id}
      aria-label={`Seat ${seat.row}${seat.number}, ${seat.status}`}
      aria-pressed={seat.status === "selected"}
      disabled={disabled || seat.status === "occupied"}
      onClick={() => onToggle(seat)}
      title={`${seat.row}${seat.number} — ${seat.status}`}
    />
  );
}
