import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

// Instant-navigation insights are development-only and are not covered by next start.
const base = "http://localhost:3023";
let server;
let browser;
let serverLog = "";
const browserErrors = [];
let passed = false;
try {
  let occupied = false;
  try {
    await fetch(base, { signal: AbortSignal.timeout(750) });
    occupied = true;
  } catch {}
  assert.equal(
    occupied,
    false,
    "Port 3023 must be free for the development check",
  );
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "dev", "--port", "3023"],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  for (const stream of [server.stdout, server.stderr])
    stream.on("data", (chunk) => {
      serverLog += chunk.toString();
    });
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null)
      throw new Error("Development server exited: " + serverLog);
    try {
      const response = await fetch(base, { signal: AbortSignal.timeout(1500) });
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, "Development server did not become ready: " + serverLog);
  browser = await chromium.launch({ channel: "msedge", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  page.setDefaultTimeout(30000);
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" ||
      /has either width or height modified/.test(message.text())
    )
      browserErrors.push(message.text());
  });
  await page.goto(base, { waitUntil: "networkidle" });
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Explore", exact: true })
    .click();
  await page
    .locator('.explore-page a[href="/movies/movie-dune"]')
    .first()
    .click();
  await page.getByRole("heading", { name: "DUNE", exact: true }).waitFor();
  // A sibling dynamic navigation reuses the shared movies segment.
  await page
    .locator('.detail-related a[href="/movies/movie-tron-ares"]')
    .first()
    .click();
  await page.getByRole("heading", { name: "TRON ARES", exact: true }).waitFor();
  await page
    .locator(".detail-actions")
    .getByRole("link", { name: "Book Tickets", exact: true })
    .click();
  await page.locator("button.booking-seat-available").first().click();
  await page
    .getByRole("button", { name: "Proceed to Booking", exact: true })
    .click();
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
  await page
    .getByRole("heading", { name: "BOOKING CONFIRMED", exact: true })
    .waitFor();
  const id = new URL(page.url()).searchParams.get("bookingId");
  assert.match(id, /^booking-/);
  assert.equal(await page.locator(".ticket-id-box code").innerText(), id);
  await page
    .getByRole("link", { name: "View My Tickets", exact: true })
    .click();
  await page.locator(`[data-booking-id="${id}"]`).waitFor();
  await page.goto(base + "/movies/not-a-movie", { waitUntil: "networkidle" });
  await page
    .getByRole("heading", { name: "THIS SCENE IS MISSING.", exact: true })
    .waitFor();
  await page.goto(base + "/booking/not-a-movie?showtimeId=missing", {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("heading", { name: "THIS SCENE IS MISSING.", exact: true })
    .waitFor();
  await page.goto(base + "/booking/movie-dune?showtimeId=missing", {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("heading", { name: "CHOOSE A SHOWTIME", exact: true })
    .waitFor();
  await page.goto(base + "/confirmation?bookingId=missing", {
    waitUntil: "networkidle",
  });
  await page
    .getByRole("heading", { name: "NO CONFIRMED TICKET FOUND", exact: true })
    .waitFor();
  assert.deepEqual(browserErrors, [], "Development browser errors/warnings");
  assert.doesNotMatch(
    serverLog,
    /instant-shell-url-data|encountered URL data|Error: Route/,
  );
  passed = true;
  console.log(
    "PASS next dev: Home → Explore → Dune → Tron → Seats → Checkout → Confirmation → Tickets; invalid movie IDs and showtime/confirmation recovery; no instant-navigation errors or image-sizing warnings",
  );
} finally {
  await browser?.close();
  server?.kill();
  await mkdir("artifacts/phase-3.6", { recursive: true });
  await writeFile(
    "artifacts/phase-3.6/instant-navigation-results.json",
    JSON.stringify(
      {
        executedAt: new Date().toISOString(),
        passed,
        browserErrors,
        serverLog,
      },
      null,
      2,
    ),
  );
}
