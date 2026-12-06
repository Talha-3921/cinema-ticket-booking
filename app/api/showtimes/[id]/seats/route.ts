import { apiJson, authenticatedApi, found, routeId, type IdContext } from "@/lib/db/http";
import { findShowtime, previewSeats } from "@/lib/db/showtimes";

export const GET = (_request: Request, context: IdContext) => authenticatedApi(async () => {
  const id = await routeId(context);
  const session = found(await findShowtime(id), "Available showtime");
  return apiJson({ data: { showtimeId: id, pricePkr: session.pricePkr, seats: await previewSeats(id) } });
});
