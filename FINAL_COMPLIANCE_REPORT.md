# Phase 3.6 — Final integration and assignment compliance

**CS4032 Web Programming · Assignment 3 · Topic 37: Cinema Ticket Booking**  
Verified locally on **29 November 2026, Asia/Karachi**, in `cinema-ticket-booking` using Node.js 26.13.1 and headless Microsoft Edge. No official grading sheet or point weights were supplied; the matrix below maps the requested assignment criteria without inventing a grade.

## Required checks

### npx tsc --noEmit

**PASS — exit 0.** No TypeScript diagnostics.

### npx eslint .

**PASS — exit 0.** No ESLint errors or warnings.

### npm run build

**PASS — exit 0.** The final optimized Next.js 16.4.6 production build compiled successfully, completed TypeScript, generated 42/42 static pages and listed all eight regular routes plus shared not-found and the legacy redirect. No build warnings were reported.

### npm run verify

**PASS — exit 0; 17/17 groups passed.** The runner executed seven source/unit groups and ten browser groups against its own production server on port 3022. Final logs contain no test failures, browser runtime errors or reported warnings. It saved exit codes, logs and execution time to `artifacts/phase-3.6/verification-results.json` and stopped its server when complete.

## Compliance matrix

| Criterion | Status | Executed evidence / practical limit |
| --- | --- | --- |
| Eight regular routes | Verified | Home, Explore, dynamic Details, dynamic Seat Selection, Checkout, Confirmation, My Tickets and About were exercised in Edge. The legacy `/my-tickets` alias redirects to `/tickets`. |
| App Router / dynamic parameters | Verified | Source audit checks awaited promise parameters, movie lookup and explicit `notFound()` in both dynamic route pages. Unknown movie routes render the shared 404; invalid/missing/mismatched/duplicate showtime query values render recovery actions. |
| Metadata | Verified | All eight regular route modules remain Server Components and supply title/description metadata or `generateMetadata`. Root defaults cover special pages; missing pages supply noindex behavior. |
| Shared layout and special pages | Verified | Server root layout wraps content in BookingProvider, Navbar and Footer. Active navigation, demo account/location controls, theme control, About and 404 recovery links were tested. Root and movies loading components were server-rendered and checked for status semantics, three skeleton cards and reduced-motion handling. No artificial application delays were added. |
| Typed mock data | Verified | 15 unique movie IDs, 3 fictional cinemas, 30 correctly associated showtimes and 42 valid local artwork paths. Ten now-showing movies and five coming-soon movies; coming-soon records have no active booking times. Catalog helpers, formats and stable Home IDs pass checks. |
| Reusable typed components | Verified | 37 component props interfaces (41 including route/provider interfaces), exceeding the required eight. Existing entity definitions are reused. Examples of reuse with different props appear below. |
| Lists and images | Verified with source/runtime checks | Source audit finds 30 explicit stable key expressions and 23 modules importing next/image, with no raw JSX img tags or index keys. Movie grids, carousels, seat rows and ticket history use entity identifiers. Runtime image decoding and local artwork existence checks pass. |
| Server / Client separation | Verified | All regular route pages and root layout remain Server Components. Interactive exploration, showtime controls, seats, forms, context, clipboard, QR, print and history behavior are scoped to Client Components. At least eight audited clients explicitly combine useState with event handlers. |
| Search and filters | Verified in browser | Title/genre search, status, genre and language filters compose without unexpectedly resetting each other. Empty results and Clear Filters restore results. Tested at 375, 768 and 1280 pixels. |
| Dynamic navigation | Verified in browser | Home Book Tickets opens the featured movie. All 18 Home/Explore card links and 45 related links across 15 movie routes were followed to matching movie details. Current movies are excluded from recommendations. |
| Showtime contract | Verified in browser | All 30 fixture selections produce `/booking/<movieId>?showtimeId=<matchingShowtimeId>`. Cinema, date and format changes filter real mock records. Unavailable combinations disable booking and remove the booking link. |
| Seat interaction / pricing | Verified in browser and state tests | 160 seats in rows A–J; stable scoped identifiers, deterministic occupied seats, occupied-seat prevention, selection/deselection, immediate quantity/total and reset on incompatible showtime/cinema changes. Black/white/red states and accessible labels are retained. Confirmed seats become occupied; cancellation releases local reservations. |
| Controlled checkout validation | Verified in browser and unit tests | Required trimmed name, valid email, supported Pakistani mobile format, payment choice, valid showtime and available selected seats. Tested empty and invalid submission, inline errors, corrected errors, all three mock payment options and valid confirmation. Phone formats include 03…, +923… and 00923… with supported separators. |
| Confirmation / digital tickets | Verified in browser and unit tests | UUID booking IDs, independent snapshots, actual movie/cinema/date/time/seats/price, clipboard success/failure feedback, identifier-only decoded mock QR, printable single-ticket output, no contact data in recovery storage, related-film exclusion and correct My Tickets navigation. |
| History / multiple bookings / cancellation | Verified in browser and unit tests | Complete Explore → Details → Seats → Checkout → Confirmation → My Tickets journey performed twice. Distinct IDs and first-ticket retention checked. Upcoming/Past/status filtering, elapsed-time boundary, confirmation-dialog keep/Escape/cancel, duplicate protection, cancelled indicators and released seats checked. |
| Direct entry and empty states | Verified in browser | Empty Checkout and absent/invalid/duplicate Confirmation identifiers show recovery actions, without fabricated booking information. Empty ticket sessions and unavailable showtimes also recover to discovery/details. |
| Responsive layouts | Verified at specified widths | All eight regular pages exercised at 375, 768 and 1280 pixels with no whole-page horizontal overflow. Primary pages also captured at 1920 pixels; the seat map scales to fit without horizontal scrolling. Ticket cards stack and checkout panels reflow. These are desktop-browser viewport tests, not physical-device tests. |
| Figma fidelity | Reviewed; exact equivalence not claimed | All seven primary Figma frames were inspected through Figma MCP and compared with browser captures and the supplied screenshots. Existing backgrounds, card geometry, panel composition, red accents and shared typography were retained. Known differences are listed below. About has no supplied original frame. |
| Mock-only behavior | Verified | Demo authentication, payments, bookings, QR tickets and cancellation are explicitly simulated. No real card/wallet/OTP inputs, entry validation, refunds, backend, database or API routes are implemented. |
| README / submission information | Complete with honest placeholders | Course, assignment, topic, setup/run commands, route table, component overview, data/booking contracts, AI disclosure and configured repository link are present. Group identity, member contributions, video and deployment remain unverified placeholders. |

