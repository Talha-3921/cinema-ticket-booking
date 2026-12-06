import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright";
import jsQR from "jsqr";
import { compare } from "bcryptjs";

const host = process.env.NEWXLIST_TEST_URL ?? "http://localhost:3036";
const prisma = new PrismaClient();
const browser = await chromium.launch({ channel: "msedge", headless: true });
const [guest, first, second, admin] = await Promise.all(Array.from({ length: 4 }, () => browser.newPage()));
const errors = [];
for (const page of [guest, first, second, admin]) page.on("pageerror", error => errors.push(error.message));
const url = path => host + path;
const params = id => "?bookingId=" + encodeURIComponent(id);
const deny = async (page, method, path, expected, data) => {
  const { status, body } = await request(page, method, path, data);
  assert.equal(status, expected, method + " " + path);
  assert.deepEqual(Object.keys(body), ["error"]);
};
async function request(page, method, path, data) {
  const response = await page.request.fetch(url(path), {
    method, ...(data === undefined ? {} : { data, headers: { "content-type": "application/json" } }),
  });
  return { status: response.status(), body: await response.json(), cache: response.headers()["cache-control"] };
}
async function visit(page, path) {
  try { await page.goto(url(path)); }
  catch (error) { if (!String(error).includes("net::ERR_ABORTED")) throw error; }
}
async function login(page, email, password, target = "/dashboard") {
  await visit(page, "/login?callbackUrl=" + encodeURIComponent(target));
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.waitForURL(url(target));
}
const ticket = (page, id) => page.locator('[data-booking-id="' + id + '"]');
const counts = () => Promise.all([
  prisma.user.count(), prisma.movie.count(), prisma.genre.count(), prisma.cinema.count(), prisma.auditorium.count(),
  prisma.seat.count(), prisma.showtime.count(), prisma.booking.count(), prisma.bookingSeat.count(), prisma.seatReservation.count(), prisma.catalogWriteLock.count(),
]).then(values => Object.fromEntries(["users","movies","genres","cinemas","auditoriums","seats","showtimes","bookings","bookingSeats","reservations","catalogWriteLocks"].map((key, index) => [key,values[index]])));
let screening;
try {
  console.log("Atlas baseline counts", JSON.stringify(await counts()));
  const fixture = await prisma.showtime.findFirstOrThrow({
    where: { status: "SCHEDULED", movie: { publicId: "movie-dune", status: "now-showing" } },
    select: { movie: { select: { id: true, publicId: true } }, auditoriumId: true },
  });
  const seats = await prisma.seat.findMany({ where: { auditoriumId: fixture.auditoriumId }, orderBy: [{ row: "asc" }, { number: "asc" }], take: 4 });
  const unrelated = await prisma.seat.findFirstOrThrow({ where: { auditoriumId: { not: fixture.auditoriumId } }, select: { id: true } });
  screening = await prisma.showtime.create({ data: {
    publicId: "show-phase3-" + randomUUID(), movieId: fixture.movie.id, auditoriumId: fixture.auditoriumId,
    startsAt: new Date(Date.now() + 180 * 86400000 + Math.floor(Math.random() * 86400000)), format: "2D", pricePkr: 947,
  } });
  const seatUrl = "/api/showtimes/" + screening.publicId + "/seats";
  const bookingUrl = "/booking/" + fixture.movie.publicId + "?showtimeId=" + screening.publicId;
  const input = (seatIds, requestId = randomUUID()) => ({
    showtimeId: screening.publicId, seatIds, requestId, paymentMethodId: "payment-cash",
    customer: { fullName: "Cinema QA", email: "bookings@example.test", phone: "0300-1234567" },
  });
  for (const path of ["/api/me", "/api/bookings", "/api/bookings/booking-missing", "/api/admin/bookings", seatUrl]) await deny(guest, "GET", path, 401);
  await deny(guest, "POST", "/api/bookings", 401, input([seats[0].id]));
  await visit(guest, "/tickets");
  await guest.waitForURL(next => next.pathname === "/login" && next.searchParams.get("callbackUrl") === "/tickets");

  await login(first, "user@test.com", "User@123");
  await login(second, "user2@test.com", "User2@123", bookingUrl);
  await login(admin, "admin@test.com", "Admin@123", "/admin");
  const me = await request(second, "GET", "/api/me");
  assert.equal(me.body.data.email, "user2@test.com");
  assert.deepEqual(Object.keys(me.body.data).sort(), ["email", "name", "role"]);
  assert.match(me.cache, /no-store/);
  const databaseUser = await prisma.user.findUniqueOrThrow({ where: { email: "user2@test.com" }, select: { passwordHash: true, role: true } });
  assert.equal(databaseUser.role, "USER");
  assert.ok(/^\$2[aby]\$12\$/.test(databaseUser.passwordHash), "Expected a cost-12 bcrypt hash");
  assert.ok(await compare("User2@123", databaseUser.passwordHash));
  await deny(first, "GET", "/api/admin/bookings", 403);
  await visit(first, "/admin/bookings");
  await first.waitForURL(url("/403"));
  console.log("PASS JSON authentication, authoritative role checks and callback restoration");

  await second.locator("button.booking-seat-available").first().click();
  await second.getByRole("button", { name: "Proceed to Booking" }).click();
  await second.waitForURL(next => next.pathname === "/checkout");
  const checkout = second.getByRole("form", { name: "Customer details and mock payment" });
  await checkout.waitFor();
  assert.equal(await checkout.getByLabel("Email Address").inputValue(), "user2@test.com");
  for (const width of [375, 768, 1280, 1920]) {
    await second.setViewportSize({ width, height: 920 });
    assert.ok(await second.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Checkout overflows at " + width);
  }
  await second.getByRole("button", { name: "Confirm Booking" }).click();
  await second.getByText(/Enter a Pakistani mobile number/).waitFor();
  await second.getByLabel("Phone Number").fill("0300-1234567");
  await second.getByText("Cash Payment", { exact: false }).first().click();
  await second.getByRole("button", { name: "Confirm Booking" }).click();
  await second.waitForURL(next => next.pathname === "/confirmation" && !!next.searchParams.get("bookingId"));
  const ownerId = new URL(second.url()).searchParams.get("bookingId");
  await ticket(second, ownerId).waitFor();
  await ticket(second, ownerId).getByText("947 PKR", { exact: true }).waitFor();
  const qr = await ticket(second, ownerId).locator("canvas").evaluate(async canvas => {
    for (let attempts = 0; attempts < 100 && canvas.dataset.qrStatus === "loading"; attempts++) {
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    const { width, height } = canvas;
    const data = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    return { width, height, data: Array.from(data) };
  });
  assert.equal(jsQR(Uint8ClampedArray.from(qr.data), qr.width, qr.height)?.data, "newxlist:demo-ticket:" + ownerId);
  await second.reload();
  await ticket(second, ownerId).waitFor();
  await visit(second, "/tickets");
  await ticket(second, ownerId).waitFor();
  await visit(second, "/dashboard");
  await second.getByRole("link", { name: "View Ticket" }).first().waitFor();
  await visit(second, "/dashboard/bookings/" + ownerId);
  await ticket(second, ownerId).waitFor();

  await deny(first, "GET", "/api/bookings/" + ownerId, 404);
  await deny(first, "PATCH", "/api/bookings/" + ownerId, 404, { status: "cancelled" });
  await deny(first, "DELETE", "/api/bookings/" + ownerId, 404);
  assert.ok(!(await request(first, "GET", "/api/bookings")).body.data.some(item => item.id === ownerId));
  await visit(first, "/confirmation" + params(ownerId));
  await first.getByRole("heading", { name: "NO CONFIRMED TICKET FOUND" }).waitFor();
  assert.equal(await ticket(first, ownerId).count(), 0);
  await visit(first, "/dashboard/bookings/" + ownerId);
  await first.getByRole("link", { name: /Back to Home|Go Home|Home Page/i }).first().waitFor({ timeout: 5000 }).catch(async () => {
    assert.equal(await ticket(first, ownerId).count(), 0);
    assert.match(await first.locator("h1").first().innerText(), /404|NOT FOUND/i);
  });
  console.log("PASS checkout validation, stored ticket, refresh and second-user ownership over UI and HTTP");

  await deny(first, "POST", "/api/bookings", 400, { ...input([seats[1].id]), totalPkr: 1 });
  for (const field of ["userId", "role", "pricePkr", "status"]) await deny(first, "POST", "/api/bookings", 400, { ...input([seats[1].id]), [field]: "forged" });
  await deny(first, "POST", "/api/bookings", 400, input([seats[1].id, seats[1].id]));
  await deny(first, "POST", "/api/bookings", 400, input([unrelated.id]));
  await deny(first, "PATCH", "/api/bookings/" + ownerId, 400, { status: "confirmed" });

  const contenders = [first, second];
  const payloads = contenders.map(() => input([seats[1].id]));
  const race = await Promise.all(contenders.map((page, index) => request(page, "POST", "/api/bookings", payloads[index])));
  assert.deepEqual(race.map(result => result.status).sort(), [201, 409], JSON.stringify(race));
  const winner = race.findIndex(result => result.status === 201);
  const winnerId = race[winner].body.data.id;
  const replay = await request(contenders[winner], "POST", "/api/bookings", payloads[winner]);
  assert.equal(replay.status, 200);
  assert.equal(replay.body.data.id, winnerId);
  await deny(contenders[winner], "POST", "/api/bookings", 409, { ...payloads[winner], seatIds: [seats[2].id] });
  const actual = await prisma.booking.findMany({
    where: { showtimeId: screening.id }, select: { id: true, publicId: true, totalPkr: true, seats: true, reservations: true },
  });
  assert.equal(actual.length, 2);
  assert.ok(actual.every(row => row.totalPkr === 947 && row.seats.length === 1 && row.reservations.length === 1));
  assert.equal(await prisma.seatReservation.count({ where: { showtimeId: screening.id, seatId: seats[1].id } }), 1);
  const occupancy = (await request(first, "GET", seatUrl)).body.data.seats;
  assert.equal(occupancy.find(seat => seat.id === seats[1].id).status, "occupied");
  console.log("PASS concurrency (one 201 and one 409), idempotent retry, pricing, live occupancy and no orphan records");

  const adminResult = await request(admin, "GET", "/api/admin/bookings?q=" + ownerId);
  assert.equal(adminResult.body.data[0].id, ownerId);
  await visit(admin, "/admin/bookings?q=" + ownerId);
  await admin.getByText(ownerId, { exact: true }).waitFor();

  await visit(second, "/tickets");
  await ticket(second, ownerId).getByRole("button", { name: "Cancel Booking", exact: true }).click();
  await second.getByRole("button", { name: "Confirm Cancellation" }).click();
  await second.getByText(/Booking cancelled and seats released/).waitFor();
  await second.getByRole("button", { name: "Past", exact: true }).click();
  await ticket(second, ownerId).waitFor();
  const cancelled = await request(second, "GET", "/api/bookings/" + ownerId);
  assert.equal(cancelled.body.data.status, "cancelled");
  assert.equal(cancelled.body.data.seatLabels.length, 1);
  assert.equal(await prisma.seatReservation.count({ where: { booking: { publicId: ownerId } } }), 0);
  await deny(second, "DELETE", "/api/bookings/" + ownerId, 409);
  assert.equal((await request(admin, "DELETE", "/api/bookings/" + winnerId)).body.data.status, "cancelled");
  const rebook = await request(first, "POST", "/api/bookings", input([seats[0].id]));
  assert.equal(rebook.status, 201);
  assert.equal((await request(first, "PATCH", "/api/bookings/" + rebook.body.data.id, { status: "cancelled" })).body.data.status, "cancelled");
  await prisma.showtime.update({ where: { id: screening.id }, data: { status: "CANCELLED" } });
  await deny(first, "POST", "/api/bookings", 409, input([seats[2].id]));
  await deny(first, "GET", seatUrl, 404);
  await prisma.showtime.update({ where: { id: screening.id }, data: { status: "SCHEDULED", startsAt: new Date(Date.now() - 60000) } });
  await deny(first, "POST", "/api/bookings", 409, input([seats[2].id]));
  await prisma.showtime.update({ where: { id: screening.id }, data: { startsAt: screening.startsAt } });

  await visit(second, "/dashboard");
  await second.getByRole("heading", { name: "YOUR DASHBOARD." }).waitFor();
  const account = second.getByRole("button", { name: /account/i }).first();
  if (await account.count()) await account.click();
  await second.getByRole("button", { name: "Sign Out", exact: true }).click();
  await second.waitForURL(url("/"));
  await login(second, "user2@test.com", "User2@123", "/confirmation" + params(ownerId));
  await ticket(second, ownerId).waitFor();
  console.log("PASS owner and administrator cancellation, history retention, rebooking released seats and later login");

  await mkdir("artifacts/phase-3", { recursive: true });
  const publicPaths = ["/", "/about", "/movies", "/movies/movie-dune", "/login", "/register", "/403", "/invalid-phase3-page"];
  const accountPaths = [bookingUrl, "/checkout", "/confirmation" + params(ownerId), "/tickets", "/dashboard", "/dashboard/bookings/" + ownerId];
  const adminPaths = ["/admin", "/admin/movies", "/admin/movies/new", "/admin/movies/movie-dune/edit", "/admin/cinemas", "/admin/showtimes", "/admin/bookings"];
  for (const width of [375, 768, 1280, 1920]) {
    for (const [page, paths] of [[guest, publicPaths], [second, accountPaths], [admin, adminPaths]]) {
      await page.setViewportSize({ width, height: 920 });
      for (const path of paths) {
        await visit(page, path);
        await page.getByRole("heading", { level: 1 }).first().waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Viewport overflow at " + width + " " + path);
      }
    }
    await visit(second, "/dashboard");
    await second.getByRole("heading", { name: "YOUR DASHBOARD." }).waitFor();
    await second.screenshot({ path: "artifacts/phase-3/dashboard-" + width + ".png" });
  }
  assert.deepEqual(errors, []);
  console.log("PASS responsive route checks at 375, 768, 1280 and 1920 px");
} finally {
  if (screening) {
    await prisma.seatReservation.deleteMany({ where: { showtimeId: screening.id } });
    await prisma.bookingSeat.deleteMany({ where: { booking: { showtimeId: screening.id } } });
    await prisma.booking.deleteMany({ where: { showtimeId: screening.id } });
    await prisma.showtime.delete({ where: { id: screening.id } });
    console.log("Atlas counts after isolated cleanup", JSON.stringify(await counts()));
  }
  await prisma.$disconnect();
  await browser.close();
}
