import "server-only";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth-user";
import { CatalogError, describeError, missing } from "./core";
import { publicId } from "./contracts";

export function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new CatalogError(400, issue ? [issue.path.join("."), issue.message].filter(Boolean).join(": ") : "Invalid input.");
  }
  return result.data;
}
export async function json(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new CatalogError(400, "Use application/json for the request body.");
  }
  try { return await request.json(); }
  catch { throw new CatalogError(400, "Request body must be valid JSON."); }
}
export function query(request: Request) {
  const fields = new URL(request.url).searchParams;
  for (const key of fields.keys()) if (fields.getAll(key).length !== 1) throw new CatalogError(400, "Query fields cannot be repeated.");
  return Object.fromEntries(fields);
}
export function api(work: () => Promise<unknown>, status = 200) {
  return respond(work, status, false);
}
export function adminApi(work: () => Promise<unknown>, status = 200) {
  return respond(work, status, true);
}
async function respond(work: () => Promise<unknown>, status: number, admin: boolean) {
  try {
    if (admin) {
      const result = await authorizeApi(true);
      if (result.error) return result.error;
    }
    return Response.json(await work(), { status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const safe = describeError(error);
    return Response.json({ error: safe.message }, { status: safe.status });
  }
}
export type IdContext = { params: Promise<{ id: string }> };
export async function routeId(context: IdContext) { return parse(publicId, (await context.params).id); }
export function found<T>(value: T | null, label: string): T {
  if (!value) missing(label + " not found.");
  return value;
}
export function parsePatch<T extends object>(schema: z.ZodType<T>, input: unknown): T {
  const values = parse(schema, input);
  const keys = Object.keys(input as object) as (keyof T)[];
  if (!keys.length) throw new CatalogError(400, "Provide at least one field to update.");
  // Zod applies defaults even within partial schemas. Persist only submitted fields.
  return Object.fromEntries(keys.map(key => [key, values[key]])) as T;
}
