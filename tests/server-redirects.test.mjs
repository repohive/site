import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";

const tenant = "f28fca9e3c594b1991d6a20e164929a8";
const cookie = (marker) => "repohive_session=rs_" + tenant + "_" + marker + "Q".repeat(43 - marker.length);
const platform = "https://platform.repohive.stashdev.com";

async function listen(server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
}

test("site middleware redirects on the server", { timeout: 60_000 }, async () => {
  let lookups = 0;
  const core = createServer((req, res) => {
    lookups++;
    const c = req.headers.cookie ?? "";
    if (req.url === "/api/v1/auth/session" && c === cookie("member")) {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ user_id: "1b71a4db-e4d8-4a11-a4d6-87a0aea3ff01", tenant_id: "f28fca9e-3c59-4b19-91d6-a20e164929a8" }));
    } else {
      res.writeHead(401, { "content-type": "application/json" }).end("{}");
    }
  });
  const corePort = await listen(core);
  const reservation = createServer();
  const port = await listen(reservation);
  await new Promise((resolve) => reservation.close(resolve));
  const child = spawn(process.execPath, ["server.js"], {
    cwd: fileURLToPath(new URL("../.next/standalone/", import.meta.url)),
    env: { ...process.env, PORT: String(port), HOSTNAME: "127.0.0.1", API_INTERNAL_URL: "http://127.0.0.1:" + corePort, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: "ignore",
  });
  const get = (path, headers = {}) => fetch("http://127.0.0.1:" + port + path, { redirect: "manual", headers });
  try {
    for (let i = 0; ; i++) {
      try { await get("/"); break; } catch { if (i > 80) throw new Error("site did not start"); await delay(150); }
    }
    for (const [path, location] of [
      ["/login", platform + "/login"],
      ["/login?r=%2Fdashboard%2Fsetup", platform + "/login?r=%2Fdashboard%2Fsetup"],
      ["/signup", platform + "/signup"],
      ["/signup?plan=pro", platform + "/signup?plan=pro"],
    ]) {
      const res = await get(path);
      assert.equal(res.status, 307, path);
      assert.equal(res.headers.get("location"), location, path);
    }

    for (const path of ["/", "/?redirect=false", "/?r=/dashboard/runs"]) {
      const res = await get(path);
      assert.equal(res.status, 200, "anonymous " + path);
    }
    assert.equal(lookups, 0, "anonymous homepage visits never call Core");

    const signed = { Cookie: cookie("member") };
    let res = await get("/", signed);
    assert.equal(res.status, 307);
    assert.equal(res.headers.get("location"), platform + "/dashboard");
    assert.match(res.headers.get("cache-control") ?? "", /no-store/);
    res = await get("/?r=/dashboard/runs", signed);
    assert.equal(res.headers.get("location"), platform + "/dashboard/runs");
    res = await get("/?r=https://evil.test", signed);
    assert.equal(res.headers.get("location"), platform + "/dashboard");

    const before = lookups;
    res = await get("/?redirect=false", signed);
    assert.equal(res.status, 200, "opt-out stays on the homepage");
    assert.equal(lookups, before, "opt-out performs no session lookup");

    res = await get("/", { Cookie: cookie("expired") });
    assert.equal(res.status, 200, "expired cookie stays on the homepage");
    res = await get("/pricing", signed);
    assert.equal(res.status, 200);
  } finally {
    child.kill();
    core.close();
  }
});
