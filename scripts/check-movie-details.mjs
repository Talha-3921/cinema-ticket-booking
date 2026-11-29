import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
async function open(id) {
  await page.goto(`http://localhost:3022/movies/${id}`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(
    () => document.querySelectorAll(".detail-info h1").length === 1,
  );
  await page.locator(".detail-info h1").waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
}
try {
  for (const width of [1920, 1280, 768, 375]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1080 : 900 });
    await open("movie-dune");
    assert.equal(await page.title(), "Dune | Newxlist");
    const geometry = await page.evaluate(() => {
      const rect = (selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        scroll: document.documentElement.scrollWidth,
        poster: rect(".detail-poster"),
        panel: rect(".detail-info"),
        title: rect(".detail-info h1"),
        related: rect(".detail-related"),
      };
    });
    console.log(width, geometry);
    assert.equal(geometry.scroll, width);
    assert.equal(
      await page.locator(".detail-showtime-bar .detail-date").count(),
      1,
      "Date is inside showtime bar",
    );
    assert.equal(
      await page.locator(".detail-date > span").getAttribute("class"),
      "sr-only",
      "Date label stays accessible without a visible heading",
    );
    if (width === 1920 || width === 1280) {
      const position = await page.evaluate(() => {
        const date = document
          .querySelector(".detail-date")
          .getBoundingClientRect();
        const format = document
          .querySelector(".detail-format")
          .getBoundingClientRect();
        return {
          dateRight: date.right,
          formatLeft: format.left,
          dateTop: date.top,
          formatTop: format.top,
          dateHeight: date.height,
          formatHeight: format.height,
        };
      });
      assert.ok(position.dateRight <= position.formatLeft);
      assert.equal(position.dateTop, position.formatTop);
      assert.equal(position.dateHeight, position.formatHeight);
    }
    if (width === 1920) {
      assert.equal(geometry.poster.x, 61);
      assert.equal(geometry.poster.y, 140);
      assert.equal(geometry.poster.width, 397);
      assert.equal(geometry.poster.height, 523);
      assert.equal(geometry.panel.x, 487);
      assert.equal(geometry.panel.width, 1413);
      assert.equal(geometry.related.y, 707);
    }
    await page
      .locator(
        ".detail-poster img,.detail-info > img,.movie-details-page > div[aria-hidden] img",
      )
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
    await page.screenshot({
      path: `artifacts/phase-3.6/phase-2-3-dune-${width}.png`,
      fullPage: true,
    });
    const booking = page.getByRole("link", {
      name: "Book Tickets",
      exact: true,
    });
    assert.equal(
      await booking.getAttribute("href"),
      "/booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400",
    );
    await page.getByLabel("Screen format", { exact: true }).selectOption("3D");
    assert.equal(await booking.count(), 0);
    assert.ok(
      await page
        .getByRole("button", { name: "Book Tickets", exact: true })
        .isDisabled(),
    );
    await page.getByLabel("Screen format", { exact: true }).selectOption("2D");
    await page.getByLabel("Showtime date", { exact: true }).fill("2026-12-06");
    assert.ok(
      await page
        .getByRole("button", { name: "Book Tickets", exact: true })
        .isDisabled(),
    );
    assert.ok(
      await page
        .getByText(
          "No showtimes for this cinema, date and format. Choose another selection.",
        )
        .isVisible(),
    );
    await page.getByLabel("Showtime date", { exact: true }).fill("2026-12-05");
    await page
      .getByLabel("Cinema", { exact: true })
      .selectOption("cinema-lantern-lahore");
    assert.equal(
      await booking.getAttribute("href"),
      "/booking/movie-dune?showtimeId=show-dune-lantern-2026-12-05-1400",
    );
    await page.getByRole("tab", { name: "About", exact: true }).click();
    assert.ok(
      await page
        .getByRole("tabpanel")
        .getByText(/Language: English/)
        .isVisible(),
    );
    await page.getByRole("tab", { name: "Cast & Crew", exact: true }).click();
    assert.ok(
      await page
        .getByText("Cast and crew credits were not supplied for this movie.")
        .isVisible(),
    );
    await page.getByRole("tab", { name: "Reviews", exact: true }).click();
    assert.ok(await page.getByText(/Demo audience rating: 8.6/).isVisible());
    await page.getByRole("tab", { name: "Showtimes", exact: true }).click();
    assert.equal(
      await page.getByLabel("Cinema", { exact: true }).inputValue(),
      "cinema-lantern-lahore",
    );
    await page
      .getByRole("button", { name: "Bookmark movie", exact: true })
      .click();
    assert.equal(
      await page
        .getByRole("button", { name: "Remove bookmark", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page
      .getByRole("button", {
        name: "Open mock trailer preview for Dune",
        exact: true,
      })
      .click();
    assert.ok(await page.getByRole("dialog").isVisible());
    assert.ok(
      await page
        .getByText(
          "No trailer video was supplied. This is a still-image demonstration preview.",
        )
        .isVisible(),
    );
    await page
      .getByRole("button", { name: "Close preview", exact: true })
      .click();
    assert.equal(
      await page
        .locator('.detail-related a[href="/movies/movie-dune"]')
        .count(),
      0,
    );
    console.log(
      `PASS ${width}: layout, booking contract, valid/invalid format/date, cinema, tabs, bookmark, mock trailer, related exclusion`,
    );
  }
  for (const [id, title, bookable] of [
    ["movie-tron-ares", "TRON ARES", true],
    ["movie-silent-orbit", "SILENT ORBIT", true],
    ["movie-winter-atlas", "WINTER ATLAS", false],
  ]) {
    await open(id);
    assert.equal(await page.locator(".detail-info h1").textContent(), title);
    assert.ok(
      (await page.locator(".detail-poster > img").getAttribute("alt"))
        .toUpperCase()
        .includes(title),
    );
    if (bookable)
      assert.ok(
        (
          await page
            .getByRole("link", { name: "Book Tickets", exact: true })
            .getAttribute("href")
        ).startsWith(`/booking/${id}?showtimeId=`),
      );
    else {
      assert.ok(
        await page
          .getByRole("button", { name: "Book Tickets", exact: true })
          .isDisabled(),
      );
      assert.ok(
        await page
          .getByText(/COMING SOON — showtimes have not been announced/)
          .isVisible(),
      );
    }
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      375,
    );
    console.log(`PASS ${id}: unique record, artwork, booking eligibility`);
  }
  await page.goto("http://localhost:3022/movies/not-a-real-movie");
  await page
    .getByRole("heading", { name: "THIS SCENE IS MISSING." })
    .waitFor({ state: "visible" });
  assert.equal(await page.locator(".detail-info").count(), 0);
  assert.ok(
    (
      await page.locator('meta[name="robots"]').first().getAttribute("content")
    ).includes("noindex"),
  );
  console.log("PASS invalid movie: custom not-found and noindex");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