## Components reused with different props

| Component | Reuse |
| --- | --- |
| PageBackground | Spider-Man background on discovery; movie-specific/supporting backgrounds on details and booking pages. |
| MovieCard / MovieCarousel | Home spotlight, Explore grid, Details recommendations and Confirmation recommendations use different movie collections and headings. |
| SectionHeading / Button / IconButton | Headings, navigation actions, recovery states and booking actions share the established visual components. |
| CinemaSelector / DateSelector / ShowtimeSelector | Details selects a booking URL; Seat Selection controls the shared draft and resets incompatible seats. |
| BookingSummary | Seat Selection includes Proceed to Booking; Checkout reuses the same summary with actual draft data and no duplicated summary markup. |
| DigitalTicket / BookingId / TicketDetails / TicketQRCode | Confirmation and history pass different bookings, variants and configured actions to the same ticket composition. |
| FilterTabs | Explore uses status options; My Tickets uses Upcoming/Past options. |
| FormField / PaymentMethodCard | Controlled customer fields and three typed mock payment choices reuse consistent input/action structure. |

No exact duplicate production component files or unreachable production TypeScript files were found by the source audit. This is a source heuristic plus manual review, not a proof of semantic uniqueness. Seventeen original legacy icon exports remain intentionally as design-source assets; five unused Next.js starter SVGs were removed.

## Changes made during final integration

