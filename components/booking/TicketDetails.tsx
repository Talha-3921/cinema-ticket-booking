import Image from "next/image";
import type { Booking } from "@/types";
import { resolveTicket } from "@/lib/ticket";

export interface TicketDetailsProps {
  booking: Booking;
}
export function TicketDetails({ booking }: TicketDetailsProps) {
  const ticket = resolveTicket(booking);
  if (!ticket) return null;
  const date = new Date(ticket.showtime.startsAt);
  const rows = [
    { label: "Movie", value: ticket.movie.title, icon: "movie", size: 22 },
    { label: "Cinema", value: ticket.cinema.name, icon: "cinema", size: 24 },
    {
      label: "Date",
      value: new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: ticket.showtime.timeZone,
      }).format(date),
      icon: "date",
      size: 24,
    },
    {
      label: "Showtime",
      value: new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: ticket.showtime.timeZone,
      }).format(date),
      icon: "time",
      size: 24,
    },
    {
      label: "Seats",
      value: ticket.seatLabels.join(", "),
      icon: "seats",
      size: 24,
    },
    {
      label: "Total Price",
      value: `${booking.totalPkr.toLocaleString("en-PK")} PKR`,
      icon: "total",
      size: 24,
    },
  ];
  return (
    <dl className="ticket-details">
      {rows.map((row) => (
        <div
          key={row.label}
          className={row.icon === "total" ? "ticket-total-row" : ""}
        >
          <dt>
            <span className="ticket-detail-icon">
              <Image
                src={`/assets/icons/ticket-${row.icon}.svg`}
                alt=""
                width={row.size}
                height={row.size}
              />
            </span>
            {row.label}
          </dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
