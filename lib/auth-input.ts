import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."));
const password = z.string().min(1, "Enter your password.").refine(
  value => new TextEncoder().encode(value).length <= 72,
  "Password must be at most 72 bytes.",
);
export const loginSchema = z.object({ email, password });
export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  password: password.refine(value => value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9\s]/.test(value), "Use 8 or more characters with uppercase, lowercase, a number and a symbol."),
  confirmation: z.string().min(1, "Confirm your password."),
}).refine(value => value.password === value.confirmation, { path: ["confirmation"], message: "Passwords must match." });

export function safeCallback(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || /[\\\u0000-\u0020\u007f]/.test(value)) return "/dashboard";
  try {
    const url = new URL(value, "https://newxlist.invalid");
    const decodedPath = decodeURIComponent(url.pathname);
    if (url.origin !== "https://newxlist.invalid" || decodedPath.startsWith("//") || decodedPath.includes("\\") || /^\/(?:login|register|api)(?:\/|$)/i.test(decodedPath)) return "/dashboard";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/dashboard";
  }
}
