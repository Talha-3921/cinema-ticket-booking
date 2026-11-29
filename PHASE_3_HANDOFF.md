# Phase 3 development handoff

Phase 2 implements Home, Explore (/movies), About, dynamic movie details, shared 404
and loading states. Booking pages are intentionally absent. Preserve the completed
layouts and DESIGN_SYSTEM.md; use apply_patch for source changes and do not run Git
commands under the current assignment instructions.

## Entry contract

Seat selection must use **/booking/[id]?showtimeId=SELECTED_SHOWTIME_ID**.
The path id is the **movie ID**, not the showtime ID or slug. Example:

    /booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400

In Next.js 16 await both params and searchParams. Treat query input as untrusted:
handle missing/repeated values, resolve movie and showtime, and require
showtime.movieId === movie.id. Resolve cinema from showtime.cinemaId. Check the
movie is now-showing and use the validated fixture's date, auditorium, format and
price; never infer them from labels or accept a price from the URL. Unknown movie
IDs currently use notFound(). Phase 3 must choose a clear recovery state for a
missing/invalid showtime query. No booking destination or validation page exists yet.

MovieDetailTabs only renders a booking link when all current selection fields match
a real showtime for that movie. Invalid dates/formats and coming-soon titles disable
booking. This UI check does not replace validation at the future destination.

## Existing interfaces and fixtures

types/index.ts is the single definition source; extend it when necessary.

| Interface       | Existing fields / rules                                                                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Movie           | id, slug, title, year, genre, durationMinutes, ageRating, language, audienceRating (0–10), status, artwork/artworkAlt, poster, backdrop, synopsis, tagline, cast, crew, showtimeIds; optional titleOffsetY |
| Cinema          | id, name, city, location, address, supportedFormats                                                                                                                                                        |
| Showtime        | id, movieId, cinemaId, startsAt, timeZone, date, time, auditorium, format (2D/3D), pricePkr                                                                                                                |
| Seat            | id, cinemaId, row, number, status (available/occupied/selected)                                                                                                                                            |
| CustomerDetails | fullName, email, phone                                                                                                                                                                                     |
| PaymentMethod   | id, kind (card/wallet/cash), label                                                                                                                                                                         |
| Booking         | id, showtimeId, seatIds, customer, paymentMethodId, totalPkr, status (pending/confirmed/cancelled), createdAt                                                                                              |

There are 15 movies, three fictional cinemas, 30 sessions and five coming-soon
titles without sessions. The fixed demo schedule is **5–8 December 2026**, in
Asia/Karachi (+05:00). Dates use YYYY-MM-DD and times use 24-hour HH:mm. This is not
live availability; do not silently roll dates or claim real reservations/payments.
Prices are integer PKR. Existing Home IDs and visible Figma metadata must remain stable.

Phase 3.1 now scopes Seat by showtimeId and auditorium. BookingProvider is mounted
in the root layout and deterministic seat fixtures are provided by lib/seats.ts.
See context/BOOKING_ARCHITECTURE.md for the typed actions, confirmation snapshots,
cancellation behavior and future-page integration flow. components/booking/ and
components/tickets/ remain reserved; no booking pages have been implemented.
Do not create a backend, database, API or real authentication for this frontend task.

## Reuse

- lib/catalog.ts: getMovieById, getMovieBySlug, getShowtimeById, getCinemaById,
  getCinemas, getCinemasForMovie, getRelatedMovies and getShowtimes. Showtime filters
  combine optional movieId, date and cinemaId. Missing records return undefined;
  unmatched filters return an empty array. getShowtimes returns a sorted fresh array.
- lib/format.ts: formatDuration.
- Layout: PageBackground, Container, shared Navbar and Footer. Root layout stays a
  Server Component. Keep booking content below the existing navigation without
  duplicating it. Background positioning conventions are in DESIGN_SYSTEM.md.
- UI: Button (href uses next/link), IconButton, SectionHeading, Skeleton.
- Movies: MovieCard, MovieGrid, MovieCarousel, MovieMetadata and loading skeletons.
  Do not duplicate card markup. MovieCarousel takes serializable movieHrefBase for
  Server callers; use stable movie.id keys.
- Selection: CinemaSelector and DateSelector are controlled components;
  ShowtimeSelector accepts the typed selection object (cinemaId/date/format/showtimeId).
  They operate inside MovieDetailTabs's client boundary. Add client boundaries only
  where state, handlers or browser APIs are needed.

## Visual constraints and limitations

Use the original supplied individual assets and existing Tailwind tokens. Never
render full-page screenshots as backgrounds. Large assets are losslessly optimized;
missing movie art uses original labelled SVG placeholders. Suisse Int'l was not
supplied; Arial is the documented fallback. Alatsi and Poppins are self-hosted through
next/font, including Poppins 600 for detail duration. Do not change typography or
spacing to conceal missing fonts. Trailers, reviews, bookmarks, sign-in and locations
are labelled mocks; client state is not persisted across reloads.

## Verification commands

Phase 2.4 results: type checking, full ESLint and production build passed. Catalog
integrity and browser integration passed: 63 actual card clicks, the featured CTA,
30 showtime-to-booking URL selections, invalid movie IDs, unavailable selections,
combined search/filters and 12 page/viewport captures. No application or layout
changes were needed; this phase adds the integration runner and this handoff only.

    npx tsc --noEmit
    npx eslint .
    npm run build
    npx --yes --package=tsx tsx scripts/check-catalog.tsx

For browser integration, start the built app on port 3017 and run:

    node scripts/check-discovery-integration.mjs <absolute-path-to-playwright/index.mjs>

TEST_BASE_URL can override http://localhost:3017. The runner uses installed Edge in
headless mode and Node's TypeScript support (tested with Node 26). Its transient
module-type warning does not affect results; no package type change is needed.
Playwright/tsx were used from the npm cache without adding project dependencies.

The integration runner clicks the Home CTA and all 63 current card instances,
validates all 30 booking selections, tests invalid IDs and coming-soon restrictions,
exercises combined filters/empty-state recovery, and captures Home/Explore/Details/
About at 375/768/1280px. Screenshots are written outside public into the Codex
visualizations directory. Existing phase-specific scripts provide additional
desktop geometry, tab, trailer and loading checks.

## Intentionally unfinished

The remaining Phase 3 work is the booking destination, seat-map UI, customer-details
UI, checkout, confirmation and ticket-history pages. Shared state exists in memory;
mock persistence has not been added.
My Tickets is still an unfinished navigation destination. No new route is authorized
by this handoff itself. The current booking URL correctly reaches the shared 404
until the destination is implemented.
