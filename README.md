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

Newxlist is the Group 08 cinema booking semester project built on the completed Assignment 3 frontend. Semester Project Phase 1 (Muhammad Talha, 24i-2031) adds MongoDB Atlas, Prisma, database-backed account registration and sign-in, and protected dashboard foundations. The original public catalog still reads the local fixtures until Phase 2 connects it to Atlas.

Authentication is real. Seats and checkout are previews in Phase 1 and cannot confirm reservations. Legacy browser-only ticket recovery is disabled in this configuration. Persistent booking, account ticket history, payments and cancellation are deferred. Artwork remains local.

## Technology and requirements

- Next.js **16.4.6** App Router; React **19.3.0**; TypeScript strict mode; Tailwind CSS v4.
- Prisma CLI and Client **6.19.0**, MongoDB Atlas, Auth.js **5.0.0-beta.32**, bcryptjs and Zod.
- React Context and React state for booking drafts/history.
- qrcode for local simulated QR generation; jsqr is used only to decode QR output in tests.
- next/image, next/link, and self-hosted Alatsi/Poppins through next/font.
- Node.js **20.9 or later** and npm. Final verification used Windows, Microsoft Edge and Node.js 26.13.1.

## Installation and execution

From the project directory:

```sh
npm install
npx prisma validate
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For production mode:

```sh
npm run build
npm run start
```

Before running the database commands, copy `.env.example` to a local `.env` or configure the existing file. Set `DATABASE_URL` to your Atlas connection URI targeting the `newxlist` database. Enter the URL-encoded Atlas password locally and allow the machine's address in Atlas Network Access. Set `AUTH_SECRET` to a random secret generated locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`, and keep the output private. Set `AUTH_URL` to the canonical application origin (for example `http://localhost:3000` or your HTTPS host). Auth.js requires a trusted origin in production. The initial Google-font build may need internet access.

Enable `SEED_DEMO_ACCOUNTS=true` only for the university demo database. Existing users are preserved, and public registration always assigns USER. Change or disable these fixed demo accounts before hosting a real public service.

| Demo role | Email | Demo password |
| --- | --- | --- |
| ADMIN | admin@test.com | Admin@123 |
| USER | user@test.com | User@123 |
| USER | user2@test.com | User2@123 |

Use `npm run db:studio` to open Prisma Studio. MongoDB uses `prisma db push`; the JSON file under `prisma/migrations/` records the schema change and is not a SQL migration. Do not use reset or accept data loss on a shared database.

## Routes

| Route                               | Purpose                                                              |
| ----------------------------------- | -------------------------------------------------------------------- |
| /                                   | Featured movie, Book Tickets and spotlight carousel                  |
| /movies                             | Searchable movie catalog with combined filters                       |
| /movies/[id]                        | Movie-specific details, information tabs and showtime selection      |
| /booking/[id]?showtimeId=...        | Protected seat-selection preview |
| /checkout                           | Protected checkout preview with booking disabled |
| /confirmation?bookingId=...         | Protected ticket layout and missing-ticket recovery |
| /tickets                            | Protected history foundation |
| /login, /register                   | Credentials sign-in and account creation |
| /dashboard, /admin, /403            | Protected account dashboard, administrator foundation and access-denied page |
| /api/auth/[...nextauth]              | Auth.js session and authentication endpoints |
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

## Database model and Phase 2 handoff

User has a unique normalized email, password hash and role. Movie and Genre use reciprocal ObjectId arrays. Cinema owns Auditorium, which owns Seat. Showtime joins a Movie to an Auditorium and stores a UTC instant and integer PKR price. Booking joins User to Showtime. BookingSeat keeps historical seat labels and prices. SeatReservation is active occupancy, unique by showtime and seat. The seed keeps existing public identifiers and fills future demo sessions using Asia/Karachi local dates/times. It preserves existing users and historical bookings.

Phase 2 should map Prisma ObjectIds to the existing public movie, cinema and showtime IDs at the server data boundary and preserve the existing props. Phase 3 should recheck user, session start time and seat availability on the server and create Booking, BookingSeat and SeatReservation atomically in an Atlas replica-set transaction. Cancellation should release SeatReservation rows while retaining BookingSeat and the ticket snapshot. There is no database booking write in Phase 1.

## Assignment 3 prototype reference

The following describes the original browser-only prototype. Slot labels and mock pricing still feed the preview. Confirmation, cancellation and session recovery are historical behavior rather than enabled account features.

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

Run the Phase 1 browser smoke test with Microsoft Edge installed and the opt-in demo accounts seeded. Start `npm run dev -- --port 3024` in one terminal and run the following in another. Set `NEWXLIST_TEST_URL` if using a different port and make sure any configured `AUTH_URL` matches that origin. The test creates a uniquely named registration record and leaves it in the database.

```sh
node --import tsx scripts/verify-phase1.mjs
```

Browser tests target installed Microsoft Edge (msedge). On a suitable local system, Edge can be installed with:

```sh
npx playwright install msedge
```

Local semester-project results and handoff details are recorded in `.phase-notes/PHASE_1_TALHA.md`. Assignment 3 screenshots and reports are historical.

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
