import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chromium" });
const origins = ["http://127.0.0.1:4311", "http://127.0.0.1:4312"];
const widths = [320, 390, 1280];
const routes = ["/?redirect=false", "/pricing"];
const selector = 'button[aria-label^="Theme:"]';

async function compareSurface(origin, path, width, colorScheme) {
  const ctx = await browser.newContext({
    viewport: { width, height: 900 }, colorScheme, reducedMotion: "reduce", serviceWorkers: "block",
  });
  try {
    await ctx.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      return route.continue();
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => {
      if (m.type() === "error" && /hydrat|Minified React error/i.test(m.text())) errors.push(m.text());
    });
    page.setDefaultTimeout(8000);
    const response = await page.goto(origin + path);
    assert.equal(response.status(), 200);
    await page.locator("h1").first().waitFor();
    await page.locator(selector + ":visible").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const mark = page.locator('svg[viewBox="0 0 32 32"]:visible').first();
    await mark.waitFor();
    const visual = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const properties = Array.from(styles).filter(key => key.startsWith("--rh-")).sort();
      const heading = document.querySelector("h1");
      const h = getComputedStyle(heading);
      return {
        theme: root.dataset.theme, preference: root.dataset.themePref,
        palette: Object.fromEntries(properties.map(key => [key, styles.getPropertyValue(key)])),
        background: getComputedStyle(document.body).backgroundColor,
        heading: [heading.innerText, h.color, h.fontSize, h.fontFamily, heading.offsetWidth, heading.offsetHeight],
        viewport: [root.clientWidth, root.scrollWidth],
      };
    });
    assert.equal(visual.theme, colorScheme);
    assert.equal(visual.preference, "system");
    assert.ok(Object.keys(visual.palette).length >= 26);
    assert.equal(visual.palette["--rh-paper"].trim().toLowerCase(), colorScheme === "light" ? "#f7f5f0" : "#121210");
    const image = await mark.screenshot({ animations: "disabled" });
    const sizes = await page.evaluate(() => {
      const entries = performance.getEntriesByType("resource");
      return [".css", ".js"].map(ext => entries.filter(e => new URL(e.name).pathname.endsWith(ext))
        .reduce((total, e) => total + e.decodedBodySize, 0));
    });
    if (width === 1280) console.log(origin, path, colorScheme, "decoded CSS and JS bytes", sizes);
    if (origin === origins[1]) {
      if (path === "/pricing") {
        for (const [name, limit] of [["Cloud Team", "9,999"], ["Cloud Enterprise", "99,999"]]) {
          const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name, exact: true }) });
          await card.getByText("Up to " + limit + " active repositories, private and public", { exact: true }).waitFor();
        }
        const enterprise = page.getByRole("article").filter({ hasText: "Cloud Enterprise" });
        await enterprise.getByText("50 concurrent runs", { exact: true }).waitFor();
        await enterprise.getByText("20,000 sandbox minutes / month", { exact: true }).waitFor();
        for (const [name, hint] of [["Cloud Pro", "pro"], ["Cloud Team", "team"]]) {
          const card = page.getByRole("article").filter({ hasText: name });
          const link = card.getByRole("link", { name: "Start on Cloud Free", exact: true });
          const url = new URL(await link.getAttribute("href"), origin);
          assert.equal(url.pathname, "/signup");
          assert.deepEqual([...url.searchParams], [["plan", hint]]);
        }
        await page.getByText("Unlimited repositories on your own infrastructure", { exact: true }).waitFor();
      }
      const button = page.locator(selector + ":visible").first();
      await button.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(selector => {
        const buttons = [...document.querySelectorAll(selector)];
        return document.documentElement.dataset.themePref === "light" && buttons.length &&
          buttons.every(b => b.getAttribute("aria-label") === "Theme: light. Switch to dark");
      }, selector);
      await page.setViewportSize({ width: width < 768 ? 1280 : 390, height: 900 });
      await page.getByRole("button", { name: "Theme: light. Switch to dark" }).first().click();
      await page.waitForFunction(() => document.documentElement.dataset.themePref === "dark");
      assert.equal(await page.evaluate(() => localStorage.getItem("repohive-theme")), "dark");
    }
    assert.deepEqual(errors, []);
    return { visual, image };
  } finally {
    await ctx.close();
  }
}

try {
  for (const path of routes) {
    for (const width of widths) {
      for (const scheme of ["light", "dark"]) {
        const [base, candidate] = await Promise.all(origins.map(url => compareSurface(url, path, width, scheme)));
        assert.deepEqual(candidate.visual, base.visual);
        assert.ok(candidate.image.equals(base.image), "BrandMark pixels differ");
        console.log("Design parity passed", path, width, scheme);
      }
    }
  }
} finally {
  await browser.close();
}
