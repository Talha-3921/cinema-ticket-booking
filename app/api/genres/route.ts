import { api } from "@/lib/db/http";
import { listGenres } from "@/lib/db/genres";
export const GET = () => api(async () => ({ data: await listGenres() }));
