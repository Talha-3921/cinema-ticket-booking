/** Stable IDs are stored independently of display labels and array positions. */
export interface Movie {
  id: string;
  slug: string;
  title: string;
  year: number;
  genre: string;
  durationMinutes: number;
  ageRating: string;
  artwork: string;
  artworkAlt: string;
  poster: string;
  backdrop: string;
  synopsis: string;
  tagline: string;
  language: string;
  /** Fictional demo audience score, from 0 to 10. */
  audienceRating: number;
  status: "now-showing" | "coming-soon";
  cast: { name: string; role: string }[];
  crew: { name: string; role: string }[];
  showtimeIds: string[];
  /** Figma positions Arcane's title 4px above the other titles. */
  titleOffsetY?: number;
}
export interface Cinema {
  id: string;
  name: string;
  city: string;
  address: string;
  location: string;
  supportedFormats: Showtime["format"][];
}
export interface Showtime {
  id: string;
  movieId: Movie["id"];
  cinemaId: Cinema["id"];
  startsAt: string;
  timeZone: string;
  format: "2D" | "3D";
  pricePkr: number;
  /** Local date (YYYY-MM-DD) and 24-hour time (HH:mm) in timeZone. */
  date: string;
  time: string;
  auditorium: string;
}
export interface Seat {
  id: string;
  cinemaId: Cinema["id"];
  showtimeId: Showtime["id"];
  auditorium: string;
  row: string;
  number: number;
  status: "available" | "occupied" | "selected";
}
export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
}
export interface PaymentMethod {
  id: string;
  kind: "card" | "wallet" | "cash";
  label: string;
}

export interface TicketSnapshot {
  movie: Pick<Movie, "id" | "title" | "poster">;
  cinema: Pick<Cinema, "name">;
  showtime: Pick<Showtime, "id" | "startsAt" | "timeZone" | "format" | "auditorium">;
}

export interface TicketBooking extends TicketSnapshot {
  id: string;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
  cancelledAt: string | null;
  canCancel: boolean;
  seatLabels: string[];
  totalPkr: number;
}
