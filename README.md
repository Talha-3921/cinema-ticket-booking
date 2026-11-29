# Cinema Ticket Booking — Newxlist

| Assignment detail | Value                      |
| ----------------- | -------------------------- |
| Course            | **CS4032 Web Programming** |
| Assignment        | **Assignment 3**           |
| Topic number      | **37**                     |
| Topic title       | **Cinema Ticket Booking**  |
| Group number      | **8**                      |

## Group members and contributions

The development plan was divided into three phases. The table below records the assigned responsibilities; members should confirm that these accurately reflect their actual contributions before submission.

| Member | Name               | Roll number | Assigned contribution                                                                                                                                 |
| ------ | ------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | Muhammad Talha     | 24i-2031    | Phase 1 — Project architecture, asset organization, reusable UI components, shared layout, navbar, footer, Home, About, 404 and loading states.       |
| 2      | Muhammad Saad Arif | 24i-0106    | Phase 2 — Typed mock data, Explore, search and filtering, dynamic movie details, cinema/date/showtime selection and discovery integration.            |
| 3      | Muhammad Wajid     | 24i-2054    | Phase 3 — Booking state, interactive seat selection, checkout validation, digital ticket confirmation, booking history and final integration testing. |

## Application

Newxlist is a responsive cinema-booking frontend based on the supplied Figma designs. Users can discover 15 unique movies, combine search/status/genre/language filters, inspect movie details, choose a fictional cinema and showtime, select seats, validate customer details, confirm a mock booking, print a simulated digital ticket and manage booking history.

This is a university demonstration. Authentication, payments, bookings, cancellation and QR tickets are simulated. No real reservations, payments, refunds or cinema-entry validation occur. No card numbers, wallet credentials, OTPs or security codes are requested. All catalog data and artwork are local; no backend, database, API routes or external movie-image service is used.

## Technology and requirements

- Next.js **16.4.6** App Router; React **19.3.0**; TypeScript strict mode; Tailwind CSS v4.
- React Context and React state for booking drafts/history.
- qrcode for local simulated QR generation; jsqr is used only to decode QR output in tests.
- next/image, next/link, and self-hosted Alatsi/Poppins through next/font.
- Node.js **20.9 or later** and npm. Final verification used Windows, Microsoft Edge and Node.js 26.13.1.

## Installation and execution

From the project directory:

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For production mode:

```sh
npm run build
npm run start
```

No environment variables, backend service or account credentials are required. The initial Google-font build may need internet access; artwork is served locally.

## Routes

| Route                               | Purpose                                                              |
| ----------------------------------- | -------------------------------------------------------------------- |
| /                                   | Featured movie, Book Tickets and spotlight carousel                  |
| /movies                             | Searchable movie catalog with combined filters                       |
| /movies/[id]                        | Movie-specific details, information tabs and showtime selection      |
| /booking/[id]?showtimeId=...        | Validated movie/showtime seat selection; id is the movie ID          |
| /checkout                           | Customer details and mock payment validation; requires a valid draft |
| /confirmation?bookingId=...         | State-derived digital ticket; requires a known confirmed booking     |
| /tickets                            | Upcoming, past and cancelled bookings with mock cancellation         |
| /about                              | Platform purpose, features and student-project disclaimer            |
| /my-tickets                         | Compatibility redirect to /tickets                                   |
| Unmatched paths / invalid movie IDs | Shared not-found page and recovery actions                           |

All eight regular route pages remain Server Components. Interactivity is scoped to Client Components. Every regular route supplies title/description metadata or generateMetadata. Dynamic routes await Next.js 16 params and call notFound for unknown movie IDs. Missing or unrelated showtimes use recovery states rather than invented bookings.

## Reusable components

| Components                                                    | Reuse and differing props                                                                |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Navbar, Footer, Container                                     | Shared shell and page containers                                                         |
| PageBackground                                                | Spider-Man artwork on Home/Explore; Dune artwork and page-specific composition elsewhere |
| Button, IconButton, SectionHeading                            | Route links, form actions, icon controls and different section titles                    |
| MovieCard, MovieCarousel                                      | Home spotlight and related movies use different typed records and route props            |
| SearchBar, FilterDropdown, FilterTabs, MovieGrid              | Explore discovery; FilterTabs also receives Upcoming/Past history options                |
| MovieMetadata, ShowtimeSelector, CinemaSelector, DateSelector | Details and Seat Selection use controlled values and layout variants                     |
| Seat, SeatMap, SeatLegend, CinemaScreen                       | Stable seat IDs, deterministic occupancy and accessible selection                        |
| BookingSummary                                                | Seat Selection and Checkout receive the current session, seats and derived total         |
| FormField, PaymentMethodCard, PaymentMethodSelector           | Controlled customer fields and credential-free mock payment choices                      |
| DigitalTicket, BookingId, TicketDetails, TicketQRCode         | Confirmation and My Tickets use different bookings, variants and typed actions           |
| ConfirmDialog                                                 | Reusable labelled modal confirmation with guarded submit and Escape support              |
| MovieLoadingState, MovieCardSkeleton                          | Shared root/movies loading presentation                                                  |

