import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { movies, homeMovies, featuredMovie } from "../data/movies.ts";
import { showtimes } from "../data/showtimes.ts";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3022";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
let clickedCards = 0;
async function open(url, selector) {
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForFunction(
    (selector) => document.querySelectorAll(selector).length === 1,
    selector,
  );
  await page.locator(selector).waitFor({ state: "visible" });
}
async function assertMovie(id) {
  const movie = movies.find((item) => item.id === id);
  assert.ok(movie);
  await page.waitForURL(base + "/movies/" + id);
  const heading = page.getByRole("heading", {
    name: movie.title.toUpperCase(),
    exact: true,
  });
  await heading.waitFor({ state: "visible" });
  assert.equal(await heading.textContent(), movie.title.toUpperCase());
  await page.waitForFunction(
    (title) => document.title === title,
    movie.title + " | Newxlist",
  );
  assert.equal(await page.title(), movie.title + " | Newxlist");
}
async function followCard(source, selector, href) {
  await open(source, selector);
  const link = page.locator(`${selector} a[href="${href}"]`);
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await assertMovie(decodeURIComponent(href.split("/").at(-1)));
  clickedCards++;
}
async function expectCount(n) {
  await page.waitForFunction(
    (count) =>
      document.querySelectorAll(".movie-grid article").length === count,
    n,
  );
}
try {
  assert.ok(movies.length >= 15);
  assert.equal(new Set(movies.map((movie) => movie.id)).size, movies.length);
  for (const source of [
    "app/page.tsx",
    "app/movies/page.tsx",
    "app/movies/[id]/page.tsx",
    "app/about/page.tsx",
    "app/layout.tsx",
    "components/movies/MovieDetails.tsx",
  ]) {
    assert.ok(
      !/^['"]use client['"]/m.test(readFileSync(source, "utf8")),
      source + " is server compatible",
    );
  }
  for (const source of [
    "components/layout/Navbar.tsx",
    "components/movies/MovieCarousel.tsx",
    "components/movies/MovieExplorer.tsx",
    "components/movies/MovieDetailTabs.tsx",
    "components/movies/MockTrailer.tsx",
  ]) {
    assert.match(readFileSync(source, "utf8"), /^['"]use client['"]/m);
  }
  const routeSource = readFileSync("app/movies/[id]/page.tsx", "utf8");
  assert.match(routeSource, /await params/);
  assert.match(routeSource, /if \(!movie\) notFound\(\)/);
  console.log(
    "PASS source review: typed catalog, Server/Client boundaries, awaited params and explicit notFound",
  );
  await open("/", ".home-book-button");
  await page.locator(".home-book-button").click();
  await assertMovie(featuredMovie.id);
  for (const movie of homeMovies)
    await followCard("/", ".home-spotlight", "/movies/" + movie.id);
  for (const movie of movies)
    await followCard("/movies", ".movie-grid", "/movies/" + movie.id);
  console.log("PASS Home CTA and all 18 Home/Explore card clicks");
  for (const movie of movies) {
    const source = "/movies/" + movie.id;
    await open(source, ".detail-related");
    const hrefs = await page
      .locator('.detail-related a[href^="/movies/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    assert.equal(hrefs.length, 3);
    assert.ok(!hrefs.includes(source));
    for (const href of hrefs) await followCard(source, ".detail-related", href);
  }
  console.log(
    `PASS all ${clickedCards} movie-card clicks including 45 related links across 15 movie routes`,
  );
  for (const movie of movies) {
    await open("/movies/" + movie.id, ".detail-info h1");
    const sessions = showtimes.filter((item) => item.movieId === movie.id);
    if (movie.status === "coming-soon") {
      assert.equal(sessions.length, 0);
      assert.ok(
        await page
          .getByRole("button", { name: "Book Tickets", exact: true })
          .isDisabled(),
      );
      continue;
    }
    for (const session of sessions) {
      await page
        .getByLabel("Cinema", { exact: true })
        .selectOption(session.cinemaId);
      await page
        .getByLabel("Showtime date", { exact: true })
        .fill(session.date);
      await page
        .getByLabel("Screen format", { exact: true })
        .selectOption(session.format);
      const time = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: session.timeZone,
      }).format(new Date(session.startsAt));
      await page
        .getByRole("group", { name: "Available showtimes" })
        .getByRole("button", { name: time, exact: true })
        .click();
      const href = await page
        .getByRole("link", { name: "Book Tickets", exact: true })
        .getAttribute("href");
      const target = new URL(href, base);
      assert.equal(target.pathname, "/booking/" + movie.id);
      assert.equal(target.searchParams.get("showtimeId"), session.id);
    }
  }
  console.log(
    "PASS all 30 fixture selections produce matching movie/showtime booking URLs; five coming-soon titles cannot book",
  );
  await open("/movies/movie-dune", ".detail-info h1");
  await page.getByLabel("Screen format", { exact: true }).selectOption("3D");
  assert.ok(
    await page
      .getByRole("button", { name: "Book Tickets", exact: true })
      .isDisabled(),
  );
  assert.equal(
    await page.getByRole("link", { name: "Book Tickets", exact: true }).count(),
    0,
  );
  await page.getByLabel("Screen format", { exact: true }).selectOption("2D");
  await page.getByLabel("Showtime date", { exact: true }).fill("2026-12-06");
  assert.ok(
    await page
      .getByRole("button", { name: "Book Tickets", exact: true })
      .isDisabled(),
  );
  console.log(
    "PASS unavailable format/date disables booking and removes the booking link",
  );
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [url, selector, name] of [
      ["/", ".home-title", "home"],
      ["/movies", ".explore-heading", "explore"],
      ["/movies/movie-dune", ".detail-info h1", "details"],
      ["/about", "main h1", "about"],
    ]) {
      await open(url, selector);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        url,
      );
      await page.locator("main img").evaluateAll((images) => {
        // Test-only eager loading prevents off-screen lazy images from stalling capture.
        images.forEach((image) => {
          image.loading = "eager";
        });
        return Promise.all(images.map((image) => image.decode()));
      });
      await page.screenshot({
        path: `artifacts/phase-3.6/phase-2-4-${name}-${width}.png`,
        fullPage: true,
      });
    }
    await open("/movies", ".explore-heading");
    await expectCount(15);
    const search = page.getByRole("searchbox");
    await search.fill("  DUNE  ");
    await expectCount(1);
    await search.fill("thriller");
    await expectCount(3);
    await search.fill("");
    await page
      .getByRole("button", { name: "Coming Soon", exact: true })
      .click();
    await expectCount(5);
    await page
      .getByRole("combobox", { name: "Language", exact: true })
      .selectOption("Urdu");
    await expectCount(2);
    await page
      .getByRole("combobox", { name: "Genre", exact: true })
      .selectOption("Animation");
    await expectCount(1);
    await search.fill("wonders");
    await expectCount(1);
    await page
      .getByRole("button", { name: "Now Showing", exact: true })
      .click();
    await expectCount(0);
    assert.equal(await search.inputValue(), "wonders");
    assert.equal(
      await page
        .getByRole("combobox", { name: "Language", exact: true })
        .inputValue(),
      "Urdu",
    );
    assert.ok(
      await page
        .getByRole("heading", { name: "NO MATCHING MOVIES" })
        .isVisible(),
    );
    await page
      .getByRole("button", { name: "Clear Filters", exact: true })
      .click();
    await expectCount(15);
    await page
      .getByRole("button", { name: "Now Showing", exact: true })
      .click();
    await expectCount(10);
    console.log(
      `PASS ${width}px: four pages without overflow, search, combined filters, empty state/reset`,
    );
  }
  for (const id of ["unknown-movie", "movie-dune-invalid"]) {
    await page.goto(base + "/movies/" + id);
    await page
      .getByRole("heading", { name: "THIS SCENE IS MISSING." })
      .waitFor({ state: "visible" });
    assert.ok(
      (
        await page
          .locator('meta[name="robots"]')
          .first()
          .getAttribute("content")
      ).includes("noindex"),
    );
    assert.equal(await page.locator(".detail-info").count(), 0);
  }
  await page.goto(
    base + "/booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400",
  );
  await page
    .locator(".booking-seat:enabled")
    .first()
    .waitFor({ state: "visible" });
  console.log(
    "PASS invalid movie IDs show shared 404; the valid booking destination renders the seat map",
  );
  assert.deepEqual(errors, []);
  console.log("PASS integration complete: no browser runtime errors");
} finally {
  await browser.close();
}
