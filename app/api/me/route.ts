import { apiJson, authenticatedApi } from "@/lib/db/http";

export const GET = () => authenticatedApi(async ({ name, email, role }) =>
  apiJson({ data: { name, email, role } }));
