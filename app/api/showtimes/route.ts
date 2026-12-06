import { api, adminApi, json, parse, query } from "@/lib/db/http";
import { showtimeInput, showtimeQuery } from "@/lib/db/contracts";
import { listShowtimes, saveShowtime } from "@/lib/db/showtimes";
export const GET = (request: Request) => api(() => listShowtimes(parse(showtimeQuery, query(request))));
export const POST = (request: Request) => adminApi(async () => ({ data: await saveShowtime(parse(showtimeInput, await json(request))) }), 201);
