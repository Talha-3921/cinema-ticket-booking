"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  BookingDraft,
  BookingSnapshot,
  CustomerDetails,
  PaymentMethod,
  Seat,
} from "@/types";
import { paymentMethods } from "@/data/payment-methods";
import { getShowtimeSeats } from "@/lib/seats";
import {
  createBookingState,
  getDraftBooking,
  updateBookingState,
  type BookingAction,
} from "@/lib/booking-state";
import {
  bookingSessionKey,
  decodeBookingSession,
  encodeBookingSession,
} from "@/lib/booking-session";

export interface BookingContextValue {
  isHydrated: boolean;
  selectedMovieId: string | null;
  selectedShowtimeId: string | null;
  seats: readonly Seat[];
  selectedSeats: readonly Seat[];
  customerDetails: CustomerDetails;
  selectedPaymentMethod: PaymentMethod | null;
  draftBooking: BookingDraft | null;
  totalPkr: number;
  confirmedBookings: readonly BookingSnapshot[];
  cancelledBookings: readonly BookingSnapshot[];
  lastConfirmedBookingId: string | null;
  error: string | null;
  selectShowtime: (movieId: string, showtimeId: string) => void;
  selectSeat: (seatId: string) => void;
  deselectSeat: (seatId: string) => void;
  updateCustomerDetails: (details: Partial<CustomerDetails>) => void;
  selectPaymentMethod: (paymentMethodId: string | null) => void;
  confirmBooking: () => void;
  cancelBooking: (bookingId: string) => void;
  clearDraftBooking: () => void;
}
const BookingContext = createContext<BookingContextValue | undefined>(
  undefined,
);
export interface BookingProviderProps {
  children: ReactNode;
  persistMockTickets?: boolean;
}
export function BookingProvider({ children, persistMockTickets = true }: BookingProviderProps) {
  const [state, setState] = useState(createBookingState);
  const [isHydrated, setHydrated] = useState(false);
  useEffect(() => {
    let cancelled = false;
    // Match the server's empty initial state, then restore only validated mock tickets.
    queueMicrotask(() => {
      if (cancelled) return;
      if (!persistMockTickets) {
        setHydrated(true);
        return;
      }
      let restored: BookingSnapshot[] = [];
      try {
        restored = decodeBookingSession(
          sessionStorage.getItem(bookingSessionKey),
        );
      } catch {
        /* Storage can be disabled; in-memory booking still works. */
      }
      setState((current) => ({
        ...current,
        bookings: [
          ...restored.filter(
            (ticket) =>
              !current.bookings.some((existing) => existing.id === ticket.id),
          ),
          ...current.bookings,
        ],
        lastConfirmedBookingId:
          current.lastConfirmedBookingId ??
          restored.filter((ticket) => ticket.status === "confirmed").at(-1)
            ?.id ??
          null,
      }));
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [persistMockTickets]);
  useEffect(() => {
    if (!isHydrated || !persistMockTickets) return;
    try {
      sessionStorage.setItem(
        bookingSessionKey,
        encodeBookingSession(state.bookings),
      );
    } catch {
      /* No persistence is required for normal client navigation. */
    }
  }, [isHydrated, persistMockTickets, state.bookings]);
  function dispatch(action: BookingAction) {
    setState((current) => updateBookingState(current, action));
  }
  const draftBooking = getDraftBooking(state);
  const seats = state.showtimeId
    ? getShowtimeSeats(state.showtimeId, state.bookings).map((seat) => ({
        ...seat,
        status:
          seat.status === "available" && state.seatIds.includes(seat.id)
            ? ("selected" as const)
            : seat.status,
      }))
    : [];
  const value: BookingContextValue = {
    isHydrated,
    selectedMovieId: state.movieId,
    selectedShowtimeId: state.showtimeId,
    seats,
    selectedSeats: seats.filter((seat) => seat.status === "selected"),
    customerDetails: state.customer,
    selectedPaymentMethod:
      paymentMethods.find((method) => method.id === state.paymentMethodId) ??
      null,
    draftBooking,
    totalPkr: draftBooking?.totalPkr ?? 0,
    confirmedBookings: state.bookings.filter(
      (booking) => booking.status === "confirmed",
    ),
    cancelledBookings: state.bookings.filter(
      (booking) => booking.status === "cancelled",
    ),
    lastConfirmedBookingId: state.lastConfirmedBookingId,
    error: state.error,
    selectShowtime: (movieId, showtimeId) =>
      dispatch({ type: "select-showtime", movieId, showtimeId }),
    selectSeat: (seatId) => dispatch({ type: "select-seat", seatId }),
    deselectSeat: (seatId) => dispatch({ type: "deselect-seat", seatId }),
    updateCustomerDetails: (details) =>
      dispatch({ type: "update-customer", details }),
    selectPaymentMethod: (paymentMethodId) =>
      dispatch({ type: "select-payment", paymentMethodId }),
    confirmBooking: () =>
      dispatch({
        type: "confirm",
        bookingId: `booking-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString(),
      }),
    cancelBooking: (bookingId) =>
      dispatch({ type: "cancel", bookingId, now: Date.now() }),
    clearDraftBooking: () => dispatch({ type: "clear-draft" }),
  };
  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}
export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context)
    throw new Error("useBooking must be used inside BookingProvider.");
  return context;
}