Entity lists use stable movie, showtime, seat, payment or booking IDs as keys. Static labels identify static metadata lists. Images use next/image with dimensions or fill/sizes as appropriate.

## Booking data and behavior

- **15 movies, 3 fictional cinemas and 30 showtimes**; original Home IDs are preserved. Five coming-soon films have no booking sessions.
- Fixed demo dates are **5–8 December 2026**, in Asia/Karachi. Upcoming/Past uses actual showtime timestamps and the current time; fixtures naturally become Past later.
- Route contract: /booking/&lt;movie.id&gt;?showtimeId=&lt;showtime.id&gt;.
- Auditoriums have A–J seat IDs scoped to a showtime. Deterministic occupied fixtures do not change randomly during rendering.
- Total derives from selected-seat count times the session's PKR price. Changing sessions clears incompatible seats.
- Full name is required; email needs basic email syntax; Pakistani mobile forms include 0300-1234567, +92 300 1234567 and 00923001234567. Payment method, valid session and available seats are required.
- Confirmation creates a client UUID and independent snapshot. Repeated submission is guarded. QR payloads contain only newxlist:demo-ticket:&lt;booking.id&gt;.
- Download Ticket opens a printable mock ticket; choose Save as PDF. It is not automatic image delivery or a real ticket service.
- Upcoming means confirmed future sessions. Past includes elapsed confirmed and cancelled bookings. Dialog-confirmed cancellation releases local seats and retains history without processing refunds.
- Up to the latest 100 confirmed/cancelled ticket references recover through sessionStorage in the current tab. Drafts and customer names, emails and phone numbers are not persisted. Restored snapshots have blank customer fields and validated catalog data. Disabled storage falls back to memory.

## Verification

Required static/build checks:

```sh
npx tsc --noEmit
npx eslint .
npm run build
```

After building, run the integration suite:

```sh
npm run verify
```

The suite starts its own production server on **port 3022**, runs source/unit and browser checks, then stops the server. Leave that port free. Browser tests target installed Microsoft Edge (msedge). On a suitable local system, Edge can be installed with:

```sh
npx playwright install msedge
```

Also run `npm run verify:dev` to exercise the booking journey under `next dev` and catch development-only instant-navigation URL-data errors and carousel image-sizing warnings. Stop any other development server for this checkout first. This check starts its own server on port 3023, closes it afterward, and writes `artifacts/phase-3.6/instant-navigation-results.json`. The URL-dependent movie, booking and confirmation content renders beneath explicit Suspense boundaries; instant-navigation validation remains enabled.

Playwright and tsx are development dependencies; no machine-specific module path is required. Individual browser scripts optionally accept a Playwright entry path as argument 1.

Results, source-audit details, screenshots and printable-ticket evidence are written to artifacts/phase-3.6/ and ignored by version control. See FINAL_COMPLIANCE_REPORT.md for actual executed results and limitations. A test script's existence alone is not proof that it passed.

The project targets the assignment rubric: routing (20), components and TypeScript (15), Server and Client Components (10), interactivity (15), UI and responsiveness (10), code quality and Git (10), and video demonstration (20), with an optional Vercel deployment bonus (+5). The compliance report does not claim an instructor grade, exact font equivalence or full accessibility certification.

## Submission links

- GitHub repository: [Talha-3921/cinema-ticket-booking](https://github.com/Talha-3921/cinema-ticket-booking).
- Video demonstration: **https://drive.google.com/file/d/15Z_J6y8xX4b_x_5B0do1670yUa9H5k2X/view?usp=drive_link**.
- Vercel deployment: **https://cinema-ticket-booking-kohl.vercel.app/**.

## AI tools used

| Tool    | Recorded use                                        |
| ------- | --------------------------------------------------- |
| ChatGPT | Requirements discussion and implementation guidance |
| Codex   | integration fixes, test execution                   |
