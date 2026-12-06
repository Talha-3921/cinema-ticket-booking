import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
import { safeCallback } from "../lib/auth-input.ts";

for (const value of ["//evil.invalid", "/..//evil.invalid", "/%2fevil.invalid", "/%5cevil.invalid", "https://evil.invalid", "/login?x=1"]) {
  assert.equal(safeCallback(value), "/dashboard");
}
assert.equal(safeCallback("/booking/movie-dune?showtimeId=demo"), "/booking/movie-dune?showtimeId=demo");

const base = process.env.NEWXLIST_TEST_URL ?? "http://localhost:3024";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const email = "phase1-" + randomUUID() + "@example.test";
const password = "IsolatedDemo@123";
const errors = [];
try {
  const page = await browser.newPage();
  page.on("pageerror", error => errors.push(error.message));
  const goto = path => page.goto(base + path);
  const submit = name => page.getByRole("button", { name, exact: true }).click();
  const signIn = async (account, secret) => {
    await page.getByLabel("Email address", { exact: true }).fill(account);
    await page.getByLabel("Password", { exact: true }).fill(secret);
    await submit("Sign In");
  };
  const signOut = async () => {
    await page.getByRole("button", { name: "Open account menu" }).click();
    await submit("Sign Out");
    await page.waitForURL(base + "/");
    await page.locator(".site-navbar .nav-sign-in").getByText("Sign In", { exact: true }).waitFor();
  };
  for (const path of ["/dashboard", "/dashboard/private", "/admin", "/admin/movies", "/tickets", "/my-tickets", "/checkout", "/confirmation?bookingId=demo", "/booking/movie-dune?showtimeId=demo"]) {
    await goto(path);
    assert.equal(new URL(page.url()).pathname, "/login");
    assert.equal(new URL(page.url()).searchParams.get("callbackUrl"), path);
  }
  for (const path of ["/", "/movies", "/movies/movie-dune", "/about"]) {
    await goto(path);
    assert.equal(new URL(page.url()).pathname, path);
    await page.getByRole("heading", { level: 1 }).first().waitFor();
  }
  assert.equal((await page.request.get(base + "/api/auth/session")).status(), 200);
  for (const width of [375, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 960 });
    for (const [path, heading] of [["/login", "WELCOME BACK."], ["/register", "JOIN THE EXPERIENCE."]]) {
      await goto(path);
      await page.getByRole("heading", { name: heading, exact: true }).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  console.log("PASS public routes, nine protected redirects, callback preservation, Auth.js API and four responsive widths");
  await goto("/register");
  await submit("Create Account");
  await page.getByText("Enter your full name.", { exact: true }).waitFor();
  await page.getByLabel("Full name").fill("Phase One Test");
  await page.getByLabel("Email address").fill("invalid-email");
  await page.getByLabel("Password", { exact: true }).fill("weak");
  await page.getByLabel("Confirm password", { exact: true }).fill("different");
  await submit("Create Account");
  await page.getByText("Enter a valid email address.", { exact: true }).waitFor();
  await page.getByText(/Use 8 or more characters/).waitFor();
  await page.getByText("Passwords must match.", { exact: true }).waitFor();
  await page.getByLabel("Email address").fill(email.toUpperCase());
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Show password", exact: true }).click();
  assert.equal(await page.getByLabel("Password", { exact: true }).getAttribute("type"), "text");
  await submit("Create Account");
  await page.getByText("Account created. You can now sign in.").waitFor();
  await goto("/register");
  await page.getByLabel("Full name").fill("Duplicate Test");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await submit("Create Account");
  await page.getByText("An account already uses this email address.").waitFor();
  console.log("PASS validation, visibility toggle, registration, normalization and duplicate email rejection");
  await goto("/tickets");
  await signIn(email, "WrongPassword@123");
  await page.getByText("Email or password is incorrect.").waitFor();
  await signIn(email, password);
  await page.waitForURL(base + "/tickets");
  const current = await (await page.request.get(base + "/api/auth/session")).json();
  assert.equal(current.user.role, "USER");
  assert.equal(current.user.email, email);
  assert.equal("passwordHash" in current.user, false);
  await goto("/booking/movie-dune?showtimeId=show-dune-aurora-2026-12-05-1400");
  await page.locator("button.booking-seat-available").first().click();
  await submit("Proceed to Booking");
  await page.waitForURL(url => url.pathname === "/checkout");
  await page.getByRole("button", { name: "Confirm Booking", exact: true }).waitFor();
  assert.equal(await page.getByRole("form", { name: "Customer details and mock payment" }).getByLabel("Email Address").inputValue(), email);
  await goto("/admin");
  await page.waitForURL(base + "/403");
  await page.getByRole("heading", { name: "403. ACCESS DENIED." }).waitFor();
  await goto("/admin/catalog").catch(error => {
    // A streamed redirect can replace the initial document before its load event.
    if (!String(error).includes("net::ERR_ABORTED")) throw error;
  });
  await page.waitForURL(base + "/403");
  await goto("/register");
  await page.waitForURL(base + "/dashboard");
  await page.getByRole("heading", { name: "YOUR DASHBOARD." }).waitFor();
  await signOut();
  await goto("/tickets");
  await page.waitForURL("**/login?callbackUrl=*");
  console.log("PASS wrong password, restored callback, sanitized USER session, authenticated checkout, admin denial and logout");
  await goto("/admin");
  await signIn("admin@test.com", "Admin@123");
  await page.waitForURL(base + "/admin");
  await page.getByRole("heading", { name: "ADMIN DASHBOARD.", exact: true }).waitFor();
  await signOut();
  assert.deepEqual(errors, []);
  console.log("PASS administrator session and sign-out with no browser runtime errors");
} finally {
  await browser.close();
}
