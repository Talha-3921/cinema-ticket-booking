import { api, adminApi, json, parse } from "@/lib/db/http";
import { cinemaInput } from "@/lib/db/contracts";
import { listCinemas, saveCinema } from "@/lib/db/cinemas";
export const GET = () => api(async () => ({ data: await listCinemas() }));
export const POST = (request: Request) => adminApi(async () => ({ data: await saveCinema(parse(cinemaInput, await json(request))) }), 201);
