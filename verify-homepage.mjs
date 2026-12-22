import assert from "node:assert/strict";
import { chromium } from "playwright";

// Exercise the built site under its expected origins. No request leaves the runner.
const site = "https://repohive.stashdev.com";
const platform = "https://platform.repohive.stashdev.com";
const endpoint = platform + "/api/v1/auth/me";
const local = "http://127.0.0.1:4312";
const member = {
  user: { id: "11111111-1111-4111-8111-111111111111" },
  tenant: { id: "22222222-2222-4222-8222-222222222222" },
  access_token: null,
};
const path = "/dashboard/runs/run-123?label=a%2Bb&tab=one&tab=two";
const browser = await chromium.launch({ channel: "chromium" });

async function exercise(name, search, { status = 200, body = member, calls = 1, target, leave } = {}) {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    const lookups = [], navigations = [], errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await ctx.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === site) {
        const response = await ctx.request.get(local + url.pathname + url.search, {
          maxRedirects: 0,
          headers: { "accept-encoding": "identity" },
        });
        return route.fulfill({ response });
      }
      if (url.href === endpoint) {
        lookups.push([request.method(), request.headers().referer]);
        if (leave) await page.evaluate(() => history.pushState(null, "", "/#plans"));
        return route.fulfill({
          status, json: body,
          headers: { "access-control-allow-origin": site, "access-control-allow-credentials": "true" },
        });
      }
      if (request.isNavigationRequest()) {
        navigations.push(url.href);
        return route.fulfill({ contentType: "text/html", body: "<h1>Workspace fixture</h1>" });
      }
      return route.abort();
    });
    const initial = site + "/" + search;
    await page.goto(initial, { waitUntil: "commit" });
    if (target) await page.waitForURL(platform + target);
    await page.waitForLoadState("networkidle");
    await page.locator("h1").first().waitFor();
    assert.deepEqual(lookups, calls ? [["GET", undefined]] : [], name);
    assert.deepEqual(navigations, target ? [platform + target] : [], name);
    assert.equal(page.url(), target ? platform + target : leave ? site + "/#plans" : initial, name);
    assert.deepEqual(errors, [], name);
    console.log(name, "passed,", lookups.length, "session lookups");
  } finally {
    await ctx.close();
  }
}

try {
  await exercise("signed in", "?r=" + encodeURIComponent(path), { target: path });
  await exercise("legacy setup", "?next=/setup", { target: "/setup" });
  await exercise("ambiguous", "?r=/setup&r=/dashboard/repos", { target: "/dashboard" });
  await exercise("untrusted target", "?r=//other.test&next=/setup", { target: "/dashboard" });
  await exercise("opt-out", "?redirect=true&redirect=false&r=/setup", { calls: 0 });
  await exercise("anonymous", "?r=/setup", { status: 401 });
  await exercise("Core outage", "", { status: 503 });
  await exercise("invalid session", "", { body: {} });
  await exercise("service identity", "", {
    body: { ...member, user: { id: "00000000-0000-0000-0000-000000000000" } },
  });
  await exercise("navigation during lookup", "?r=/setup", { leave: true });
} finally {
  await browser.close();
}
