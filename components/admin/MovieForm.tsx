import type { Movie } from "@/types";
import { createMovieAction, updateMovieAction } from "@/app/admin/actions";
import { MutationForm } from "./MutationForm";

export function MovieForm({ movie }: { movie?: Movie & { genres: string[]; featured: boolean } }) {
  return <MutationForm action={movie ? updateMovieAction : createMovieAction} label={movie ? "Save movie" : "Create movie"}>
    {movie && <input type="hidden" name="id" value={movie.id} />}
    <div className="admin-fields">
      <label>Title<input name="title" required maxLength={100} defaultValue={movie?.title} /></label>
      <label>Genres, comma separated<input name="genres" required defaultValue={movie?.genres.join(", ")} /></label>
      <label>Language<input name="language" required defaultValue={movie?.language} /></label>
      <label>Duration (minutes)<input name="durationMinutes" type="number" min={1} max={600} required defaultValue={movie?.durationMinutes} /></label>
      <label>Release year<input name="year" type="number" min={1888} max={2100} required defaultValue={movie?.year} /></label>
      <label>Age rating<input name="ageRating" required defaultValue={movie?.ageRating} /></label>
      <label>Audience rating<input name="audienceRating" type="number" min={0} max={10} step="any" required defaultValue={movie?.audienceRating} /></label>
      <label>Release status<select name="status" defaultValue={movie?.status}><option value="now-showing">Now Showing</option><option value="coming-soon">Coming Soon</option></select></label>
      <label className="admin-wide">Tagline<input name="tagline" maxLength={180} defaultValue={movie?.tagline} /></label>
      <label className="admin-wide">Synopsis<textarea name="synopsis" required maxLength={3000} rows={4} defaultValue={movie?.synopsis} /></label>
      <label>Landscape artwork<input name="artwork" placeholder="/assets/…" defaultValue={movie?.artwork} /></label>
      <label>Portrait poster<input name="poster" placeholder="/assets/…" defaultValue={movie?.poster} /></label>
      <label>Backdrop<input name="backdrop" placeholder="/assets/…" defaultValue={movie?.backdrop} /></label>
      <label className="admin-checkbox"><input type="checkbox" name="featured" defaultChecked={movie?.featured} /> Featured on Home</label>
      <p className="admin-wide">Artwork may use existing local assets. Blank paths use the default cinematic image.</p>
      <label>Cast, one Name | Role per line<textarea rows={3} name="cast" defaultValue={movie?.cast.map(credit => credit.name + " | " + credit.role).join("\n")} /></label>
      <label>Crew, one Name | Role per line<textarea rows={3} name="crew" defaultValue={movie?.crew.map(credit => credit.name + " | " + credit.role).join("\n")} /></label>
    </div>
  </MutationForm>;
}
