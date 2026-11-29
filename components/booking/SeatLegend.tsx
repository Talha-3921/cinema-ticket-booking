export function SeatLegend() {
  return (
    <ul className="seat-legend" aria-label="Seat colours">
      {(["selected", "occupied", "available"] as const).map((state) => (
        <li key={state}>
          <span
            aria-hidden="true"
            className={`booking-seat booking-seat-${state}`}
          />
          <span>{state[0].toUpperCase() + state.slice(1)}</span>
        </li>
      ))}
    </ul>
  );
}
