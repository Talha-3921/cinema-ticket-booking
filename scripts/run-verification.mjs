import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const output = path.resolve("artifacts/phase-3.6");
await mkdir(output, { recursive: true });
const unit = [
  "check-compliance.ts",
  "check-catalog.tsx",
  "check-loading.tsx",
  "check-booking-state.ts",
  "check-checkout-validation.ts",
  "check-ticket.ts",
  "check-booking-history.ts",
];
const browser = [
  "check-shared-layout.mjs",
  "check-home.mjs",
  "check-explore.mjs",
  "check-movie-details.mjs",
  "check-phase-one-pages.mjs",
  "check-seat-selection.mjs",
  "check-checkout.mjs",
  "check-confirmation.mjs",
  "check-tickets.mjs",
  "check-discovery-integration.mjs",
];
const results = [];
let server;
async function run(file) {
  const started = Date.now();
  return new Promise((resolve) => {
    const args = ["--import", "tsx", "scripts/" + file];
    const child = spawn(process.execPath, args, {
      cwd: process.cwd(),
      env: { ...process.env, TEST_BASE_URL: "http://localhost:3022" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let log = "";
    const timer = setTimeout(() => {
      log += "\nTest exceeded 240 seconds.";
      child.kill();
    }, 240000);
    for (const stream of [child.stdout, child.stderr])
      stream.on("data", (chunk) => {
        log += chunk.toString();
        process.stdout.write(`[${file}] ${chunk}`);
      });
    child.on("error", (error) => {
      log += error.message;
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      const result = {
        file,
        passed: code === 0,
        exitCode: code,
        durationMs: Date.now() - started,
        log,
      };
      results.push(result);
      resolve(result);
    });
  });
}
try {
  for (const file of unit) await run(file);
  let occupied = false;
  try {
    await fetch("http://localhost:3022", { signal: AbortSignal.timeout(750) });
    occupied = true;
  } catch {}
  if (occupied)
    throw new Error(
      "Port 3022 is already in use. Stop that process before running this production suite.",
    );
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--port", "3022"],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  let startup = "";
  server.stdout.on("data", (chunk) => {
    startup += chunk;
  });
  server.stderr.on("data", (chunk) => {
    startup += chunk;
  });
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch("http://localhost:3022", {
        signal: AbortSignal.timeout(1000),
      });
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error("Production server failed to start: " + startup);
  // Two browsers at a time keeps the suite bounded on student laptops.
  for (let i = 0; i < browser.length; i += 2)
    await Promise.all(browser.slice(i, i + 2).map((file) => run(file)));
} catch (error) {
  results.push({
    file: "verification-runner",
    passed: false,
    log: String(error),
  });
} finally {
  server?.kill();
  await writeFile(
    path.join(output, "verification-results.json"),
    JSON.stringify({ executedAt: new Date().toISOString(), results }, null, 2),
  );
}
const failures = results.filter((result) => !result.passed);
console.log(
  `Verification completed: ${results.length - failures.length}/${results.length} checks passed.`,
);
if (failures.length) {
  console.error("Failed:", failures.map((result) => result.file).join(", "));
  process.exitCode = 1;
}
