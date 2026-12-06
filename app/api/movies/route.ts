import { api, adminApi, json, parse, query } from "@/lib/db/http";
import { movieInput, movieQuery } from "@/lib/db/contracts";
import { listMovies, saveMovie } from "@/lib/db/movies";
export const GET = (request: Request) => api(() => listMovies(parse(movieQuery, query(request))));
export const POST = (request: Request) => adminApi(async () => ({ data: await saveMovie(parse(movieInput, await json(request))) }), 201);
