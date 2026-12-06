import { cancelInput } from "@/lib/booking-input";
import { cancelBooking, ownBooking } from "@/lib/db/bookings";
import { apiJson, authenticatedApi, found, json, parse, routeId, type IdContext } from "@/lib/db/http";

export const GET = (_request: Request, context: IdContext) => authenticatedApi(async user =>
  apiJson({ data: found(await ownBooking(user.id, await routeId(context)), "Booking") }));

export const PATCH = (request: Request, context: IdContext) => authenticatedApi(async user => {
  parse(cancelInput, await json(request));
  return apiJson({ data: await cancelBooking(user, await routeId(context)) });
});

export const DELETE = (_request: Request, context: IdContext) => authenticatedApi(async user =>
  apiJson({ data: await cancelBooking(user, await routeId(context)) }));
