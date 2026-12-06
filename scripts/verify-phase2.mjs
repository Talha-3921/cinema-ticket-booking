import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { PrismaClient } from "@prisma/client";

const base = process.env.NEWXLIST_TEST_URL ?? "http://localhost:3024";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const prisma = new PrismaClient();
const token = "Phase2 " + randomUUID().slice(0, 8);
const admin = await browser.newPage();
const guest = await browser.newPage();
const user = await browser.newPage();
const browserErrors = [];
for (const page of [admin, guest, user]) page.on("pageerror", error => browserErrors.push(error.message));
let movie, cinema, slot, disposableBooking, browserMovie;
const url = path => base + path;
async function call(page, method, path, expected, data) {
  const response = await page.request.fetch(url(path), { method, ...(data === undefined ? {} : { data, headers: { "content-type": "application/json" } }) });
  const body = await response.json();
  assert.equal(response.status(), expected, method + " " + path + " " + JSON.stringify(body).slice(0, 500));
  if (expected >= 400) assert.deepEqual(Object.keys(body), ["error"]);
  return body;
}
async function signIn(page, email, password, destination) {
  await page.goto(url("/login?callbackUrl=" + encodeURIComponent(destination)));
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.waitForURL(url(destination));
}
const movieFields = { title: token, genres: ["Thriller", "Drama"], language: "English", durationMinutes: 100, year: 2026, status: "now-showing", audienceRating: 7, ageRating: "PG", synopsis: "Disposable test catalog record.", tagline: "Test screening", featured: true };
const cinemaFields = { name: token, city: "Islamabad", location: "Test block", address: "Test address", supportedFormats: ["2D"], auditorium: { name: "Screen One", rows: 2, seatsPerRow: 6 } };
try {
  const movies = await call(guest, "GET", "/api/movies?status=now-showing&genre=Thriller&page=1&limit=2", 200);
  assert.ok(movies.data.length && movies.data.length <= 2 && movies.pagination.total >= movies.data.length);
  assert.ok(movies.data.every(record => record.status === "now-showing" && record.genres.includes("Thriller")));
  await call(guest, "GET", "/api/genres", 200);
  await call(guest, "GET", "/api/movies?limit=0", 400);
  await call(guest, "GET", "/api/movies?status=x", 400);
  await call(guest, "GET", "/api/movies?extra=1", 400);
  await call(guest, "GET", "/api/movies?page=1&page=2", 400);
  await call(guest, "GET", "/api/movies/not-a-catalog-id", 404);
  await call(guest, "GET", "/api/movies/bad%20id", 400);
  for (const path of ["/api/movies", "/api/cinemas", "/api/showtimes"]) await call(guest, "POST", path, 401, {});
  await call(guest, "GET", "/api/admin/stats", 401);
  await signIn(user, "user@test.com", "User@123", "/dashboard");
  for (const path of ["/api/movies", "/api/cinemas", "/api/showtimes"]) await call(user, "POST", path, 403, {});
  await call(user, "GET", "/api/admin/stats", 403);
  await user.goto(url("/admin/movies"));
  await user.waitForURL(url("/403"));
  await signIn(admin, "admin@test.com", "Admin@123", "/admin");
  const initialStats = (await call(admin, "GET", "/api/admin/stats", 200)).data;
  assert.ok(initialStats.movies >= 15 && initialStats.cinemas >= 3);
  await call(admin, "POST", "/api/movies", 400, "{");
  await call(admin, "PATCH", "/api/movies/missing", 400, {});
  await call(admin, "POST", "/api/movies", 400, { ...movieFields, artwork: "/assets/../../.env" });
  await call(admin, "POST", "/api/movies", 400, { ...movieFields, unexpected: true });
  movie = (await call(admin, "POST", "/api/movies", 201, movieFields)).data;
  assert.deepEqual(movie.genres, ["Drama", "Thriller"]);
  await call(admin, "POST", "/api/movies", 409, movieFields);
  cinema = (await call(admin, "POST", "/api/cinemas", 201, cinemaFields)).data;
  await call(admin, "POST", "/api/cinemas", 409, cinemaFields);
  const hall = (await call(guest, "GET", "/api/cinemas/" + cinema.id + "/auditoriums", 200)).data[0];
  assert.deepEqual(hall.rows, ["A", "B"]);
  assert.equal(hall.seatsPerRow, 6);
  assert.equal((await call(guest, "GET", "/api/cinemas/" + cinema.id, 200)).data.name, token);
  const day = new Date(Date.now() + 12 * 86400000).toISOString().slice(0, 10);
  const session = { movieId: movie.id, cinemaId: cinema.id, auditoriumId: hall.id, date: day, time: "14:00", format: "2D", pricePkr: 750 };
  await call(admin, "POST", "/api/showtimes", 400, { ...session, pricePkr: 0 });
  await call(admin, "POST", "/api/showtimes", 400, { ...session, date: "2020-01-01" });
  await call(admin, "POST", "/api/showtimes", 400, { ...session, date: "2026-02-30" });
  await call(admin, "POST", "/api/showtimes", 400, { ...session, format: "3D" });
  await call(admin, "POST", "/api/showtimes", 400, { ...session, cinemaId: "cinema-aurora-islamabad" });
  slot = (await call(admin, "POST", "/api/showtimes", 201, session)).data;
  assert.equal(slot.startsAt, day + "T09:00:00.000Z");
  await call(admin, "POST", "/api/showtimes", 409, { ...session, time: "14:30" });
  assert.equal((await call(guest, "GET", "/api/showtimes?movieId=" + movie.id + "&date=" + day, 200)).data[0].id, slot.id);
  await call(guest, "GET", "/api/showtimes/" + slot.id, 200);
  await call(admin, "DELETE", "/api/movies/" + movie.id, 409);
  await call(admin, "DELETE", "/api/cinemas/" + cinema.id, 409);
  await call(admin, "PATCH", "/api/cinemas/" + cinema.id, 409, { supportedFormats: ["3D"] });
  assert.equal((await call(admin, "PATCH", "/api/showtimes/" + slot.id, 200, { pricePkr: 800 })).data.pricePkr, 800);
  await call(admin, "PATCH", "/api/movies/" + movie.id, 200, { title: token + " Edited" });
  await call(admin, "PATCH", "/api/cinemas/" + cinema.id, 200, { location: "Updated block" });
  assert.equal((await call(guest, "GET", "/api/movies/" + movie.id, 200)).data.title, token + " Edited");
  console.log("PASS public routes, filters and paging, 401/403, invalid input, duplicate, overlap, relationship and deletion conflict responses");
  
  await guest.goto(url("/"));
  await guest.getByRole("heading", { name: token + " Edited" }).waitFor();
  await guest.goto(url("/movies?q=" + encodeURIComponent(token)));
  await guest.getByRole("heading", { name: new RegExp(token + " Edited") }).waitFor();
  await guest.goto(url("/movies"));
  const search = guest.getByRole("searchbox");
  await search.fill(token);
  await guest.waitForURL(next => next.searchParams.get("q") === token);
  await guest.getByRole("heading", { name: new RegExp(token + " Edited") }).waitFor();
  await guest.getByRole("link", { name: new RegExp(token + " Edited") }).first().click();
  await guest.waitForURL("**/movies/" + movie.id);
  await guest.getByRole("link", { name: "Book Tickets", exact: true }).waitFor();
  assert.equal(await guest.getByRole("link", { name: "Book Tickets", exact: true }).getAttribute("href"), "/booking/" + movie.id + "?showtimeId=" + slot.id);
  await user.goto(url("/booking/" + movie.id + "?showtimeId=" + slot.id));
  await user.locator("button.booking-seat-available").first().click();
  await user.getByRole("button", { name: "Proceed to Booking" }).click();
  await user.waitForURL(next => next.pathname === "/checkout");
  await user.getByRole("button", { name: "Confirm Booking", exact: true }).waitFor();
  await user.locator(".checkout-layout").getByLabel("Total price").filter({ hasText: /^800 PKR$/ }).waitFor();
  console.log("PASS changes visible in Home, Explore and Details; Atlas seats and pricing in protected preview");
  
  const [userRow, slotRow] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { email: "user@test.com" }, select: { id: true } }),
    prisma.showtime.findUniqueOrThrow({ where: { publicId: slot.id }, select: { id: true } }),
  ]);
  disposableBooking = await prisma.booking.create({ data: {
    publicId: "phase2-test-" + randomUUID(), userId: userRow.id, showtimeId: slotRow.id,
    customerName: "Isolated Verification", customerEmail: "isolated@example.test", customerPhone: "03001234567",
    totalPkr: 800, paymentMethod: "cash-test", status: "PENDING", ticketSnapshot: { verification: true },
  }, select: { id: true, publicId: true } });
  await call(admin, "DELETE", "/api/showtimes/" + slot.id, 409);
  await call(admin, "PATCH", "/api/showtimes/" + slot.id, 409, { pricePkr: 810 });
  await admin.goto(url("/admin/bookings"));
  await admin.getByText(disposableBooking.publicId, { exact: true }).waitFor();
  await prisma.booking.delete({ where: { id: disposableBooking.id } });
  disposableBooking = null;
  await call(admin, "PATCH", "/api/showtimes/" + slot.id, 200, { status: "CANCELLED" });
  await call(guest, "GET", "/api/showtimes/" + slot.id, 404);
  await user.goto(url("/booking/" + movie.id + "?showtimeId=" + slot.id));
  await user.getByText("CHOOSE A SHOWTIME", { exact: true }).waitFor();
  await call(admin, "DELETE", "/api/showtimes/" + slot.id, 200); slot = null;
  await call(admin, "DELETE", "/api/cinemas/" + cinema.id, 200); cinema = null;
  await call(admin, "DELETE", "/api/movies/" + movie.id, 200); movie = null;
  console.log("PASS protected booking history, booked-showtime conflicts, cancelled screening, HTTP CRUD cleanup");
  
  await admin.goto(url("/admin/movies/new"));
  const fill = (name, value) => admin.locator('[name="' + name + '"]').fill(value);
  await fill("title", token + " Browser"); await fill("genres", "Thriller"); await fill("language", "English");
  await fill("durationMinutes", "90"); await fill("year", "2026"); await fill("audienceRating", "7"); await fill("ageRating", "PG");
  await fill("synopsis", "Created using the admin form.");
  await admin.getByRole("button", { name: "Create movie", exact: true }).click();
  await admin.getByText("Movie created.").waitFor();
  browserMovie = (await call(guest, "GET", "/api/movies?q=" + encodeURIComponent(token + " Browser"), 200)).data[0];
  assert.ok(browserMovie);
  await admin.goto(url("/admin/movies/" + browserMovie.id + "/edit"));
  await fill("title", token + " Browser edit");
  await admin.getByRole("button", { name: "Save movie", exact: true }).click();
  await admin.getByText("Movie updated.").waitFor();
  await admin.goto(url("/admin/movies?q=" + encodeURIComponent(token)));
  await admin.getByRole("button", { name: "Delete " + token + " Browser edit", exact: true }).click();
  await admin.getByRole("button", { name: "Delete record", exact: true }).click();
  await admin.getByText("Movie deleted.").waitFor();
  await call(guest, "GET", "/api/movies/" + browserMovie.id, 404); browserMovie = null;
  console.log("PASS real create, edit and delete Movie Server Actions through the browser");
  
  await mkdir("artifacts/phase-2", { recursive: true });
  const routes = [["/admin", "ADMIN DASHBOARD."], ["/admin/movies", "MOVIES."], ["/admin/movies/new", "ADD A MOVIE."],
    ["/admin/cinemas?new=1", "CINEMAS."], ["/admin/showtimes?new=1", "SHOWTIMES."], ["/admin/bookings", "BOOKINGS."]];
  for (const width of [375, 768, 1280, 1920]) {
    await admin.setViewportSize({ width, height: 900 });
    for (const [path, heading] of routes) {
      await admin.goto(url(path));
      await admin.getByRole("heading", { name: heading, exact: true }).waitFor();
      assert.ok(await admin.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Overflow at " + path + " " + width);
    }
    await admin.goto(url("/admin/movies"));
    await admin.getByRole("heading", { name: "MOVIES.", exact: true }).waitFor();
    await admin.locator(".admin-film img").first().evaluate(async image => { await image.decode(); assertImage(image); function assertImage(img) { if (!img.naturalWidth) throw new Error("Artwork missing."); } });
    await admin.keyboard.press("Tab");
    assert.ok(await admin.evaluate(() => document.activeElement?.matches(":focus-visible")));
    await admin.screenshot({ path: "artifacts/phase-2/admin-movies-" + width + ".png" });
  }
  assert.deepEqual(browserErrors, []);
  console.log("PASS six admin screens at 375/768/1280/1920, keyboard focus and loaded poster artwork");
} finally {
  if (disposableBooking) await prisma.booking.delete({ where: { id: disposableBooking.id } });
  for (const [collection, item] of [["showtimes", slot], ["cinemas", cinema], ["movies", movie], ["movies", browserMovie]]) {
    if (item) await call(admin, "DELETE", "/api/" + collection + "/" + item.id, 200);
  }
  await prisma.$disconnect();
  await browser.close();
}
