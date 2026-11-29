import type { Seat as SeatRecord } from "@/types";
import { seatRows } from "@/lib/seats";
import { Seat } from "./Seat";
import { CinemaScreen } from "./CinemaScreen";
import { SeatLegend } from "./SeatLegend";

export interface SeatMapProps {
  seats: readonly SeatRecord[];
  disabled?: boolean;
  onToggle: (seat: SeatRecord) => void;
}
export function SeatMap({ seats, disabled, onToggle }: SeatMapProps) {
  return (
    <section className="booking-seat-panel" aria-label="Choose your seats">
      <div
        className="seat-map-viewport"
        role="region"
        aria-label="Auditorium seats"
      >
        <div className="seat-map-layout">
          <CinemaScreen />
          <div className="seat-map-rows">
            {seatRows.map((row) => (
              <div
                key={row}
                className="seat-map-row"
                role="group"
                aria-label={`Row ${row}`}
              >
                <span className="seat-row-label" aria-hidden="true">
                  {row}
                </span>
                {seats
                  .filter((seat) => seat.row === row)
                  .map((seat) => (
                    <Seat
                      key={seat.id}
                      seat={seat}
                      disabled={disabled}
                      onToggle={onToggle}
                    />
                  ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <SeatLegend />
    </section>
  );
}
