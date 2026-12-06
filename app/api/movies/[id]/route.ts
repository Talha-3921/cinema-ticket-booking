import { api, adminApi, json, parse, routeId, found, parsePatch, type IdContext } from "@/lib/db/http";
import { movieInput } from "@/lib/db/contracts";
import { findMovie, saveMovie, deleteMovie } from "@/lib/db/movies";
export const GET = (_request: Request, context: IdContext) => api(async () => ({ data: found(await findMovie(await routeId(context)), "Movie") }));
export const PATCH = (request: Request, context: IdContext) => adminApi(async () => {
  const id = await routeId(context);
  const patch = parsePatch(movieInput.partial(), await json(request));
  const current = found(await findMovie(id), "Movie");
  const defaults = { title: current.title, genres: current.genres, language: current.language, durationMinutes: current.durationMinutes, year: current.year, status: current.status, audienceRating: current.audienceRating, ageRating: current.ageRating, synopsis: current.synopsis, tagline: current.tagline, featured: current.featured, artwork: current.artwork, poster: current.poster, backdrop: current.backdrop, cast: current.cast, crew: current.crew };
  return { data: await saveMovie(parse(movieInput, { ...defaults, ...patch }), id) };
});
export const DELETE = (_request: Request, context: IdContext) => adminApi(async () => {
  await deleteMovie(await routeId(context));
  return { data: { deleted: true } };
});
