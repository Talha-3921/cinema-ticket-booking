import { api, routeId, type IdContext } from "@/lib/db/http";
import { listAuditoriums } from "@/lib/db/auditoriums";
export const GET = (_request: Request, context: IdContext) => api(async () => ({ data: await listAuditoriums(await routeId(context)) }));
