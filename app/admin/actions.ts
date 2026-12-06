"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-user";
import { cinemaInput, movieInput, publicId, showtimeInput } from "@/lib/db/contracts";
import { describeError } from "@/lib/db/core";
import { parse } from "@/lib/db/http";
import { saveMovie, deleteMovie } from "@/lib/db/movies";
import { saveCinema, deleteCinema } from "@/lib/db/cinemas";
import { saveShowtime, deleteShowtime } from "@/lib/db/showtimes";
import type { AdminFormState } from "@/components/admin/MutationForm";

function refresh() {
  for (const path of ["/", "/movies", "/admin", "/admin/movies", "/admin/cinemas", "/admin/showtimes"]) revalidatePath(path);
  revalidatePath("/movies/[id]", "page");
  revalidatePath("/booking/[id]", "page");
}
const str = (form: FormData, field: string) => String(form.get(field) ?? "");
const num = (form: FormData, field: string) => str(form, field).trim() ? Number(str(form, field)) : undefined;
function movieFields(form: FormData) {
  const credits = (key: string) => str(form, key).split("\n").map(line => line.trim()).filter(Boolean).map(line => {
    const [name, ...role] = line.split("|");
    return { name, role: role.join("|") };
  });
  return parse(movieInput, {
    title: str(form, "title"), genres: str(form, "genres").split(",").map(value => value.trim()).filter(Boolean),
    language: str(form, "language"), durationMinutes: num(form, "durationMinutes"), year: num(form, "year"),
    ageRating: str(form, "ageRating"), audienceRating: num(form, "audienceRating"), status: str(form, "status"),
    tagline: str(form, "tagline"), synopsis: str(form, "synopsis"), featured: form.has("featured"),
    artwork: str(form, "artwork") || undefined, poster: str(form, "poster") || undefined, backdrop: str(form, "backdrop") || undefined,
    cast: credits("cast"), crew: credits("crew"),
  });
}
async function mutate(path: string, message: string, work: () => Promise<unknown>): Promise<AdminFormState> {
  await requireAdmin(path);
  try { await work(); }
  catch (error) { return { error: describeError(error).message }; }
  refresh();
  redirect(path + "?notice=" + encodeURIComponent(message));
}
export async function createMovieAction(_state: AdminFormState, form: FormData) {
  return mutate("/admin/movies", "Movie created.", () => saveMovie(movieFields(form)));
}
export async function updateMovieAction(_state: AdminFormState, form: FormData) {
  return mutate("/admin/movies", "Movie updated.", () => saveMovie(movieFields(form), parse(publicId, str(form, "id"))));
}
export async function deleteMovieAction(_state: AdminFormState, form: FormData) {
  return mutate("/admin/movies", "Movie deleted.", () => deleteMovie(parse(publicId, str(form, "id"))));
}
export async function saveCinemaAction(_state: AdminFormState, form: FormData) {
  const id = str(form, "id");
  return mutate("/admin/cinemas", id ? "Cinema updated." : "Cinema created.", () => {
    const name = str(form, "auditoriumName").trim();
    const input = parse(cinemaInput, {
      name: str(form, "name"), city: str(form, "city"), location: str(form, "location"), address: str(form, "address"),
      supportedFormats: form.getAll("format"),
      auditorium: name ? { name, rows: num(form, "rows"), seatsPerRow: num(form, "seatsPerRow") } : undefined,
    });
    return saveCinema(input, id ? parse(publicId, id) : undefined);
  });
}
export async function deleteCinemaAction(_state: AdminFormState, form: FormData) {
  return mutate("/admin/cinemas", "Cinema deleted.", () => deleteCinema(parse(publicId, str(form, "id"))));
}
export async function saveShowtimeAction(_state: AdminFormState, form: FormData) {
  const id = str(form, "id");
  return mutate("/admin/showtimes", id ? "Showtime updated." : "Showtime created.", () => saveShowtime(parse(showtimeInput, {
    movieId: str(form, "movieId"), cinemaId: str(form, "cinemaId"), auditoriumId: str(form, "auditoriumId"),
    date: str(form, "date"), time: str(form, "time"), format: str(form, "format"),
    pricePkr: num(form, "pricePkr"), status: str(form, "status"),
  }), id ? parse(publicId, id) : undefined));
}
export async function deleteShowtimeAction(_state: AdminFormState, form: FormData) {
  return mutate("/admin/showtimes", "Showtime deleted.", () => deleteShowtime(parse(publicId, str(form, "id"))));
}
