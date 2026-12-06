import { adminApi } from "@/lib/db/http";
import { adminStats } from "@/lib/db/admin";
export const GET = () => adminApi(async () => ({ data: await adminStats() }));
