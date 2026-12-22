import assert from "node:assert/strict";
import test from "node:test";
import { homepageReturnPath } from "../src/lib/homepage-return.ts";

const resolve = params => homepageReturnPath("?" + new URLSearchParams(params));

test("a single exact opt-out takes priority over all return paths", () => {
  assert.equal(homepageReturnPath("?redirect=true&redirect=false&r=/dashboard/runs"), null);
  assert.equal(resolve({ redirect: "false", next: "/setup" }), null);
  assert.equal(resolve({ redirect: "False" }), "/dashboard");
});

test("workspace queries survive a single outer decode, including setup and mobile next", () => {
  for (const r of ["/dashboard?tab=1", "/dashboard/repos", "/dashboard/runs/id-2?q=a%2Bb&k=1&k=2",
    "/dashboard/logs?q=hello+world", "/setup?step=github&from=mobile"]) {
    assert.equal(resolve({ r, next: "/dashboard/settings" }), r);
    assert.equal(resolve({ next: r }), r);
  }
});

test("ambiguous or invalid r never falls through to next", () => {
  for (const q of ["", "?r=&next=/setup", "?r=/signup&next=/setup", "?r=/setup&r=/setup",
    "?next=/setup&next=/dashboard/runs", "?r=/dashboard/runs&r=/setup&next=/setup"]) {
    assert.equal(homepageReturnPath(q), "/dashboard", q);
  }
});

test("foreign URLs, internal-only routes, malformed paths and fragments fall back to home", () => {
  for (const value of ["https://example.test", "//example.test", "/admin", "/login", "/signup",
    "/reference/uic", "/api/v1/auth/me", "/dashboarding", "/setup/", "/setup/other",
    "/dashboard//runs", "/dashboard/.", "/dashboard/../login", "/dashboard/%2e%2e/admin",
    "/dashboard/%252E%252E/login", "/dashboard/%2Fruns", "/dashboard/%5c", "/dashboard/\\",
    "/dashboard/%23", "/dashboard/%00", "/dashboard/%FF", "/dashboard/%", "/dashboard/runs?bad=%zz",
    "/dashboard/runs#x", "/dashboard/runs?test=\n", "/dashboard/runs?" + "x".repeat(8192)]) {
    assert.equal(resolve({ r: value }), "/dashboard");
    assert.equal(resolve({ next: value }), "/dashboard");
  }
});
