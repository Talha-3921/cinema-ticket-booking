import { api, adminApi, json, parse, routeId, found, parsePatch, type IdContext } from "@/lib/db/http";
import { cinemaInput } from "@/lib/db/contracts";
import { findCinema, saveCinema, deleteCinema } from "@/lib/db/cinemas";
export const GET = (_request: Request, context: IdContext) => api(async () => ({ data: found(await findCinema(await routeId(context)), "Cinema") }));
export const PATCH = (request: Request, context: IdContext) => adminApi(async () => {
  const id = await routeId(context);
  const patch = parsePatch(cinemaInput.partial(), await json(request));
  const current = found(await findCinema(id), "Cinema");
  const defaults = { name: current.name, city: current.city, location: current.location, address: current.address, supportedFormats: current.supportedFormats };
  return { data: await saveCinema(parse(cinemaInput, { ...defaults, ...patch }), id) };
});
export const DELETE = (_request: Request, context: IdContext) => adminApi(async () => {
  await deleteCinema(await routeId(context));
  return { data: { deleted: true } };
});
