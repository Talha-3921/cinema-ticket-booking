import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const width of [1920, 1280, 768, 375]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1080 : 900 });
    await page.goto("http://localhost:3022", { waitUntil: "networkidle" });
    await page.waitForFunction(
      () => document.querySelectorAll(".home-spotlight").length === 1,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".home-spotlight").scrollIntoViewIfNeeded();
    await page
      .locator("main img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
    await page.evaluate(() => scrollTo(0, 0));
    const geometry = await page.evaluate(() => {
      const box = (selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        scroll: document.documentElement.scrollWidth,
        title: box(".home-title"),
        button: box(".home-book-button"),
        heading: box(".home-spotlight"),
        card: box(".movie-card-shell"),
        art: box(".movie-card-content a"),
        arrow: box(".carousel-next"),
      };
    });
    console.log(width, geometry);
    assert.equal(geometry.scroll, width, "No page overflow");
    assert.equal(await page.title(), "Home | Newxlist");
    assert.equal(
      await page.locator(".home-book-button").getAttribute("href"),
      "/movies/movie-spider-man-brand-new-day",
    );
    assert.equal(await page.locator(".movie-card-shell").count(), 3);
    assert.equal(
      await page.locator(".movie-card-shell a").first().getAttribute("href"),
      "/movies/movie-dune",
    );
    if (width === 1920) {
      assert.equal(geometry.title.x, 61);
      assert.equal(geometry.title.y, 51);
      assert.equal(geometry.button.y, 547);
      assert.equal(geometry.heading.y, 658);
      assert.equal(geometry.card.y, 771);
      assert.equal(geometry.card.width, 488);
      assert.equal(geometry.art.width, 435);
      assert.equal(geometry.art.height, 166);
      assert.equal(geometry.arrow.x, 1671);
    }
    await page.screenshot({
      path: `artifacts/phase-3.6/phase-1-3-home-${width}.png`,
      fullPage: true,
    });
    const before = await page
      .locator(".movie-card-shell h3")
      .first()
      .textContent();
    await page
      .getByRole("button", { name: "Next movies", exact: true })
      .click();
    const after = await page
      .locator(".movie-card-shell h3")
      .first()
      .textContent();
    const scroll = await page
      .locator(".movie-carousel-track")
      .evaluate((element) => element.scrollLeft);
    assert.ok(before !== after || scroll > 0, "Carousel advances");
    console.log(`PASS ${width}: layout, metadata, routes, images, carousel`);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
