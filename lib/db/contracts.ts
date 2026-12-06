import { z } from "zod";

export const publicId = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/, "Invalid identifier.");
export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid auditorium identifier.");
const label = z.string().trim().min(1).max(100);
const format = z.enum(["2D", "3D"]);
export const movieStatus = z.enum(["now-showing", "coming-soon"]);
const artwork = z.string().regex(/^\/assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:png|jpe?g|webp|avif|svg)$/i, "Use an existing local /assets/ image.");
const credit = z.strictObject({ name: label, role: label });
export const movieInput = z.strictObject({
  title: label, genres: z.array(label).min(1).max(8), language: label, durationMinutes: z.number().int().min(1).max(600),
  year: z.number().int().min(1888).max(2100), status: movieStatus, audienceRating: z.number().min(0).max(10),
  ageRating: label, synopsis: z.string().trim().min(1).max(3000), tagline: z.string().trim().max(180),
  featured: z.boolean().default(false), artwork: artwork.optional(), poster: artwork.optional(), backdrop: artwork.optional(),
  cast: z.array(credit).max(24).default([]), crew: z.array(credit).max(24).default([]),
});
const auditoriumInput = z.strictObject({
  name: label, rows: z.number().int().min(1).max(10), seatsPerRow: z.number().int().min(1).max(16),
});
export const cinemaInput = z.strictObject({
  name: label, city: label, location: label, address: z.string().trim().min(1).max(250),
  supportedFormats: z.array(format).min(1).max(2), auditorium: auditoriumInput.optional(),
});
export const showtimeInput = z.strictObject({
  movieId: publicId, cinemaId: publicId, auditoriumId: objectId,
  date: z.iso.date(), time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  format, pricePkr: z.number().int().min(1).max(1000000), status: z.enum(["SCHEDULED", "CANCELLED"]).default("SCHEDULED"),
});
const page = { page: z.coerce.number().int().min(1).max(10000).default(1), limit: z.coerce.number().int().min(1).max(100).default(24) };
export const movieQuery = z.strictObject({ ...page, q: z.string().trim().max(120).optional(), genre: label.optional(), language: label.optional(), status: movieStatus.optional() });
export const showtimeQuery = z.strictObject({ ...page, movieId: publicId.optional(), cinemaId: publicId.optional(), date: z.iso.date().optional() });
export type MovieInput = z.infer<typeof movieInput>;
export type CinemaInput = z.infer<typeof cinemaInput>;
export type ShowtimeInput = z.infer<typeof showtimeInput>;
export type MovieQuery = z.infer<typeof movieQuery>;
export type ShowtimeQuery = z.infer<typeof showtimeQuery>;
