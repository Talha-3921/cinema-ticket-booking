import type { BookingDraft, BookingSnapshot, CustomerDetails } from "@/types";
import { paymentMethods } from "@/data/payment-methods";
import { getCinemaById, getMovieById, getShowtimeById } from "./catalog";
import { getShowtimeSeats } from "./seats";
import { validateCustomer } from "./checkout-validation";

export interface BookingState {
  movieId: string | null;
  showtimeId: string | null;
  seatIds: string[];
  customer: CustomerDetails;
  paymentMethodId: string | null;
  bookings: BookingSnapshot[];
  lastConfirmedBookingId: string | null;
  error: string | null;
}
export function createBookingState(): BookingState {
  return {
    movieId: null,
    showtimeId: null,
    seatIds: [],
    customer: { fullName: "", email: "", phone: "" },
    paymentMethodId: null,
    bookings: [],
    lastConfirmedBookingId: null,
    error: null,
  };
}
export function getDraftBooking(state: BookingState): BookingDraft | null {
  const showtime = state.showtimeId
    ? getShowtimeById(state.showtimeId)
    : undefined;
  if (!showtime || showtime.movieId !== state.movieId) return null;
  return {
    movieId: showtime.movieId,
    showtimeId: showtime.id,
    seatIds: [...state.seatIds],
    customer: { ...state.customer },
    paymentMethodId: state.paymentMethodId,
    totalPkr: state.seatIds.length * showtime.pricePkr,
  };
}
export type BookingAction =
  | { type: "select-showtime"; movieId: string; showtimeId: string }
  | { type: "select-seat" | "deselect-seat"; seatId: string }
  | { type: "update-customer"; details: Partial<CustomerDetails> }
  | { type: "select-payment"; paymentMethodId: string | null }
  | { type: "confirm"; bookingId: string; createdAt: string }
  | { type: "cancel"; bookingId: string; now?: number }
  | { type: "clear-draft" };

/** Pure transitions keep batched React updates ordered and are easy to verify. */
export function updateBookingState(
  state: BookingState,
  action: BookingAction,
): BookingState {
  switch (action.type) {
    case "select-showtime": {
      const movie = getMovieById(action.movieId);
      const showtime = getShowtimeById(action.showtimeId);
      if (
        !movie ||
        movie.status !== "now-showing" ||
        !showtime ||
        showtime.movieId !== movie.id
      ) {
        return {
          ...createBookingState(),
          bookings: state.bookings,
          lastConfirmedBookingId: state.lastConfirmedBookingId,
          error: "Choose a valid movie and showtime.",
        };
      }
      return {
        ...state,
        movieId: movie.id,
        showtimeId: showtime.id,
        seatIds: state.showtimeId === showtime.id ? state.seatIds : [],
        error: null,
      };
    }
    case "select-seat": {
      const seat = state.showtimeId
        ? getShowtimeSeats(state.showtimeId, state.bookings).find(
            (item) => item.id === action.seatId,
          )
        : undefined;
      if (!seat || seat.status === "occupied")
        return {
          ...state,
          error: "This seat is unavailable for the selected showtime.",
        };
      return {
        ...state,
        seatIds: state.seatIds.includes(seat.id)
          ? state.seatIds
          : [...state.seatIds, seat.id],
        error: null,
      };
    }
    case "deselect-seat":
      return {
        ...state,
        seatIds: state.seatIds.filter((id) => id !== action.seatId),
        error: null,
      };
    case "update-customer":
      return {
        ...state,
        customer: { ...state.customer, ...action.details },
        error: null,
      };
    case "select-payment":
      return action.paymentMethodId === null ||
        paymentMethods.some((method) => method.id === action.paymentMethodId)
        ? { ...state, paymentMethodId: action.paymentMethodId, error: null }
        : { ...state, error: "Choose a mock payment method." };
    case "confirm": {
      const draft = getDraftBooking(state);
      const movie = state.movieId ? getMovieById(state.movieId) : undefined;
      const showtime = state.showtimeId
        ? getShowtimeById(state.showtimeId)
        : undefined;
      const cinema = showtime ? getCinemaById(showtime.cinemaId) : undefined;
      const paymentMethod = paymentMethods.find(
        (method) => method.id === state.paymentMethodId,
      );
      if (
        !draft ||
        !movie ||
        movie.status !== "now-showing" ||
        !showtime ||
        !cinema ||
        !paymentMethod ||
        !draft.seatIds.length ||
        Object.keys(validateCustomer(state.customer)).length
      ) {
        return {
          ...state,
          error:
            "Select seats and complete the customer and mock payment details.",
        };
      }
      const seats = getShowtimeSeats(showtime.id, state.bookings).filter(
        (seat) => state.seatIds.includes(seat.id),
      );
      if (
        seats.length !== state.seatIds.length ||
        seats.some((seat) => seat.status === "occupied")
      )
        return {
          ...state,
          error: "One or more selected seats are no longer available.",
        };
      if (
        !action.bookingId ||
        state.bookings.some((booking) => booking.id === action.bookingId) ||
        !Number.isFinite(Date.parse(action.createdAt))
      )
        return {
          ...state,
          error: "Could not create a unique booking. Please try again.",
        };
      const booking: BookingSnapshot = structuredClone({
        id: action.bookingId,
        showtimeId: showtime.id,
        seatIds: draft.seatIds,
        customer: state.customer,
        paymentMethodId: paymentMethod.id,
        totalPkr: draft.totalPkr,
        status: "confirmed",
        createdAt: action.createdAt,
        movie,
        cinema,
        showtime,
        seats: seats.map((seat) => ({ ...seat, status: "occupied" })),
        paymentMethod,
      });
      return {
        ...createBookingState(),
        bookings: [...state.bookings, booking],
        lastConfirmedBookingId: booking.id,
      };
    }
    case "cancel": {
      const booking = state.bookings.find(
        (item) => item.id === action.bookingId,
      );
      if (!booking) return { ...state, error: "Booking not found." };
      if (booking.status === "cancelled") return state;
      if (
        action.now !== undefined &&
        new Date(booking.showtime.startsAt).getTime() <= action.now
      )
        return {
          ...state,
          error: "This showtime has already started and cannot be cancelled.",
        };
      return {
        ...state,
        bookings: state.bookings.map((item) =>
          item.id === booking.id ? { ...item, status: "cancelled" } : item,
        ),
        error: null,
      };
    }
    case "clear-draft":
      return {
        ...createBookingState(),
        bookings: state.bookings,
        lastConfirmedBookingId: state.lastConfirmedBookingId,
      };
  }
}
