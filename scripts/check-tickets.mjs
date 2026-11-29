import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const base = "http://localhost:3022";
const captures = "artifacts/phase-3.6";
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await page.clock.setFixedTime(new Date("2026-11-29T12:00:00Z"));
const cards = () => page.locator(".tickets-list .digital-ticket");
function near(actual, expected) {
  for (const key of Object.keys(expected))
    assert.ok(
      Math.abs(actual[key] - expected[key]) < 0.05,
      `${key}: ${actual[key]} expected ${expected[key]}`,
    );
}
async function tab(name) {
  await page
    .getByRole("group", { name: "Booking history" })
    .getByRole("button", { name, exact: true })
    .click();
}
async function create(movie) {
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Explore", exact: true })
    .click();
  await page
    .locator(`.explore-page a[href="/movies/movie-${movie}"]`)
    .first()
    .click();
  await page
    .locator(".detail-actions")
    .getByRole("link", { name: "Book Tickets", exact: true })
    .click();
  await page.locator(".booking-seat:enabled").first().waitFor();
  const seat = await page
    .locator("button.booking-seat-available")
    .first()
    .getAttribute("data-seat-id");
  await page.locator(`[data-seat-id="${seat}"]`).click();
  await page.getByRole("button", { name: "Proceed to Booking" }).click();
  await page.getByLabel("Full Name", { exact: true }).fill("Demo Student");
  await page
    .getByLabel("Email Address", { exact: true })
    .fill("demo@example.test");
  await page.getByLabel("Phone Number", { exact: true }).fill("03001234567");
  await page
    .locator(".payment-method-card")
    .filter({ hasText: "Cash Payment" })
    .click();
  await page
    .getByRole("button", { name: "Confirm Booking", exact: true })
    .click();
  await page.waitForURL("**/confirmation?bookingId=*");
  const id = new URL(page.url()).searchParams.get("bookingId");
  await page
    .locator(`.confirmation-content [data-booking-id="${id}"]`)
    .waitFor();
  await page
    .getByRole("link", { name: "View My Tickets", exact: true })
    .click();
  await page.waitForURL("**/tickets");
  await page.locator(`.tickets-list [data-booking-id="${id}"]`).waitFor();
  return { id, seat };
}
try {
  await page.goto(base + "/");
  const first = await create("dune");
  assert.equal(await cards().count(), 1);
  const second = await create("tron-ares");
  assert.notEqual(first.id, second.id);
  assert.equal(await cards().count(), 2);
  assert.equal(
    await page.locator(`.tickets-list [data-booking-id="${first.id}"]`).count(),
    1,
  );
  console.log(
    "PASS complete Explore → Details → Seats → Checkout → Confirmation → My Tickets journey twice, unique IDs and retained first booking",
  );
  for (const width of [1920, 1280, 768, 375]) {
    await page.setViewportSize({ width, height: 1080 });
    await page
      .locator('.tickets-list canvas[data-qr-status="ready"]')
      .first()
      .waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.title(), "My Tickets | Newxlist");
    assert.equal(
      await page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "My Tickets", exact: true })
        .getAttribute("aria-current"),
      "page",
    );
    const geometry = await page.evaluate(() => {
      const rect = (selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        first: rect(".tickets-list .digital-ticket"),
        second: rect(
          ".tickets-list .digital-ticket-wrapper:nth-child(2) .digital-ticket",
        ),
        poster: rect(".tickets-list .ticket-poster"),
        qr: rect(".tickets-list canvas"),
        filters: rect(".tickets-filters"),
        download: rect(".tickets-list .digital-ticket-actions button"),
        cancel: rect(
          ".tickets-list .digital-ticket-actions button:nth-child(2)",
        ),
      };
    });
    assert.equal(geometry.overflow, false, JSON.stringify(geometry));
    assert.ok(Math.abs(geometry.qr.width - geometry.qr.height) < 0.1);
    if (width === 1920) {
      console.log("Desktop geometry", JSON.stringify(geometry));
      near(geometry.first, { x: 262, y: 453, width: 1396, height: 511 });
      near(geometry.second, { y: 986 });
      near(geometry.poster, { x: 318, y: 512, width: 304, height: 399 });
      near(geometry.qr, { x: 1330, y: 515, width: 260, height: 260 });
      near(geometry.download, { y: 825 });
      near(geometry.cancel, { y: 890 });
    }
    await page.screenshot({
      path: `${captures}/my-tickets-${width}.png`,
      fullPage: true,
    });
    console.log(
      `PASS ${width}px: stacked reusable ticket cards, square QR, active navbar and no viewport overflow`,
    );
  }
  await page.setViewportSize({ width: 1920, height: 1080 });
  await tab("Past");
  await page.getByRole("heading", { name: "NO PAST BOOKINGS" }).waitFor();
  assert.equal(
    await page.locator(".tickets-empty a").getAttribute("href"),
    "/movies",
  );
  await page.clock.setFixedTime(new Date("2026-12-06T12:00:00Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.waitForFunction(
    () =>
      document.querySelectorAll(".tickets-list .digital-ticket").length === 2,
  );
  assert.equal(
    await page
      .locator(".tickets-list")
      .getByRole("button", { name: "Cancel Booking", exact: true })
      .count(),
    0,
  );
  await tab("Upcoming");
  await page.getByRole("heading", { name: "NO UPCOMING BOOKINGS" }).waitFor();
  await page.clock.setFixedTime(new Date("2026-11-29T12:00:00Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.waitForFunction(
    () =>
      document.querySelectorAll(".tickets-list .digital-ticket").length === 2,
  );
  console.log(
    "PASS Upcoming/Past filters and elapsed showtimes without cancellation controls",
  );
  const firstCard = page.locator(
    `.tickets-list [data-booking-id="${first.id}"]`,
  );
  await page.evaluate(() => {
    window.printCalls = 0;
    window.print = () => {
      window.printCalls++;
    };
  });
  await firstCard
    .getByRole("button", { name: "Download Ticket", exact: true })
    .click();
  assert.equal(await page.evaluate(() => window.printCalls), 1);
  await page.emulateMedia({ media: "print" });
  const printLayout = await page
    .locator('[data-print-ticket="true"]')
    .evaluate((ticket) => ({
      qr: ticket.querySelector(".ticket-qr").getBoundingClientRect().y,
      info: ticket.querySelector(".ticket-information").getBoundingClientRect()
        .bottom,
      poster: ticket.querySelector(".ticket-poster").getBoundingClientRect()
        .bottom,
    }));
  assert.ok(
    printLayout.qr >= Math.max(printLayout.info, printLayout.poster),
    "Printable QR must not overlap ticket information",
  );
  await page.screenshot({
    path: `${captures}/history-print.png`,
    fullPage: true,
  });
  await page.pdf({
    path: `${captures}/history-ticket.pdf`,
    format: "A4",
    printBackground: true,
  });
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  const pdf = await readFile(`${captures}/history-ticket.pdf`, "latin1");
  assert.equal(
    (pdf.match(/\/Type \/Page\b/g) || []).length,
    1,
    "Only selected ticket is printed",
  );
  await firstCard
    .getByRole("button", { name: "Cancel Booking", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Cancel this booking?" });
  await dialog.waitFor();
  assert.equal(
    await dialog
      .getByRole("button", { name: "Keep Booking" })
      .evaluate((button) => button === document.activeElement),
    true,
  );
  await page.keyboard.press("Escape");
  assert.equal(await dialog.isVisible(), false);
  assert.equal(await cards().count(), 2);
  await firstCard
    .getByRole("button", { name: "Cancel Booking", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Keep Booking" }).click();
  assert.equal(await cards().count(), 2);
  await firstCard
    .getByRole("button", { name: "Cancel Booking", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Confirm Cancellation" })
    .evaluate((button) => {
      button.click();
      button.click();
    });
  await page.waitForFunction(
    () =>
      document.querySelectorAll(".tickets-list .digital-ticket").length === 1,
  );
  assert.match(
    await page.locator(".tickets-feedback").innerText(),
    /No real refund/,
  );
  await tab("Past");
  const cancelled = page.locator(
    `.tickets-list [data-booking-id="${first.id}"]`,
  );
  await cancelled.waitFor();
  assert.equal(
    await cancelled.getAttribute("data-booking-status"),
    "cancelled",
  );
  assert.equal(await cancelled.locator("canvas").count(), 0);
  assert.equal(
    await cancelled
      .getByRole("button", { name: "Download Ticket", exact: true })
      .count(),
    0,
  );
  assert.equal(
    await cancelled
      .getByRole("button", { name: "Cancel Booking", exact: true })
      .count(),
    0,
  );
  assert.match(
    await cancelled.locator(".digital-ticket-status").innerText(),
    /CANCELLED/,
  );
  await page.setViewportSize({ width: 375, height: 1080 });
  await page.screenshot({
    path: `${captures}/my-tickets-cancelled-375.png`,
    fullPage: true,
  });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  await page.reload();
  await tab("Past");
  await page
    .locator(
      `.tickets-list [data-booking-id="${first.id}"][data-booking-status="cancelled"]`,
    )
    .waitFor();
  const saved = JSON.parse(
    await page.evaluate(() =>
      sessionStorage.getItem("newxlist.mock-tickets.v1"),
    ),
  );
  assert.equal(saved.tickets.length, 2);
  assert.equal(
    saved.tickets.filter((ticket) => ticket.status === "cancelled").length,
    1,
  );
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Explore", exact: true })
    .click();
  await page
    .locator('.explore-page a[href="/movies/movie-dune"]')
    .first()
    .click();
  await page
    .locator(".detail-actions")
    .getByRole("link", { name: "Book Tickets", exact: true })
    .click();
  await page.locator(`[data-seat-id="${first.seat}"]`).waitFor();
  assert.match(
    await page.locator(`[data-seat-id="${first.seat}"]`).getAttribute("class"),
    /booking-seat-available/,
  );
  assert.equal(
    await page.locator(`[data-seat-id="${first.seat}"]`).isEnabled(),
    true,
  );
  console.log(
    "PASS single-ticket PDF, dialog keep/Escape, guarded cancellation, cancelled status/disabled QR, reload persistence and released seat",
  );
  await page.goto(base + "/my-tickets");
  await page.waitForURL("**/tickets");
  const empty = await browser.newPage({
    viewport: { width: 375, height: 900 },
  });
  await empty.goto(base + "/tickets");
  await empty.getByRole("heading", { name: "NO UPCOMING BOOKINGS" }).waitFor();
  assert.equal(
    await empty.locator(".tickets-list .digital-ticket").count(),
    0,
    "No invented tickets in a new session",
  );
  await empty
    .getByRole("group", { name: "Booking history" })
    .getByRole("button", { name: "Past", exact: true })
    .click();
  await empty.getByRole("heading", { name: "NO PAST BOOKINGS" }).waitFor();
  await empty.getByRole("link", { name: "Browse Movies", exact: true }).click();
  await empty.waitForURL("**/movies");
  await empty
    .getByRole("group", { name: "Showing status" })
    .getByRole("button", { name: "Now Showing", exact: true })
    .click();
  assert.equal(await empty.locator(".explore-page article").count(), 10);
  await empty
    .getByRole("group", { name: "Showing status" })
    .getByRole("button", { name: "Coming Soon", exact: true })
    .click();
  assert.equal(await empty.locator(".explore-page article").count(), 5);
  await empty
    .getByRole("group", { name: "Showing status" })
    .getByRole("button", { name: "All Films", exact: true })
    .click();
  assert.equal(await empty.locator(".explore-page article").count(), 15);
  await empty.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS empty sessions, Browse Movies recovery, shared Explore filter regression, legacy redirect and no browser runtime errors",
  );
} finally {
  await browser.close();
}
