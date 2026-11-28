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
  poster?: string;
  synopsis?: string;
  /** Figma positions Arcane's title 4px above the other titles. */
  titleOffsetY?: number;
}
export interface Cinema {
  id: string;
  name: string;
  city: string;
  address: string;
}
export interface Showtime {
  id: string;
  movieId: Movie["id"];
  cinemaId: Cinema["id"];
  startsAt: string;
  timeZone: string;
  format: "2D" | "3D";
  pricePkr: number;
}
export interface Seat {
  id: string;
  cinemaId: Cinema["id"];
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
export interface Booking {
  id: string;
  showtimeId: Showtime["id"];
  seatIds: Seat["id"][];
  customer: CustomerDetails;
  paymentMethodId: PaymentMethod["id"];
  totalPkr: number;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}
