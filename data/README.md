# Phase 2.1 mock catalog

This is a fixed university-assignment dataset, not a factual film database or live
cinema feed. All audience scores, schedules and ticket prices are demonstration
values. The three original Home movies preserve the supplied Figma years, genres,
durations, artwork and age ratings even where they differ from real releases.

- movies.ts exports the full 15-record movies collection, the unchanged three-record
  homeMovies selection, and the full featuredMovie record with its existing stable ID.
- Four titles come from the supplied design; the other eleven are original fictional
  films. Credits for the supplied titles are empty because none were supplied.
  Credits on fictional titles are explicitly fictional demo credits.
- Every record has landscape artwork (artwork), portrait artwork (poster), a backdrop,
  language, numeric audienceRating on a 0–10 scale, status, synopsis, tagline,
  cast/crew arrays and showtimeIds. The existing Movie interface is the only movie type.
- cinemas.ts provides three fictional venues, one each in Islamabad, Lahore and Karachi.
  Names and addresses do not represent operating businesses. supportedFormats uses
  the existing Showtime format union (2D/3D).
- showtimes.ts provides 30 sessions for ten now-showing films. Five coming-soon
  films have no sessions. There is no advance-booking feature.

## Schedule and relationships

Demo dates are **5–8 December 2026**, using local 24-hour time in **Asia/Karachi**
and explicit +05:00 ISO timestamps. This fixed window is intentionally reproducible;
it does not roll forward with the computer clock. Future phases should show the
fixture dates explicitly or deliberately replace the fixtures. Do not describe the
schedule as current live availability after its demo window.

Store cinemaId/movieId on showtimes instead of duplicating venue names. Resolve
names through the helpers. Movie showtimeIds must exactly match the schedule;
update both when editing fixtures. All three venues have a single named auditorium
in this demo; sessions leave at least 20 minutes after the preceding film ends.
Ticket prices are positive integer PKR amounts.

## Data helpers (lib/catalog.ts)

- getMovieById(id), getMovieBySlug(slug), getCinemaById(id), getShowtimeById(id):
  return the record or undefined; no invented fallback record.
- getRelatedMovies(movieId, limit = 3): excludes the source, prefers the same genre,
  then fills from catalog order. Unknown IDs and invalid/nonpositive limits return [].
- getCinemas(city?): retrieves a fresh array, optionally matching an exact city name.
- getCinemasForMovie(movieId): unique venues with sessions for that movie.
- getShowtimes({ movieId?, date?, cinemaId? }): combines all provided filters,
  returning a fresh chronologically sorted array. Dates use YYYY-MM-DD.
  Unknown IDs or unmatched/invalid date strings return no matches. No Date.now()
  filtering or network access is performed.

## Artwork provenance

Existing local supplied artwork is reused for all appropriate landscape/backdrop
slots and Dune's portrait. The remaining 36 slots have original local SVG placeholders
under public/assets/movies/placeholders. Each movie's composition varies in geometry
and orbital/skyline arrangement; aspect variants are drawn for their intended slot.
They use the established black, white and red palette and are marked as demo art.
No external images or image APIs were used. Permissions for these original SVGs are
recorded in that directory's README; supplied third-party assets have separate provenance
in data/asset-manifest.json and are not relicensed by the placeholder permission.

## Validation

Run npx tsc --noEmit for types. Run npx --yes --package=tsx tsx scripts/check-catalog.tsx
for dataset integrity: unique IDs/slugs/titles, complete local decodable artwork,
movie/showtime/venue references, supported formats, timestamp consistency, absence
of auditorium overlaps, coming-soon restrictions, helper edge cases and server-rendered
Home card compatibility. No pages, styling, fonts, APIs, dependencies or backend
services are added by Phase 2.1.
