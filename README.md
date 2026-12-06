# Newxlist · Cinema Ticket Booking

**CS4032 Web Programming Semester Project · Group 08 · Topic 37**

| Member | Roll number | Contributions |
| --- | --- | --- |
| Muhammad Talha | 24I-2031 | Atlas and Prisma foundation, schema and seeding, Auth.js, registration, authorization and initial protected routes |
| Muhammad Saad Arif | 24I-0106 | Database catalog, REST and Server Action CRUD, cinema and showtime administration, and catalog verification |
| Muhammad Wajid | 24I-2054 | Persistent booking, atomic seat reservations, account tickets, cancellation, admin booking management, integration and documentation |

Newxlist is a university cinema-ticket demonstration. Visitors can explore movies and showtimes. Signed-in users can select seats, create bookings, view their history and print simulated tickets. Administrators manage the catalog and eligible cancellations. The app reserves seats in its demonstration database. Payments, refunds and cinema admission are simulated.

## Stack and architecture

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Alatsi and Poppins.
- MongoDB Atlas replica set, Prisma Client and CLI 6.19.0, Auth.js Credentials, bcrypt and Zod.
- Server Components retrieve catalog data and enforce account access. Client Components handle selection, forms, confirmations, tabs, clipboard and printing.
- Server Actions validate mutations and resolve the current account. Route Handlers use the same booking and catalog services. The proxy redirects logged-out users on protected page routes. Auth.js JWT sessions identify the account, and each private server operation checks current database identity and role.
- Owner-scoped reads return the same result for missing and foreign bookings. Only the administrator booking endpoint and management UI contain booking contact details. Private API responses use no-store.
- MongoDB holds confirmed bookings, immutable ticket snapshots, historical seat allocations and current occupancy. Temporary selections are local page state and the validated checkout URL.

## Local setup

Use Node.js 20.9 or newer and npm. From the project root in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
```

Fill in the local environment file before continuing. An existing installation can use its existing `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Atlas connection targeting the `newxlist` database. URL-encode the password and configure Atlas network access. |
| `AUTH_SECRET` | Private random signing secret. Generate using the Node command below. |
| `AUTH_URL` | Canonical origin, such as `http://localhost:3000` locally or the verified HTTPS deployment domain. |
| `SEED_DEMO_ACCOUNTS` | Opt in to seed the demo users by setting `true` only in an isolated university demo database. |

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
npx prisma validate
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

Copy the generated secret into the ignored environment file. Start Prisma Studio with `npm run db:studio`. For a production-mode check use `npm run build` and `npm run start`. The build runs `prisma generate` first.

The brief asks for MongoDB and Prisma Migrate. Prisma 6.19 uses `prisma db push` with MongoDB. The versioned files under `prisma/migrations/` document the implemented schema changes. Avoid resetting or accepting data loss on a shared database.

| Demo role | Email | Demo password |
| --- | --- | --- |
| ADMIN | admin@test.com | Admin@123 |
| USER | user@test.com | User@123 |
| Second USER | user2@test.com | User2@123 |

Demo credentials are for the isolated university environment. The seed retains existing accounts. Public registration always assigns USER.

## Pages

| Access | Routes | Purpose |
| --- | --- | --- |
| Public | `/`, `/about`, `/movies`, `/movies/[id]` | Home, project information, filtered Explore and movie showtimes |
| Guest account | `/login`, `/register` | Credentials sign-in and account creation |
| Authenticated | `/booking/[id]?showtimeId=…`, `/checkout` | Select available seats and confirm with a simulated payment |
| Owner | `/confirmation?bookingId=…`, `/dashboard/bookings/[id]` | Saved ticket, copy reference and print |
| Authenticated | `/tickets`, `/my-tickets`, `/dashboard` | History and cancellation, compatibility redirect, personal overview |
| Administrator | `/admin`, `/admin/movies`, `/admin/movies/new`, `/admin/movies/[id]/edit` | Statistics and movie management |
| Administrator | `/admin/cinemas`, `/admin/showtimes`, `/admin/bookings` | Cinema, auditorium and screening management, booking filters and cancellation |
| Public | `/403`, unmatched paths | Access-denied and missing-page recovery |

## HTTP API

Authenticated rows require an Auth.js session cookie. JSON request bodies require `Content-Type: application/json`. Success responses use `{ "data": … }`, with `pagination` for paginated listings. Auth.js endpoints follow their own response contract. Errors use `{ "error": "message" }`. Statuses include 400 for invalid input, 401 for missing authentication, 403 for insufficient role, 404 for missing or foreign bookings, 409 for conflicts, and 500 for unexpected errors.

