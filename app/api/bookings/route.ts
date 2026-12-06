import { bookingInput, bookingQuery } from "@/lib/booking-input";
import { createBooking, listOwnedBookings } from "@/lib/db/bookings";
import { apiJson, authenticatedApi, json, parse, query } from "@/lib/db/http";

export const GET = (request: Request) => authenticatedApi(async user =>
  apiJson(await listOwnedBookings(user.id, parse(bookingQuery, query(request)))));

export const POST = (request: Request) => authenticatedApi(async user => {
  const { created, ...data } = await createBooking(user.id, parse(bookingInput, await json(request)));
  return apiJson({ data }, created ? 201 : 200);
});
