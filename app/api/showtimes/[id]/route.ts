import { api, adminApi, json, parse, routeId, found, parsePatch, type IdContext } from "@/lib/db/http";
import { showtimeInput } from "@/lib/db/contracts";
import { findShowtime, saveShowtime, deleteShowtime } from "@/lib/db/showtimes";
export const GET = (_request: Request, context: IdContext) => api(async () => ({ data: found(await findShowtime(await routeId(context)), "Showtime") }));
export const PATCH = (request: Request, context: IdContext) => adminApi(async () => {
  const id = await routeId(context);
  const patch = parsePatch(showtimeInput.partial(), await json(request));
  const current = found(await findShowtime(id, true), "Showtime");
  const defaults = { movieId: current.movieId, cinemaId: current.cinemaId, auditoriumId: current.auditoriumId, date: current.date, time: current.time, format: current.format, pricePkr: current.pricePkr, status: current.status };
  return { data: await saveShowtime(parse(showtimeInput, { ...defaults, ...patch }), id) };
});
export const DELETE = (_request: Request, context: IdContext) => adminApi(async () => {
  await deleteShowtime(await routeId(context));
  return { data: { deleted: true } };
});