| Method | Path | Access | Input | Success |
| --- | --- | --- | --- | --- |
| GET, POST | `/api/auth/[...nextauth]` | Auth.js | Auth.js operation and CSRF requirements | Session or authentication response |
| GET | `/api/movies` | Public | `q, genre, language, status, page, limit` | 200 movies and pagination |
| POST | `/api/movies` | ADMIN | Movie fields and genre names | 201 movie |
| GET | `/api/movies/[id]` | Public | Public movie ID | 200 movie |
| PATCH | `/api/movies/[id]` | ADMIN | Changed movie fields | 200 movie |
| DELETE | `/api/movies/[id]` | ADMIN | Public movie ID | 200 deletion result |
| GET | `/api/genres` | Public | None | 200 genres |
| GET | `/api/cinemas` | Public | None | 200 cinemas |
| POST | `/api/cinemas` | ADMIN | Name, city, location, address, formats and optional auditorium dimensions | 201 cinema |
| GET | `/api/cinemas/[id]` | Public | Public cinema ID | 200 cinema |
| PATCH | `/api/cinemas/[id]` | ADMIN | Changed cinema fields | 200 cinema |
| DELETE | `/api/cinemas/[id]` | ADMIN | Public cinema ID | 200 deletion result |
| GET | `/api/cinemas/[id]/auditoriums` | Public | Public cinema ID | 200 auditoriums |
| GET | `/api/showtimes` | Public | `movieId, cinemaId, date, page, limit` | 200 future showtimes and pagination |
| POST | `/api/showtimes` | ADMIN | Movie and cinema public IDs, auditorium ObjectId, date, time, format, price and optional status | 201 showtime |
| GET | `/api/showtimes/[id]` | Public | Public showtime ID | 200 available showtime |
| PATCH | `/api/showtimes/[id]` | ADMIN | Changed showtime fields | 200 showtime |
| DELETE | `/api/showtimes/[id]` | ADMIN | Public showtime ID | 200 deletion result |
| GET | `/api/showtimes/[id]/seats` | Authenticated | Public showtime ID | 200 price and seat occupancy |
| GET | `/api/me` | Authenticated | None | 200 account name, email and role |
| GET | `/api/bookings` | Owner | `page, limit, status` | 200 personal history and pagination |
| POST | `/api/bookings` | Authenticated | Public showtime ID, seat ObjectIds, request UUID, contact and mock payment method | 201 new booking or 200 same-request replay |
| GET | `/api/bookings/[id]` | Owner | Public booking reference | 200 ticket |
| PATCH | `/api/bookings/[id]` | Owner or ADMIN | `{"status":"cancelled"}` | 200 cancelled booking |
| DELETE | `/api/bookings/[id]` | Owner or ADMIN | Public booking reference | 200 cancellation with history retained |
| GET | `/api/admin/bookings` | ADMIN | `q, status, page, limit` | 200 bookings with customer contact and pagination |
| GET | `/api/admin/stats` | ADMIN | None | 200 totals and simulated confirmed value |

All catalog mutation schemas have examples in the [Postman collection](docs/Newxlist.postman_collection.json). Set an identical base URL in the browser and Postman, sign in with the intended role, copy the Auth.js session cookie into the local Postman cookie jar and confirm with `GET /api/me`. Include numbered cookie chunks when present. Keep cookies local and clear them when switching accounts.

A booking body has this shape:

```json
{
  "showtimeId": "<public showtime ID>",
  "seatIds": ["<seat ObjectId from the seats endpoint>"],
  "requestId": "<client-generated UUID>",
  "customer": {"fullName":"Example Customer","email":"customer@example.test","phone":"03001234567"},
  "paymentMethodId": "payment-cash"
}
```

Reuse the same request UUID and payload on retries. The server owns price, ownership and status. One transaction creates the booking, BookingSeat history and SeatReservation occupancy. The unique showtime-seat index protects against duplicate reservations. Cancellation of eligible future bookings releases reservations in the same transaction as the status update.

## Database

User to Booking, Cinema to Auditorium, Auditorium to Seat and Showtime, and Movie to Showtime are one-to-many. Movie and Genre are many-to-many through reciprocal ObjectId arrays. BookingSeat retains seat history and SeatReservation uniquely allocates a seat per showtime. CatalogWriteLock coordinates invariant-sensitive writes. Timestamps are stored in UTC and displayed in Asia/Karachi.

[PNG ERD](docs/erd.png) · [Editable draw.io ERD](docs/erd.drawio)

## Verification and limits

Verification scripts use local Microsoft Edge via Playwright and can be run against the development server:

```powershell
npx prisma validate
npx prisma generate
npx tsc --noEmit
npm run lint
npm run build
npm run dev -- --port 3036
```

```powershell
$env:NEWXLIST_TEST_URL = "http://localhost:3036"
node --import tsx scripts/verify-phase1.mjs
node --env-file=.env --import tsx scripts/verify-phase2.mjs
node --env-file=.env --import tsx scripts/verify-phase3.mjs
```

The catalog and booking suites create disposable Atlas records. The registration suite retains one uniquely generated QA account per completed registration. Future demo screenings expire and can be scheduled in the admin UI. QR data is a simulated booking identifier. The printable ticket uses the browser's print or Save as PDF dialog.

## Deployment

Deploy the repository to Vercel using the Next.js preset and `npm run build`. Configure `DATABASE_URL`, `AUTH_SECRET` and the canonical HTTPS `AUTH_URL` in Vercel environment variables. Prepare the MongoDB replica-set database with `prisma db push` and the seed instructions above before using the application.

## Project links

- [GitHub repository](https://github.com/Talha-3921/cinema-ticket-booking)
- [Live Vercel deployment](https://cinema-ticket-booking-kohl.vercel.app/)
- [Final semester-project video](https://drive.google.com/file/d/1HdY2jgTRdNeyGoTRTK0NBqswoBPesw8E/view?usp=sharing)

## AI tools

ChatGPT assisted with requirements and verification planning. Codex assisted with implementation, code review, documentation and local integration checks. Group members remain responsible for the submitted project.
