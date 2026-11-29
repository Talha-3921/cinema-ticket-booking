import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const cards = page.locator(".movie-grid article");
const search = page.getByRole("searchbox");
async function count(expected) {
  await page.waitForFunction(
    (n) => document.querySelectorAll(".movie-grid article").length === n,
    expected,
  );
  assert.equal(await cards.count(), expected);
}
try {
  for (const width of [1920, 1280, 768, 375]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1304 : 900 });
    await page.goto("http://localhost:3022/movies");
    await page.evaluate(() => document.fonts.ready);
    await count(15);
    await page.locator(".explore-heading").waitFor({ state: "visible" });
    assert.equal(await page.title(), "Explore Movies | Newxlist");
    assert.equal(
      await page
        .locator('nav[aria-label="Main navigation"] [aria-current="page"]')
        .getAttribute("href"),
      "/movies",
    );
    assert.equal(
      await cards.first().locator("a").getAttribute("href"),
      "/movies/movie-dune",
    );
    const geometry = await page.evaluate(() => {
      const rect = (selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        scroll: document.documentElement.scrollWidth,
        heading: rect(".explore-heading"),
        search: rect(".explore-search"),
        grid: rect(".movie-grid"),
        card: rect(".movie-grid article"),
        columns: getComputedStyle(document.querySelector(".movie-grid"))
          .gridTemplateColumns,
      };
    });
    console.log(width, geometry);
    assert.equal(geometry.scroll, width);
    assert.ok(
      Math.abs(geometry.card.height - (geometry.card.width * 278.697) / 488) <
        1,
      "Card height scales with artwork",
    );
    if (width === 1920) {
      assert.equal(geometry.search.x, 493);
      assert.equal(geometry.search.y, 368);
      assert.equal(geometry.search.width, 934);
      assert.equal(geometry.search.height, 58);
      assert.equal(geometry.card.x, 184);
      assert.equal(geometry.card.y, 550);
      assert.equal(geometry.card.width, 488);
    }
    await page
      .locator(".explore-page > div[aria-hidden] img")
      .evaluate((image) => image.decode());
    await page
      .locator(".movie-grid-item:nth-child(-n+3) img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
    await page.screenshot({
      path: `artifacts/phase-3.6/phase-2-2-explore-${width}.png`,
      fullPage: true,
    });
    await search.fill("  DUNE  ");
    await count(1);
    await search.fill("thriller");
    await count(3);
    await search.fill("");
    await page
      .getByRole("button", { name: "Coming Soon", exact: true })
      .click();
    await count(5);
    await page
      .getByRole("combobox", { name: "Language", exact: true })
      .selectOption("Urdu");
    await count(2);
    await page
      .getByRole("combobox", { name: "Genre", exact: true })
      .selectOption("Animation");
    await count(1);
    await search.fill("wonders");
    await count(1);
    await page
      .getByRole("button", { name: "Now Showing", exact: true })
      .click();
    await count(0);
    assert.equal(await search.inputValue(), "wonders");
    assert.equal(
      await page
        .getByRole("combobox", { name: "Language", exact: true })
        .inputValue(),
      "Urdu",
    );
    assert.equal(
      await page
        .getByRole("combobox", { name: "Genre", exact: true })
        .inputValue(),
      "Animation",
    );
    assert.ok(
      await page
        .getByRole("heading", { name: "NO MATCHING MOVIES" })
        .isVisible(),
    );
    await page
      .getByRole("button", { name: "Clear Filters", exact: true })
      .click();
    await count(15);
    assert.equal(await search.inputValue(), "");
    assert.equal(
      await page
        .getByRole("combobox", { name: "Language", exact: true })
        .inputValue(),
      "",
    );
    assert.equal(
      await page
        .getByRole("combobox", { name: "Genre", exact: true })
        .inputValue(),
      "",
    );
    assert.equal(
      await page
        .getByRole("button", { name: "All Films", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page
      .getByRole("button", { name: "Now Showing", exact: true })
      .click();
    await count(10);
    console.log(
      `PASS ${width}: title/genre search, combined status/genre/language, preserved filters, empty/reset, metadata, routes and responsive bounds`,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
