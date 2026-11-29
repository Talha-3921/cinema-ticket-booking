import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import jsQR from "jsqr";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const base = "http://localhost:3022";
const captures = "artifacts/phase-3.6";
const errors = [];
async function book(
  width = 1920,
  movie = "dune",
  showtime = "show-dune-aurora-2026-12-05-1400",
) {
  const page = await browser.newPage({
    viewport: { width, height: 1080 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}/booking/movie-${movie}?showtimeId=${showtime}`);
  await page.locator(".booking-seat:enabled").first().waitFor();
  const seats = await page
    .locator("button.booking-seat-available")
    .evaluateAll((nodes) =>
      nodes.slice(0, 2).map((node) => node.dataset.seatId),
    );
  for (const id of seats) await page.locator(`[data-seat-id="${id}"]`).click();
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
  await page.locator(".digital-ticket").waitFor();
  await page.locator('canvas[data-qr-status="ready"]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, seats, id: new URL(page.url()).searchParams.get("bookingId") };
}
try {
  for (const width of [1920, 1280, 768, 375]) {
    const { page, id, seats } = await book(width);
    assert.equal(await page.title(), "Booking Confirmation | Newxlist");
    assert.equal(
      await page.locator(".digital-ticket").getAttribute("data-booking-id"),
      id,
    );
    assert.equal(await page.locator(".ticket-id-box code").innerText(), id);
    await page.waitForFunction(() => {
      const code = document.querySelector(".ticket-id-box code");
      return code.scrollWidth <= code.clientWidth;
    });
    const alignment = await page.evaluate(() => {
      const buttons = [
        ...document.querySelectorAll(
          ".confirmation-content .digital-ticket-actions > *",
        ),
      ].map((node) => node.getBoundingClientRect());
      const feedback = document
        .querySelector(".ticket-print-feedback")
        .getBoundingClientRect();
      const code = document.querySelector(".ticket-id-box code");
      const range = document.createRange();
      range.selectNodeContents(code);
      return {
        buttonCenter:
          (Math.min(...buttons.map((r) => r.left)) +
            Math.max(...buttons.map((r) => r.right))) /
          2,
        feedbackCenter: feedback.x + feedback.width / 2,
        idLines: range.getClientRects().length,
      };
    });
    assert.ok(
      Math.abs(alignment.buttonCenter - width / 2) < 1,
      "Confirmation actions centered as a group",
    );
    assert.ok(
      Math.abs(alignment.feedbackCenter - width / 2) < 1,
      "Print note centered on page",
    );
    assert.equal(alignment.idLines, 1, "Full booking ID stays on one line");
    const details = await page.locator(".ticket-details").innerText();
    for (const value of [
      "Dune",
      "Aurora Picture House",
      "5 Dec 2026",
      "2:00 PM",
      "1,800 PKR",
      ...seats.map((id) => id.split(":").at(-1)),
    ])
      assert.ok(details.includes(value), value);
    assert.equal(
      await page
        .locator('.confirmation-related a[href="/movies/movie-dune"]')
        .count(),
      0,
    );
    assert.equal(
      await page.locator(".confirmation-related article").count(),
      3,
    );
    const qr = await page.locator(".ticket-qr canvas").evaluate((canvas) => {
      const ctx = canvas.getContext("2d");
      return {
        pixels: Array.from(
          ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        ),
        width: canvas.width,
        height: canvas.height,
      };
    });
    const decoded = jsQR(new Uint8ClampedArray(qr.pixels), qr.width, qr.height);
    assert.equal(decoded?.data, `newxlist:demo-ticket:${id}`);
    assert.equal(decoded.data.includes("demo@example.test"), false);
    const geometry = await page.evaluate(() => {
      const rect = (s) => {
        const r = document.querySelector(s).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        ticket: rect(".digital-ticket"),
        poster: rect(".ticket-poster"),
        qr: rect(".ticket-qr canvas"),
        related: rect(".confirmation-related"),
        heading: rect(".confirmation-heading h1"),
      };
    });
    assert.equal(geometry.overflow, false, JSON.stringify(geometry));
    assert.ok(
      Math.abs(geometry.qr.width - geometry.qr.height) < 0.1,
      "QR must remain square at every width",
    );
    if (width === 1920) {
      console.log("Desktop geometry", JSON.stringify(geometry));
      assert.deepEqual(geometry.ticket, {
        x: 262,
        y: 494,
        width: 1396,
        height: 511,
      });
      assert.deepEqual(geometry.poster, {
        x: 318,
        y: 553,
        width: 304,
        height: 399,
      });
      assert.deepEqual(geometry.qr, {
        x: 1288,
        y: 553,
        width: 302,
        height: 302,
      });
    }
    await page.getByRole("button", { name: "Copy booking ID" }).click();
    await page.getByText("Booking ID copied.", { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), id);
    if (width === 375)
      assert.equal(
        Math.round(
          await page
            .locator(".confirmation-related .movie-card-shell")
            .first()
            .evaluate((node) => node.getBoundingClientRect().width),
        ),
        335,
      );
    await page.locator(".confirmation-heading").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `${captures}/confirmation-${width}.png`,
      fullPage: true,
    });
    if (width === 1920) {
      await page.evaluate(() => {
        window.printCalls = 0;
        window.print = () => {
          window.printCalls++;
        };
      });
      await page
        .getByRole("button", { name: "Download Ticket", exact: true })
        .click();
      assert.equal(await page.evaluate(() => window.printCalls), 1);
      assert.equal(
        await page.locator('.digital-ticket[data-print-ticket="true"]').count(),
        1,
      );
      await page.emulateMedia({ media: "print" });
      assert.equal(
        await page.locator(".ticket-print-disclaimer").isVisible(),
        true,
      );
      await page.pdf({
        path: `${captures}/simulated-ticket.pdf`,
        format: "A4",
        printBackground: true,
      });
      await page.emulateMedia({ media: "screen" });
      await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
      assert.equal(await page.locator("[data-print-ticket]").count(), 0);
      await page.evaluate(() =>
        Object.defineProperty(navigator.clipboard, "writeText", {
          configurable: true,
          value: () => Promise.reject(new Error("Denied for test")),
        }),
      );
      await page.getByRole("button", { name: "Copy booking ID" }).click();
      await page
        .getByText(
          "Could not copy. Select the booking ID and copy it manually.",
        )
        .waitFor();
      await page.evaluate(() => {
        window.navigationMarker = "same-document";
      });
      const saved = await page.evaluate(() =>
        sessionStorage.getItem("newxlist.mock-tickets.v1"),
      );
      assert.ok(saved.includes(id));
      for (const privateValue of [
        "Demo Student",
        "demo@example.test",
        "03001234567",
      ])
        assert.equal(saved.includes(privateValue), false);
      await page
        .getByRole("link", { name: "View My Tickets", exact: true })
        .click();
      await page.waitForURL("**/tickets");
      await page
        .getByRole("heading", { name: "MY TICKETS", exact: true })
        .waitFor();
      await page
        .locator(`.tickets-list .digital-ticket[data-booking-id="${id}"]`)
        .waitFor();
      console.log(
        "My Tickets navigation document marker",
        await page.evaluate(
          () => window.navigationMarker ?? "document-reloaded",
        ),
      );
      await page.goBack();
      await page
        .locator(
          `.confirmation-content .digital-ticket[data-booking-id="${id}"]`,
        )
        .waitFor();
      console.log(
        "PASS ticket retained through My Tickets and browser Back without storing contact information",
      );
      await page.reload();
      await page.locator(`.digital-ticket[data-booking-id="${id}"]`).waitFor();
      console.log("PASS confirmed mock ticket survives reload in this tab");
    }
    await page.close();
    console.log(
      `PASS ${width}px: state-derived details, related exclusion, decoded QR privacy, clipboard and no overflow`,
    );
  }
  const { page } = await book(
    1280,
    "tron-ares",
    "show-tron-ares-aurora-2026-12-05-1800",
  );
  assert.match(await page.locator(".ticket-details").innerText(), /Tron Ares/);
  assert.match(await page.locator(".ticket-details").innerText(), /2,400 PKR/);
  await page.close();
  const direct = await browser.newPage();
  for (const suffix of ["", "?bookingId=unknown", "?bookingId=a&bookingId=b"]) {
    await direct.goto(base + "/confirmation" + suffix);
    await direct
      .getByRole("heading", { name: "NO CONFIRMED TICKET FOUND" })
      .waitFor();
    assert.equal(await direct.locator(".digital-ticket").count(), 0);
    assert.equal(
      await direct
        .getByRole("link", { name: "Browse Movies" })
        .getAttribute("href"),
      "/movies",
    );
  }
  await direct.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS second movie, direct/invalid/duplicate ID recovery, printable ticket, clipboard failure and no runtime errors",
  );
} finally {
  await browser.close();
}
