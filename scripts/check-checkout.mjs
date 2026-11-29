import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : "playwright"
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const base = "http://localhost:3022";
const captures = "artifacts/phase-3.6";
const runtimeErrors = [];
async function enter(width = 1920) {
  const page = await browser.newPage({ viewport: { width, height: 1080 } });
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.goto(
    base + "/booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400",
  );
  await page.locator(".booking-seat:enabled").first().waitFor();
  const ids = await page
    .locator("button.booking-seat-available")
    .evaluateAll((nodes) =>
      nodes.slice(0, 2).map((node) => node.dataset.seatId),
    );
  for (const id of ids) await page.locator(`[data-seat-id="${id}"]`).click();
  await page.getByRole("button", { name: "Proceed to Booking" }).click();
  await page.getByRole("heading", { name: "COMPLETE YOUR BOOKING" }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}
try {
  for (const width of [1920, 1280, 768, 375]) {
    const page = await enter(width);
    assert.equal(await page.title(), "Checkout | Newxlist");
    assert.equal(
      await page.locator(".checkout-layout .booking-summary").count(),
      1,
    );
    assert.equal(
      await page
        .locator(".checkout-layout .booking-summary-total output")
        .innerText(),
      "1,800 PKR",
    );
    assert.match(
      await page
        .locator(".checkout-layout .booking-summary-fields")
        .innerText(),
      /Aurora Picture House/,
    );
    assert.match(
      await page.locator(".checkout-layout .booking-quantity").innerText(),
      /2 tickets/,
    );
    assert.equal(
      await page.getByRole("heading", { name: "MORE LIKE THIS" }).count(),
      0,
    );
    const geometry = await page.evaluate(() => {
      const rect = (selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        panel: rect(".checkout-customer-panel"),
        form: rect(".checkout-form"),
        summary: rect(".checkout-layout .booking-summary"),
        name: rect(".checkout-field-box"),
        payment: rect(".payment-method-box"),
        button: rect(".checkout-submit button"),
      };
    });
    assert.equal(geometry.overflow, false, JSON.stringify(geometry));
    if (width === 1920) {
      console.log("Desktop geometry", JSON.stringify(geometry));
      assert.deepEqual(geometry.panel, {
        x: 40,
        y: 314,
        width: 1384,
        height: 686,
      });
      assert.deepEqual(geometry.form, {
        x: 72,
        y: 451,
        width: 1279,
        height: 513,
      });
      assert.equal(geometry.summary.x, 1465);
      assert.equal(geometry.summary.width, 397);
      assert.equal(geometry.summary.y, 315);
      assert.equal(geometry.summary.height, 625);
      assert.equal(geometry.name.height, 78);
      assert.equal(geometry.payment.height, 78);
      assert.equal(geometry.button.width, 258);
    }
    await page
      .getByRole("button", { name: "Confirm Booking", exact: true })
      .click();
    for (const field of ["Full Name", "Email Address", "Phone Number"])
      assert.equal(
        await page
          .getByLabel(field, { exact: true })
          .getAttribute("aria-invalid"),
        "true",
      );
    assert.equal(
      await page.locator("#checkout-payment-error").innerText(),
      "Select a mock payment method.",
    );
    assert.match(page.url(), /\/checkout$/);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      "Inline errors must not overflow",
    );
    if (width === 1920 || width === 375)
      await page.screenshot({
        path: `${captures}/checkout-errors-${width}.png`,
        fullPage: true,
      });
    await page.getByLabel("Full Name", { exact: true }).fill("Demo Student");
    await page
      .getByLabel("Email Address", { exact: true })
      .fill("invalid-email");
    await page.getByLabel("Phone Number", { exact: true }).fill("123");
    await page
      .getByRole("button", { name: "Confirm Booking", exact: true })
      .click();
    assert.equal(
      await page
        .getByLabel("Full Name", { exact: true })
        .getAttribute("aria-invalid"),
      "false",
    );
    assert.equal(
      await page
        .getByLabel("Email Address", { exact: true })
        .getAttribute("aria-invalid"),
      "true",
    );
    assert.equal(
      await page
        .getByLabel("Phone Number", { exact: true })
        .getAttribute("aria-invalid"),
      "true",
    );
    await page
      .getByLabel("Email Address", { exact: true })
      .fill("demo@example.test");
    await page.getByLabel("Phone Number", { exact: true }).fill("0300-1234567");
    assert.equal(
      await page.locator(".checkout-field .checkout-error").count(),
      0,
    );
    await page
      .locator(".payment-method-card")
      .filter({ hasText: "Card Payment" })
      .click();
    assert.equal(
      await page.getByRole("radio", { name: /Card Payment/ }).isChecked(),
      true,
    );
    await page.getByRole("radio", { name: /Card Payment/ }).focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(
      await page.getByRole("radio", { name: /Digital Wallet/ }).isChecked(),
      true,
    );
    await page.keyboard.press("ArrowLeft");
    assert.equal(await page.locator("#checkout-payment-error").count(), 0);
    await page.getByRole("heading", { name: "COMPLETE YOUR BOOKING" }).click();
    await page.locator(".checkout-customer-panel").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `${captures}/checkout-${width}.png`,
      fullPage: true,
    });
    const icons = await page
      .locator(".checkout-form img")
      .evaluateAll((images) =>
        images.map((img) => ({
          loaded: img.complete && img.naturalWidth > 0,
          width: img.getBoundingClientRect().width,
          height: img.getBoundingClientRect().height,
        })),
      );
    assert.equal(icons.length, 6);
    const dimensions = [
      [32, 32],
      [33.1804, 33.1804],
      [33.1528, 33.1528],
      [33.4849, 27.3967],
      [33.3175, 27.6098],
      [36.5289, 22.8306],
    ];
    icons.forEach((icon, index) => {
      assert.equal(icon.loaded, true);
      assert.ok(Math.abs(icon.width - dimensions[index][0]) < 0.1);
      assert.ok(Math.abs(icon.height - dimensions[index][1]) < 0.1);
    });
    assert.equal(
      await page.locator(".checkout-form input").count(),
      6,
      "Only three customer fields and three payment radios; no payment credentials",
    );
    await page.close();
    console.log(
      `PASS ${width}px: layout, no overflow, shared summary, empty/invalid submissions, corrected errors, mock payment selection`,
    );
  }
  const bookingIds = [];
  for (const [method, phone] of [
    ["Card Payment", "03001234567"],
    ["Digital Wallet", "+92 300 1234567"],
    ["Cash Payment", "00923001234567"],
  ]) {
    const page = await enter();
    await page.getByLabel("Full Name", { exact: true }).fill("Demo Student");
    await page
      .getByLabel("Email Address", { exact: true })
      .fill("demo@example.test");
    await page.getByLabel("Phone Number", { exact: true }).fill(phone);
    await page
      .locator(".payment-method-card")
      .filter({ hasText: method })
      .click();
    // Two immediate submissions exercise the synchronous lock before React rerenders.
    await page.locator(".checkout-form").evaluate((form) => {
      form.requestSubmit();
      form.requestSubmit();
    });
    await page.waitForURL("**/confirmation?bookingId=*");
    const id = new URL(page.url()).searchParams.get("bookingId");
    assert.match(
      id,
      /^booking-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    bookingIds.push(id);
    await page.locator(`.digital-ticket[data-booking-id="${id}"]`).waitFor();
    await page.close();
    console.log(
      `PASS ${method}: valid confirmation committed with a UUID and displayed on Confirmation`,
    );
  }
  assert.equal(new Set(bookingIds).size, 3);
  const page = await browser.newPage();
  await page.goto(base + "/checkout");
  await page
    .getByRole("heading", { name: "CHOOSE YOUR SEATS FIRST" })
    .waitFor();
  assert.equal(
    await page
      .getByRole("link", { name: "Browse Movies" })
      .getAttribute("href"),
    "/movies",
  );
  assert.equal(await page.locator(".checkout-form").count(), 0);
  await page.getByRole("link", { name: "Browse Movies" }).click();
  await page.waitForURL("**/movies");
  await page.close();
  assert.deepEqual(runtimeErrors, []);
  console.log(
    "PASS direct-entry recovery, three unique confirmation IDs and no browser runtime errors",
  );
} finally {
  await browser.close();
}
