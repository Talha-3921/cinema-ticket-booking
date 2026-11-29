import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const base = "http://localhost:3022";
const dune = "/booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400";
const screenshotDir = "artifacts/phase-3.6";
async function open(path = dune) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  // React streaming briefly retains the incoming server fragment outside the mounted root.
  await page.waitForFunction(
    () => document.querySelectorAll(".booking-movie-heading").length === 1,
  );
  await page.locator(".booking-movie-heading").waitFor();
  await page.locator(".booking-seat:enabled").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
}
const proceed = () => page.getByRole("button", { name: "Proceed to Booking" });
async function total(value) {
  assert.equal(
    await page
      .locator(".seat-selection-layout .booking-summary-total output")
      .innerText(),
    value,
  );
}
try {
  await page.goto(base + "/movies/movie-dune");
  await page.getByRole("link", { name: "Book Tickets", exact: true }).click();
  await page.waitForURL(
    "**/booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400",
  );
  await page.locator(".booking-seat:enabled").first().waitFor();
  console.log(
    "PASS Movie Details Book Tickets link opens validated seat selection with matching showtime",
  );
  for (const width of [1920, 1280, 768, 375]) {
    await page.setViewportSize({ width, height: 1080 });
    await open();
    assert.equal(await page.title(), "Select Seats — Dune | Newxlist");
    assert.equal(await page.locator(".seat-map-row").count(), 10);
    assert.equal(await page.locator("button.booking-seat").count(), 160);
    assert.equal(await proceed().isDisabled(), true);
    assert.equal(
      await page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "Explore", exact: true })
        .getAttribute("aria-current"),
      "page",
    );
    const geometry = await page.evaluate(() => {
      const rect = (selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      const viewport = document.querySelector(".seat-map-viewport");
      const date = document.querySelector(".booking-showtimes .detail-date");
      const heading = document.querySelector(".booking-time-heading");
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        poster: rect(".booking-poster"),
        panel: rect(".booking-seat-panel"),
        summary: rect(".booking-summary"),
        seat: rect(".booking-seat"),
        screen: rect(".cinema-screen"),
        seatOverflow: viewport.scrollWidth > viewport.clientWidth,
        dateBelowHeading:
          date.getBoundingClientRect().top >=
          heading.getBoundingClientRect().bottom,
        dateInControls: date.parentElement.classList.contains(
          "detail-showtime-bar",
        ),
      };
    });
    assert.equal(geometry.overflow, false, JSON.stringify(geometry));
    assert.equal(
      geometry.seatOverflow,
      false,
      "Entire seat map must fit without horizontal scrolling",
    );
    assert.equal(geometry.dateBelowHeading, true);
    assert.equal(geometry.dateInControls, true);
    if (width === 1920) {
      assert.deepEqual(geometry.poster, {
        x: 61,
        y: 140,
        width: 314,
        height: 428,
      });
      assert.deepEqual(geometry.panel, {
        x: 414,
        y: 315,
        width: 1025,
        height: 694,
      });
      assert.equal(geometry.summary.x, 1465);
      assert.equal(geometry.summary.y, 315);
      assert.equal(geometry.summary.width, 397);
      assert.equal(geometry.seat.width, 40);
      assert.equal(geometry.screen.width, 907);
    }
    const available = page.locator("button.booking-seat-available");
    const ids = await available.evaluateAll((elements) =>
      elements.slice(0, 3).map((el) => el.dataset.seatId),
    );
    for (const id of ids) await page.locator(`[data-seat-id="${id}"]`).click();
    assert.equal(await page.locator("button.booking-seat-selected").count(), 3);
    await total("2,700 PKR");
    assert.equal(await proceed().isEnabled(), true);
    const occupied = page.locator("button.booking-seat-occupied").first();
    assert.equal(await occupied.isDisabled(), true);
    const colours = await page.evaluate(() =>
      Object.fromEntries(
        ["available", "selected", "occupied"].map((state) => [
          state,
          getComputedStyle(
            document.querySelector(`button.booking-seat-${state}`),
          ).backgroundColor,
        ]),
      ),
    );
    assert.deepEqual(colours, {
      available: "rgb(0, 0, 0)",
      selected: "rgb(169, 7, 7)",
      occupied: "rgb(255, 255, 255)",
    });
    await page.screenshot({
      path: `${screenshotDir}/seat-selection-${width}.png`,
      fullPage: true,
    });
    await page.locator(`[data-seat-id="${ids[0]}"]`).click();
    assert.equal(await page.locator("button.booking-seat-selected").count(), 2);
    await total("1,800 PKR");
    console.log(
      `PASS ${width}px: geometry, no page overflow, 160 seats, disabled occupied seats, selection/deselection, live price and state colours`,
    );
  }
  await page.setViewportSize({ width: 1920, height: 1080 });
  await open();
  await page.locator("button.booking-seat-available").first().click();
  await page.getByRole("button", { name: /Lantern Cinema/ }).click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll("button.booking-seat-selected").length === 0,
  );
  await total("0 PKR");
  assert.equal(await proceed().isDisabled(), true);
  assert.match(
    await page.locator(".booking-summary-fields").innerText(),
    /Lantern Cinema/,
  );
  await page.locator("button.booking-seat-available").first().click();
  await total("1,050 PKR");
  await page.getByLabel("Showtime date", { exact: true }).fill("2026-12-25");
  await page.getByRole("heading", { name: "No showtime available" }).waitFor();
  assert.equal(await proceed().isDisabled(), true);
  await total("0 PKR");
  await page.getByLabel("Showtime date", { exact: true }).fill("2026-12-05");
  await page.locator(".booking-seat:enabled").first().waitFor();
  assert.equal(await page.locator("button.booking-seat-selected").count(), 0);
  console.log(
    "PASS cinema/showtime changes reset seats; invalid date disables booking; restored date stays empty",
  );
  await page.getByRole("button", { name: /Aurora Picture House/ }).click();
  await page.getByLabel("Screen format", { exact: true }).selectOption("3D");
  await page.getByRole("heading", { name: "No showtime available" }).waitFor();
  assert.equal(await proceed().isDisabled(), true);
  await page.getByLabel("Screen format", { exact: true }).selectOption("2D");
  await page.locator(".booking-seat:enabled").first().waitFor();
  await page.locator("button.booking-seat-available").first().click();
  await page
    .getByRole("navigation", { name: "Footer navigation" })
    .getByRole("link", { name: "About", exact: true })
    .click();
  await page.waitForURL("**/about");
  await page.goBack();
  await page.locator("button.booking-seat-selected").waitFor();
  await total("900 PKR");
  console.log(
    "PASS shared draft retained through existing About route and client navigation back",
  );
  await proceed().click();
  await page.waitForURL("**/checkout");
  await page.getByRole("heading", { name: "COMPLETE YOUR BOOKING" }).waitFor();
  assert.equal(
    await page
      .locator(".checkout-layout .booking-summary-total output")
      .innerText(),
    "900 PKR",
  );
  await page.goBack();
  await page.locator(".booking-seat:enabled").first().waitFor();
  await page.locator("button.booking-seat-selected").waitFor();
  console.log(
    "PASS format availability, /checkout navigation and retained seats on return",
  );
  await open(
    "/booking/movie-tron-ares?showtimeId=show-tron-ares-aurora-2026-12-05-1800",
  );
  assert.match(
    await page.locator(".booking-movie-heading h1").innerText(),
    /TRON/,
  );
  await page.locator("button.booking-seat-available").first().click();
  await total("1,200 PKR");
  for (const path of [
    "/booking/movie-dune",
    "/booking/movie-dune?showtimeId=missing",
    "/booking/movie-dune?showtimeId=show-tron-ares-aurora-2026-12-05-1800",
    "/booking/movie-dune?showtimeId=a&showtimeId=b",
    "/booking/movie-winter-atlas",
  ]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForFunction(
      () => document.querySelectorAll(".booking-recovery").length === 1,
    );
    await page.locator(".booking-recovery").waitFor();
    assert.equal(await page.locator(".booking-seat").count(), 0);
    assert.equal(
      await page.getByRole("link", { name: "Back to Movie" }).count(),
      1,
    );
  }
  await page.goto(base + "/booking/not-a-movie?showtimeId=missing");
  await page.getByRole("heading", { name: "THIS SCENE IS MISSING." }).waitFor();
  assert.match(
    await page.locator('meta[name="robots"]').first().getAttribute("content"),
    /noindex/,
  );
  console.log(
    "PASS second movie data, missing/invalid/mismatched/duplicate showtime recovery, coming soon and unknown movie custom 404",
  );
  assert.deepEqual(errors, []);
  console.log("PASS no browser runtime errors");
} finally {
  await browser.close();
}
