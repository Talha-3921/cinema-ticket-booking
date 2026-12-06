import { adminBookingQuery } from "@/lib/booking-input";
import { adminBookings } from "@/lib/db/bookings";
import { apiJson, authenticatedApi, parse, query } from "@/lib/db/http";

export const GET = (request: Request) => authenticatedApi(async () =>
  apiJson(await adminBookings(parse(adminBookingQuery, query(request)))), true);
