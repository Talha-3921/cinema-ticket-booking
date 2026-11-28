import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const { chromium } = await import(pathToFileURL(process.argv[2]).href);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto("http://localhost:3014/about");
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.title(), "About | Newxlist");
    assert.ok(
      await page
        .getByRole("heading", { name: "BEYOND THE SCREEN." })
        .isVisible(),
    );
    assert.equal(
      await page
        .locator('nav[aria-label="Main navigation"] [aria-current="page"]')
        .getAttribute("href"),
      "/about",
    );
    assert.ok(
      await page
        .getByText("A university frontend project", { exact: true })
        .isVisible(),
    );
    assert.equal(
      await page.locator('meta[name="description"]').getAttribute("content"),
      "Learn about Newxlist, a university frontend project exploring movie discovery, seat selection and digital cinema tickets with mock data.",
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await page
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
    await page.screenshot({
      path: `C:/Users/HS TRADER/.codex/visualizations/phase-1-4-about-${width}.png`,
      fullPage: true,
    });
    const missing = await page.goto("http://localhost:3014/missing-scene");
    assert.equal(missing.status(), 404);
    assert.ok(
      await page.getByRole("heading", { name: "404", exact: true }).isVisible(),
    );
    assert.ok(
      await page
        .getByRole("heading", { name: "THIS SCENE IS MISSING." })
        .isVisible(),
    );
    assert.equal(
      await page
        .getByRole("link", { name: "Back to Home", exact: true })
        .getAttribute("href"),
      "/",
    );
    assert.equal(
      await page
        .getByRole("link", { name: "Browse Movies", exact: true })
        .getAttribute("href"),
      "/movies",
    );
    assert.ok(
      (
        await page
          .locator('meta[name="robots"]')
          .first()
          .getAttribute("content")
      ).includes("noindex"),
    );
    assert.ok((await page.title()).length > 0);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await page
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
    await page.screenshot({
      path: `C:/Users/HS TRADER/.codex/visualizations/phase-1-4-not-found-${width}.png`,
      fullPage: true,
    });
    await page.getByRole("link", { name: "Back to Home", exact: true }).click();
    await page.waitForURL("http://localhost:3014/");
    assert.ok(
      await page
        .getByRole("link", { name: "Book Tickets", exact: true })
        .isVisible(),
    );
    console.log(
      `PASS ${width}px: About content/metadata/active nav, 404 status/content/links/noindex, Home recovery, no overflow`,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
