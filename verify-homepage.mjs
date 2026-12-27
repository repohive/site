import assert from "node:assert/strict";
import { chromium } from "playwright";

// Verify the built homepage never fires a client-side /api/v1/auth/me fetch
// (server-side middleware handles authenticated redirects via the shared session cookie).
const site = "https://repohive.stashdev.com";
const local = "http://127.0.0.1:4312";
const browser = await chromium.launch({ channel: "chromium" });

async function exercise(name, search) {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    const authCalls = [], errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await ctx.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin === site) {
        const response = await ctx.request.get(local + url.pathname + url.search, {
          maxRedirects: 0,
          headers: { "accept-encoding": "identity" },
        });
        return route.fulfill({ response });
      }
      if (url.pathname.startsWith("/api/v1/auth/")) {
        authCalls.push(url.href);
        return route.fulfill({ status: 401, json: { detail: "Unauthorized" } });
      }
      return route.abort();
    });
    const initial = site + "/" + search;
    await page.goto(initial, { waitUntil: "commit" });
    await page.waitForLoadState("networkidle");
    await page.locator("h1").first().waitFor();
    assert.deepEqual(authCalls, [], name + ": unexpected client-side auth lookup");
    assert.deepEqual(errors, [], name + ": unexpected page errors");
    console.log(name, "passed (0 client-side auth lookups)");
  } finally {
    await ctx.close();
  }
}

try {
  await exercise("anonymous homepage", "");
  await exercise("opt-out homepage", "?redirect=false");
} finally {
  await browser.close();
}