- Corrected the About page's outdated future-tense booking descriptions and simulation disclaimer. Kept its layout and styling.
- Replaced the starter README with assignment-specific documentation and explicit missing-information placeholders.
- Added `npm run verify`, a source compliance audit and an orchestrated production test runner. Added local Playwright/tsx development dependencies, standardized port 3022 and made test artifact paths project-relative.
- Updated the old discovery test to expect the now-implemented seat-selection destination.
- Stabilized browser navigation around Next.js streamed markup before inspecting selectors or decoding images. Initial runs exposed strict-selector collisions with temporary streamed fragments; final results are recorded separately above. These are test waits, not production network delays.
- Removed unused starter SVG artwork; retained original supplied exports. No visual redesign or new booking feature was introduced.
- Follow-up layout corrections: centered the confirmation action group and note, aligned Navbar profile/location controls, widened the ticket information column and fitted complete booking IDs on one line, moved dates into the shared showtime controls without a visible Date heading, and scaled the seat map without horizontal scrolling. Browser assertions now cover these alignments and fit constraints.

## Visual and verification limits

- Supplied Figma references are desktop frames. Mobile/tablet behavior was reviewed for usability and overflow; there are no supplied mobile frames for exact comparison.
- Suisse Int'l is named by Figma but a licensed font file was not supplied. The existing Arial fallback remains; Alatsi/Poppins are self-hosted. Exact font shape, text width and pixel parity cannot be certified.
- Full UUID booking identifiers remain on one line in the wider information area, with text scaled to available width. Actual movie/showtime/price/cinema values replace repeated static examples; missing supplied movie portraits use original local placeholder artwork.
- Genre/language/date controls, recovery states, Footer/About navigation, mock labels and View My Tickets are functional assignment additions. Seat Selection and Checkout deliberately omit recommendations as requested in the earlier subdivisions.
- Browser tests cover installed Microsoft Edge only. Other engines, physical devices, a full screen-reader/contrast audit and WCAG certification were not performed. Focus, labels, disabled seats, validation feedback and confirmation-dialog behavior were checked where exercised by the suite.
- The catalog uses fixed demonstration showtimes in December 2026 with Asia/Karachi interpretation. Upcoming/Past classification changes with the clock. Bookings are mock React state with validated, contact-free, same-tab session recovery; this is not permanent account history or multi-user seat locking.
- npm reported an allowScripts warning for esbuild's postinstall during development dependency installation. Type checking and the verification scripts run successfully without changing that approval setting. No security advisory was reported by that install; this is not a separate full security audit.

## Unverified submission requirements

Fill the group number, three member names/roll numbers and actual individual contributions from human records. The GitHub URL in README came from local configuration; remote availability and final contents were not verified. The demonstration video and Vercel URL are placeholders. No deployment was requested or performed. No instructor grade or official weighting is claimed.

## Evidence and reproducibility

Development-mode regression: `npm run verify:dev` passed the Home → Explore → Dune → Tron → Seats → Checkout → Confirmation → Tickets journey, invalid movie IDs and missing showtime/confirmation recovery without instant-navigation URL-data errors or carousel aspect-ratio warnings. The three URL-dependent routes now await params/searchParams in child Server Components beneath explicit Suspense boundaries. This check is separate from the production suite, whose earlier passes did not exercise development-only instant-navigation validation. Evidence is saved in `artifacts/phase-3.6/instant-navigation-results.json`.

Run `npm ci`, `npm run build`, then `npm run verify` with port 3022 free and Microsoft Edge installed. Run the three required static/build commands separately as shown in README. Artifacts are generated locally and ignored by version control:

- `artifacts/phase-3.6/verification-results.json` — final per-group exit codes and logs.
- `artifacts/phase-3.6/source-audit.json` — route, props, client-state, key, image and import-reachability findings.
- PNG screenshots — all eight regular pages at 375/768/1280; seven primary pages additionally at 1920; shared 404 and validation/cancellation states.
- `simulated-ticket.pdf`, `history-ticket.pdf`, `history-print.png` — printable mock-ticket evidence.

No Git commands, commits, pushes or deployment were performed.
