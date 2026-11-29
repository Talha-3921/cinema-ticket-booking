import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

// Run against a production server: node scripts/check-shared-layout.mjs <playwright entry>.
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const width of [375, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://localhost:3022");
    await page.evaluate(() => document.fonts.ready);
    const geometry = await page.evaluate(() => {
      const bounds = (selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          right: rect.right,
          bottom: rect.bottom,
        };
      };
      return {
        viewport: innerWidth,
        scroll: document.documentElement.scrollWidth,
        logo: bounds(".brand-link"),
        capsule: bounds(".nav-capsule"),
        controls: bounds(".nav-controls"),
      };
    });
    assert.equal(geometry.scroll, width, "No horizontal overflow");
    const alignment = await page.evaluate(() => {
      const center = (node) => {
        const r = node.getBoundingClientRect();
        return r.y + r.height / 2;
      };
      return {
        controls: [...document.querySelectorAll(".nav-controls > *")].map(
          center,
        ),
        location: [
          ...document.querySelectorAll(
            ".nav-location > img, .nav-location select",
          ),
        ].map(center),
      };
    });
    for (const centers of [alignment.controls, alignment.location])
      assert.ok(
        Math.max(...centers) - Math.min(...centers) < 1,
        "Navbar controls and location contents share a vertical center",
      );
    for (const item of [geometry.logo, geometry.capsule, geometry.controls]) {
      assert.ok(
        item.x >= 0 && item.right <= width,
        "Navbar remains within viewport",
      );
    }
    const boxes = [geometry.logo, geometry.capsule, geometry.controls];
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i],
          b = boxes[j];
        assert.ok(
          a.right <= b.x ||
            b.right <= a.x ||
            a.bottom <= b.y ||
            b.bottom <= a.y,
          "Navbar groups do not overlap",
        );
      }
    assert.equal(geometry.capsule.width, 308);
    assert.equal(geometry.capsule.height, 51);
    assert.equal(
      await page
        .locator('nav[aria-label="Main navigation"] [aria-current="page"]')
        .getAttribute("href"),
      "/",
    );
    await page
      .getByRole("button", { name: "Use light theme", exact: true })
      .click();
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    await page
      .getByRole("button", { name: "Use original dark theme", exact: true })
      .click();
    await page.getByRole("combobox").selectOption("Karachi");
    assert.equal(await page.getByRole("combobox").inputValue(), "Karachi");
    await page
      .getByRole("button", { name: "Sign in to demo account", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Open demo profile", exact: true })
      .click();
    assert.ok(
      await page.getByText("Demo student", { exact: true }).isVisible(),
    );
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    assert.ok(
      await page
        .getByRole("button", { name: "Sign in to demo account", exact: true })
        .isVisible(),
    );
    const images = await page
      .locator(".site-navbar img, .site-footer img")
      .evaluateAll((elements) =>
        elements.every((image) => image.complete && image.naturalWidth > 0),
      );
    assert.ok(images, "All navbar and footer images load");
    await page.screenshot({
      path: `artifacts/phase-3.6/phase-1-2-layout-${width}.png`,
      fullPage: true,
    });
    console.log(
      `PASS ${width}px: bounds, overlap, active Home, images, theme, location, demo account`,
    );
  }
  assert.deepEqual(errors, [], "No browser runtime errors");
} finally {
  await browser.close();
}
