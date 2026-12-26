"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Decorative + interactive hero background: a living repo topology (branch
 * tracks, commit nodes, issue/PR docking stations, flowing diff/test packets)
 * patrolled by five distinct maintenance bot units (triage, fix, review,
 * rebase, bump-deps).
 *
 * Progressive enhancement:
 *  - The server renders a static inline SVG of the same topology and bots, so
 *    first paint, crawlers and no-JS clients see the background with zero CLS.
 *  - After hydration, when the browser is idle and the user has not requested
 *    reduced motion, a <canvas> fades in over the SVG and runs the simulation.
 *  - Pointer/touch aware: visors track the cursor, nearby nodes show telemetry.
 *  - Click/tap on empty hero space (never on links, buttons or the hive card)
 *    dispatches the nearest idle bot to scan and resolve that spot.
 *  - Clicking/tapping a bot selects it: its route and linked nodes light up.
 *  - Colors come from the theme CSS variables (--rh-*) and refresh on theme change.
 */

type Role = "triage" | "fix" | "review" | "rebase" | "bump";
type Tone = "accent" | "ok" | "warn" | "info" | "ink";

const ROLES: { role: Role; name: string; tone: Tone; work: string; done: string; cmd: string }[] = [
  { role: "triage", name: "triage", tone: "info", work: "scanning", done: "labeled", cmd: "/triage" },
  { role: "fix", name: "fix", tone: "accent", work: "patching diff", done: "opening PR", cmd: "/fix" },
  { role: "review", name: "review", tone: "ok", work: "reviewing", done: "tests ✓", cmd: "/review" },
  { role: "rebase", name: "rebase", tone: "warn", work: "rebasing", done: "rebased ✓", cmd: "/rebase" },
  { role: "bump", name: "bump-deps", tone: "ink", work: "bumping deps", done: "lockfile ✓", cmd: "/bump" },
];

const VW = 1200;
const VH = 640;

// ---------------------------------------------------------------- topology
type Lane = { id: string; name: string; y: number; x0: number; x1: number; tone: Tone; branchFrom?: { lane: number; x: number }; mergeTo?: { lane: number; x: number } };

const LANES: Lane[] = [
  { id: "main", name: "main", y: 330, x0: 40, x1: 1170, tone: "ink" },
  { id: "feat", name: "feat/quota-lock", y: 170, x0: 330, x1: 900, tone: "accent", branchFrom: { lane: 0, x: 250 }, mergeTo: { lane: 0, x: 980 } },
  { id: "deps", name: "deps/next-16", y: 500, x0: 420, x1: 1010, tone: "ok", branchFrom: { lane: 0, x: 340 }, mergeTo: { lane: 0, x: 1090 } },
  { id: "fixb", name: "fix/session", y: 92, x0: 760, x1: 1120, tone: "warn", branchFrom: { lane: 1, x: 690 } },
];

type GNode = { x: number; y: number; lane: number; kind: "commit" | "issue" | "pr" | "ci"; label: string };

const GNODES: GNode[] = (() => {
  const out: GNode[] = [];
  const commits: [number, number[]][] = [
    [0, [90, 180, 250, 340, 470, 600, 720, 860, 980, 1090]],
    [1, [400, 500, 610, 720, 830]],
    [2, [490, 600, 720, 840, 950]],
    [3, [820, 930, 1040]],
  ];
  for (const [lane, xs] of commits) for (const x of xs) out.push({ x, y: LANES[lane].y, lane, kind: "commit", label: "" });
  out.push({ x: 130, y: 170, lane: -1, kind: "issue", label: "issue #42" });
  out.push({ x: 150, y: 520, lane: -1, kind: "issue", label: "issue #57" });
  out.push({ x: 1060, y: 180, lane: 1, kind: "pr", label: "PR #418" });
  out.push({ x: 1120, y: 92, lane: 3, kind: "pr", label: "PR #421" });
  out.push({ x: 640, y: 600, lane: -1, kind: "ci", label: "CI · sandbox" });
  return out;
})();

// Links from docking stations to the graph.
const DOCK_LINKS: [number, number][] = (() => {
  const links: [number, number][] = [];
  const idx = (pred: (n: GNode) => boolean) => GNODES.findIndex(pred);
  const issue42 = idx((n) => n.label === "issue #42");
  const issue57 = idx((n) => n.label === "issue #57");
  const ci = idx((n) => n.kind === "ci");
  links.push([issue42, idx((n) => n.lane === 0 && n.x === 180)]);
  links.push([issue57, idx((n) => n.lane === 0 && n.x === 180)]);
  links.push([ci, idx((n) => n.lane === 2 && n.x === 600)]);
  links.push([ci, idx((n) => n.lane === 0 && n.x === 600)]);
  return links;
})();

// ---------------------------------------------------------------- static SVG
function HexPath({ x, y, r }: { x: number; y: number; r: number }) {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (Math.PI / 3) * i;
    pts.push((x + Math.cos(a) * r).toFixed(1) + "," + (y + Math.sin(a) * r * 0.92).toFixed(1));
  }
  return <polygon points={pts.join(" ")} />;
}

const STATIC_BOTS: { x: number; y: number; role: number }[] = [
  { x: 640, y: 262, role: 0 },
  { x: 560, y: 120, role: 1 },
  { x: 1060, y: 262, role: 2 },
  { x: 790, y: 440, role: 3 },
  { x: 1090, y: 575, role: 4 },
];

function toneVar(t: Tone) {
  return t === "accent" ? "var(--rh-accent)" : t === "ok" ? "var(--rh-ok)" : t === "warn" ? "var(--rh-warn)" : t === "info" ? "var(--rh-info)" : "var(--rh-ink-soft)";
}

function StaticScene() {
  return (
    <svg
      viewBox={"0 0 " + VW + " " + VH}
      preserveAspectRatio="none"
      className="hero-mesh-static absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" strokeWidth="1.4">
        {LANES.map((l) => (
          <g key={l.id} stroke={toneVar(l.tone)} opacity="0.55">
            <line x1={l.x0} y1={l.y} x2={l.x1} y2={l.y} />
            {l.branchFrom && (
              <path d={"M " + l.branchFrom.x + " " + LANES[l.branchFrom.lane].y + " C " + (l.branchFrom.x + 50) + " " + LANES[l.branchFrom.lane].y + " " + (l.x0 - 50) + " " + l.y + " " + l.x0 + " " + l.y} />
            )}
            {l.mergeTo && (
              <path d={"M " + l.x1 + " " + l.y + " C " + (l.x1 + 40) + " " + l.y + " " + (l.mergeTo.x - 40) + " " + LANES[l.mergeTo.lane].y + " " + l.mergeTo.x + " " + LANES[l.mergeTo.lane].y} />
            )}
          </g>
        ))}
        <g stroke="var(--rh-line-strong)" strokeDasharray="3 5">
          {DOCK_LINKS.map(([a, b], i) => (
            <line key={i} x1={GNODES[a].x} y1={GNODES[a].y} x2={GNODES[b].x} y2={GNODES[b].y} />
          ))}
        </g>
      </g>
      {GNODES.map((n, i) =>
        n.kind === "commit" ? (
          <circle key={i} cx={n.x} cy={n.y} r="4.5" fill="var(--rh-paper)" stroke={toneVar(LANES[n.lane].tone)} strokeWidth="1.6" opacity="0.8" />
        ) : n.kind === "issue" ? (
          <g key={i} opacity="0.85">
            <circle cx={n.x} cy={n.y} r="9" fill="var(--rh-surface)" stroke="var(--rh-ok)" strokeWidth="1.6" />
            <circle cx={n.x} cy={n.y} r="2.5" fill="var(--rh-ok)" />
          </g>
        ) : n.kind === "pr" ? (
          <g key={i} opacity="0.85">
            <rect x={n.x - 11} y={n.y - 9} width="22" height="18" rx="4" fill="var(--rh-surface)" stroke="var(--rh-accent)" strokeWidth="1.6" />
            <circle cx={n.x - 4} cy={n.y - 3} r="2" fill="var(--rh-accent)" />
            <circle cx={n.x + 4} cy={n.y + 3} r="2" fill="var(--rh-accent)" />
          </g>
        ) : (
          <rect key={i} x={n.x - 10} y={n.y - 10} width="20" height="20" rx="3" transform={"rotate(45 " + n.x + " " + n.y + ")"} fill="var(--rh-surface)" stroke="var(--rh-info)" strokeWidth="1.6" opacity="0.85" />
        ),
      )}
      {STATIC_BOTS.map((b, i) => {
        const tone = toneVar(ROLES[b.role].tone);
        return (
          <g key={i} opacity="0.9">
            <g fill="var(--rh-surface)" stroke={tone} strokeWidth="1.6">
              <HexPath x={b.x} y={b.y} r={17} />
            </g>
            <rect x={b.x - 10} y={b.y - 5} width="20" height="8" rx="4" fill="var(--rh-contrast)" />
            <circle cx={b.x - 4} cy={b.y - 1} r="1.8" fill={tone} />
            <circle cx={b.x + 4} cy={b.y - 1} r="1.8" fill={tone} />
            <line x1={b.x} y1={b.y - 15} x2={b.x} y2={b.y - 22} stroke={tone} strokeWidth="1.2" />
            <circle cx={b.x} cy={b.y - 23.5} r="1.8" fill={tone} />
          </g>
        );
      })}
    </svg>
  );
}

export function HeroMeshBackground() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = w.requestIdleCallback
      ? w.requestIdleCallback(() => { if (!cancelled) cleanup = mount(); }, { timeout: 1500 })
      : window.setTimeout(() => { if (!cancelled) cleanup = mount(); }, 200);
    return () => {
      cancelled = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function mount(): (() => void) | undefined {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const section = wrap?.parentElement;
    if (!wrap || !canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    let width = 0;
    let height = 0;
    let scale = 1; // scene scale (bots shrink on small screens)
    let last = 0;
    let clock = 0;

    type Colors = { line: string; lineStrong: string; ink: string; inkSoft: string; muted: string; accent: string; ok: string; warn: string; info: string; surface: string; paper: string; contrast: string; contrastFg: string; dark: boolean };
    let C: Colors = { line: "#ddd8cc", lineStrong: "#c6bfb0", ink: "#141413", inkSoft: "#3a3934", muted: "#52514c", accent: "#c23e1b", ok: "#0f766e", warn: "#b45309", info: "#0369a1", surface: "#fff", paper: "#f7f5f0", contrast: "#181816", contrastFg: "#f7f5f0", dark: false };
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const v = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
      C = {
        line: v("--rh-line", "#ddd8cc"),
        lineStrong: v("--rh-line-strong", "#c6bfb0"),
        ink: v("--rh-ink", "#141413"),
        inkSoft: v("--rh-ink-soft", "#3a3934"),
        muted: v("--rh-muted", "#52514c"),
        accent: v("--rh-accent", "#c23e1b"),
        ok: v("--rh-ok", "#0f766e"),
        warn: v("--rh-warn", "#b45309"),
        info: v("--rh-info", "#0369a1"),
        surface: v("--rh-surface", "#ffffff"),
        paper: v("--rh-paper", "#f7f5f0"),
        contrast: v("--rh-contrast", "#181816"),
        contrastFg: v("--rh-contrast-fg", "#f7f5f0"),
        dark: document.documentElement.getAttribute("data-theme") === "dark",
      };
    };
    readColors();
    const tone = (t: Tone) => (t === "accent" ? C.accent : t === "ok" ? C.ok : t === "warn" ? C.warn : t === "info" ? C.info : C.inkSoft);

    const mono = getComputedStyle(document.body).getPropertyValue("--font-mono").trim() || "ui-monospace, monospace";

    // Map design coords (VW x VH) onto the canvas with "slice" behaviour, like the SVG.
    let kx = 1, ky = 1, ox = 0, oy = 0;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // slice on wide layouts; on tall/narrow (stacked mobile) layouts fit the
      // whole topology to the section so lanes and bots are not cropped away
      if (height / width > 1.15) {
        kx = width / VW;
        ky = height / VH;
        ox = 0;
        oy = 0;
      } else {
        const k = Math.max(width / VW, height / VH);
        kx = k;
        ky = k;
        ox = (width - VW * k) / 2;
        oy = (height - VH * k) / 2;
      }
      scale = width < 640 ? 0.95 : width < 1024 ? 1.05 : 1.2;
    };
    resize();
    const X = (x: number) => ox + x * kx;
    const Y = (y: number) => oy + y * ky;

    // ---------------------------------------------------------- simulation state
    type Trail = { x: number; y: number; a: number };
    type Bot = {
      role: number;
      x: number; y: number; // design coords
      vx: number; vy: number;
      heading: number;
      look: number; // visor offset -1..1
      lookY: number;
      lane: number;
      dir: 1 | -1;
      speed: number;
      state: "patrol" | "fly" | "scan" | "return";
      tx: number; ty: number;
      targetNode: number; // index in nodes[] or -1
      timer: number;
      status: string;
      statusTone: Tone;
      statusUntil: number;
      selected: boolean;
      hover: boolean;
      boost: number;
      trail: Trail[];
      phase: number;
      bob: number;
      home: number; // preferred lane y offset
    };

    const bots: Bot[] = ROLES.map((r, i) => {
      const lane = [0, 1, 2, 3, 0][i];
      const L = LANES[lane];
      const x = L.x0 + (L.x1 - L.x0) * [0.18, 0.35, 0.55, 0.4, 0.8][i];
      return {
        role: i, x, y: L.y - 46, vx: 0, vy: 0, heading: 0, look: 0, lookY: 0,
        lane, dir: i % 2 ? -1 : 1, speed: 34 + i * 5, state: "patrol",
        tx: x, ty: L.y, targetNode: -1, timer: 0, status: "", statusTone: r.tone, statusUntil: 0,
        selected: false, hover: false, boost: 0, trail: [], phase: i * 1.3, bob: 0, home: -46 - (i % 2) * 8,
      };
    });

    type LiveNode = GNode & { glow: number; pulse: number; resolved: number };
    const nodes: LiveNode[] = GNODES.map((n) => ({ ...n, glow: 0, pulse: 0, resolved: 0 }));

    type Packet = { lane: number; t: number; speed: number; kind: "diff" | "test" };
    const packets: Packet[] = [
      { lane: 0, t: 0.1, speed: 0.05, kind: "diff" },
      { lane: 0, t: 0.55, speed: 0.045, kind: "test" },
      { lane: 1, t: 0.3, speed: 0.09, kind: "diff" },
      { lane: 2, t: 0.6, speed: 0.08, kind: "test" },
      { lane: 3, t: 0.2, speed: 0.12, kind: "diff" },
    ];

    type Ripple = { x: number; y: number; r: number; life: number; tone: Tone; label?: string };
    const ripples: Ripple[] = [];
    type Beam = { bot: number; x: number; y: number; life: number };
    const beams: Beam[] = [];

    const pointer = { x: -9999, y: -9999, dx: -9999, dy: -9999, active: false };
    let selectedBot = -1;
    let hoveredBot = -1;
    let autoTimer = 3.5;

    const toDesign = (cx: number, cy: number) => ({ x: (cx - ox) / kx, y: (cy - oy) / ky });

    const nearestNode = (x: number, y: number) => {
      let best = -1, bd = Infinity;
      nodes.forEach((n, i) => {
        const d = Math.hypot(n.x - x, (n.y - y) * 1.2);
        if (d < bd) { bd = d; best = i; }
      });
      return { index: best, dist: bd };
    };

    const dispatch = (x: number, y: number, preferRole?: number) => {
      const near = nearestNode(x, y);
      const snap = near.dist < 70;
      const tx = snap ? nodes[near.index].x : x;
      const ty = snap ? nodes[near.index].y : y;
      let pick = -1, bd = Infinity;
      bots.forEach((b, i) => {
        if (b.state !== "patrol" && b.state !== "return") return;
        const d = Math.hypot(b.x - tx, b.y - ty) * (preferRole !== undefined && preferRole !== i ? 1.6 : 1);
        if (d < bd) { bd = d; pick = i; }
      });
      if (pick < 0) {
        // all busy: reuse the one that has been scanning longest
        pick = bots.findIndex((b) => b.state === "scan");
        if (pick < 0) return;
      }
      const b = bots[pick];
      const R = ROLES[b.role];
      b.state = "fly";
      b.tx = tx;
      b.ty = ty - 34;
      b.targetNode = snap ? near.index : -1;
      const label = snap ? nodes[near.index].label : "";
      ripples.push({ x: tx, y: ty, r: 4, life: 1, tone: R.tone, label: R.cmd + (label ? " " + label.replace(/^(issue|PR) /, "") : "") });
      b.status = R.cmd + " queued";
      b.statusTone = R.tone;
      b.statusUntil = clock + 1.2;
      if (snap) nodes[near.index].pulse = 1;
    };

    const autoTask = () => {
      const candidates = nodes.map((n, i) => i).filter((i) => nodes[i].kind !== "commit" || Math.random() > 0.5);
      const i = candidates[Math.floor(Math.random() * candidates.length)];
      const n = nodes[i];
      // keep autonomous work away from the headline column on wide screens
      if (width >= 1024 && X(n.x) < width * 0.42) { autoTimer = 1.5; return; }
      dispatch(n.x, n.y);
    };

    // ---------------------------------------------------------- update
    const update = (dt: number) => {
      clock += dt;
      autoTimer -= dt;
      if (autoTimer <= 0) {
        autoTask();
        autoTimer = 6 + Math.random() * 4;
      }

      for (const p of packets) {
        p.t += p.speed * dt;
        if (p.t > 1) p.t -= 1;
      }
      for (const n of nodes) {
        n.glow += (0 - n.glow) * Math.min(1, dt * 3);
        n.pulse = Math.max(0, n.pulse - dt * 0.8);
        n.resolved = Math.max(0, n.resolved - dt * 0.35);
      }
      if (pointer.active) {
        const d = toDesign(pointer.dx, pointer.dy);
        for (const n of nodes) {
          const dist = Math.hypot(X(n.x) - pointer.dx, Y(n.y) - pointer.dy);
          if (dist < 130) n.glow = Math.max(n.glow, 1 - dist / 130);
        }
        void d;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life -= dt * 0.7;
        r.r += dt * 46;
        if (r.life <= 0) ripples.splice(i, 1);
      }
      for (let i = beams.length - 1; i >= 0; i--) {
        beams[i].life -= dt;
        if (beams[i].life <= 0) beams.splice(i, 1);
      }

      bots.forEach((b, i) => {
        const L = LANES[b.lane];
        b.boost = Math.max(0, b.boost - dt * 0.6);
        b.bob = Math.sin(clock * 1.8 + b.phase) * 3;
        const px = b.x, py = b.y;

        if (b.state === "patrol" || b.state === "return") {
          // follow lane, hovering above the track
          let tx = b.x + b.dir * b.speed * (1 + b.boost * 1.5) * dt * 1.6;
          if (tx > L.x1 - 10) { b.dir = -1; tx = L.x1 - 10; }
          if (tx < L.x0 + 10) { b.dir = 1; tx = L.x0 + 10; }
          const ty = L.y + b.home + b.bob;
          b.x += (tx - b.x) * Math.min(1, dt * 6);
          b.y += (ty - b.y) * Math.min(1, dt * 3);
          // occasional autonomous scan of a commit below
          b.timer -= dt;
          if (b.state === "patrol" && b.timer <= 0) {
            b.timer = 5 + Math.random() * 6;
            const below = nodes.findIndex((n) => n.lane === b.lane && Math.abs(n.x - b.x) < 30);
            if (below >= 0 && !(width >= 1024 && X(b.x) < width * 0.4)) {
              b.state = "scan";
              b.targetNode = below;
              b.timer = 1.6;
              beams.push({ bot: i, x: nodes[below].x, y: nodes[below].y, life: 1.6 });
              const R = ROLES[b.role];
              b.status = R.work + (nodes[below].label ? " " + nodes[below].label : "");
              b.statusTone = R.tone;
              b.statusUntil = clock + 1.8;
            }
          }
          if (b.state === "return" && Math.abs(b.y - (L.y + b.home)) < 6) b.state = "patrol";
        } else if (b.state === "fly") {
          const dx = b.tx - b.x, dy = b.ty + b.bob * 0.5 - b.y;
          const d = Math.hypot(dx, dy);
          const sp = 230 + b.boost * 80;
          if (d < 6) {
            b.state = "scan";
            b.timer = 2.0;
            const R = ROLES[b.role];
            const label = b.targetNode >= 0 ? nodes[b.targetNode].label : "";
            b.status = R.work + (label ? " " + label.replace(/^(issue|PR) /, "") : " target");
            b.statusTone = R.tone;
            b.statusUntil = clock + 2.2;
            beams.push({ bot: i, x: b.targetNode >= 0 ? nodes[b.targetNode].x : b.tx, y: b.targetNode >= 0 ? nodes[b.targetNode].y : b.ty + 34, life: 2.0 });
          } else {
            const step = Math.min(d, sp * dt * Math.min(1, 0.35 + d / 160));
            b.x += (dx / d) * step;
            b.y += (dy / d) * step;
          }
        } else if (b.state === "scan") {
          b.timer -= dt;
          b.x += Math.sin(clock * 3 + b.phase) * 6 * dt;
          b.y += (b.bob * 0.3) * dt;
          if (b.targetNode >= 0) nodes[b.targetNode].glow = 1;
          if (b.timer <= 0) {
            const R = ROLES[b.role];
            const nx = b.targetNode >= 0 ? nodes[b.targetNode].x : b.x;
            const ny = b.targetNode >= 0 ? nodes[b.targetNode].y : b.y + 34;
            if (b.targetNode >= 0) nodes[b.targetNode].resolved = 1;
            ripples.push({ x: nx, y: ny, r: 6, life: 1, tone: "ok" });
            b.status = R.done;
            b.statusTone = "ok";
            b.statusUntil = clock + 2.2;
            b.state = "return";
            b.targetNode = -1;
          }
        }

        b.vx = (b.x - px) / Math.max(dt, 1e-3);
        b.vy = (b.y - py) / Math.max(dt, 1e-3);
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 4) {
          const target = Math.atan2(b.vy, b.vx);
          let diff = target - b.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          b.heading += diff * Math.min(1, dt * 5);
        }

        // visor look: toward pointer if active, otherwise along heading / scan target
        let lx = Math.cos(b.heading) * (b.dir < 0 && sp <= 4 ? -1 : 1) * 0.6;
        let ly = 0;
        if (b.state === "scan" && b.targetNode >= 0) {
          lx = (nodes[b.targetNode].x - b.x) / 40;
          ly = 0.8;
        }
        if (pointer.active) {
          const d = toDesign(pointer.dx, pointer.dy);
          const ddx = d.x - b.x, ddy = d.y - b.y;
          const dist = Math.hypot(ddx, ddy);
          if (dist < 420) {
            lx = ddx / Math.max(dist, 30);
            ly = ddy / Math.max(dist, 30);
          }
        }
        b.look += (Math.max(-1, Math.min(1, lx)) - b.look) * Math.min(1, dt * 6);
        b.lookY += (Math.max(-1, Math.min(1, ly)) - b.lookY) * Math.min(1, dt * 6);

        // trail
        if (sp > 12) b.trail.unshift({ x: b.x, y: b.y, a: Math.min(1, sp / 160) });
        for (const t of b.trail) t.a -= dt * 1.6;
        b.trail = b.trail.filter((t) => t.a > 0).slice(0, 22);
      });
    };

    // ---------------------------------------------------------- drawing helpers
    const hexPath = (x: number, y: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + (Math.PI / 3) * i;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r * 0.92;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const drawLane = (l: Lane) => {
      ctx.strokeStyle = tone(l.tone);
      ctx.lineWidth = l.id === "main" ? 1.6 : 1.3;
      ctx.globalAlpha = C.dark ? 0.55 : 0.45;
      ctx.beginPath();
      ctx.moveTo(X(l.x0), Y(l.y));
      ctx.lineTo(X(l.x1), Y(l.y));
      ctx.stroke();
      if (l.branchFrom) {
        const from = LANES[l.branchFrom.lane];
        ctx.beginPath();
        ctx.moveTo(X(l.branchFrom.x), Y(from.y));
        ctx.bezierCurveTo(X(l.branchFrom.x + 50), Y(from.y), X(l.x0 - 50), Y(l.y), X(l.x0), Y(l.y));
        ctx.stroke();
      }
      if (l.mergeTo) {
        const to = LANES[l.mergeTo.lane];
        ctx.beginPath();
        ctx.moveTo(X(l.x1), Y(l.y));
        ctx.bezierCurveTo(X(l.x1 + 40), Y(l.y), X(l.mergeTo.x - 40), Y(to.y), X(l.mergeTo.x), Y(to.y));
        ctx.stroke();
      }
      // lane label
      if (width >= 640) {
        ctx.globalAlpha = C.dark ? 0.6 : 0.55;
        ctx.fillStyle = tone(l.tone);
        ctx.font = "500 10px " + mono;
        ctx.textAlign = "left";
        ctx.fillText(l.name, X(l.x0) + 2, Y(l.y) + 16);
      }
    };

    const drawPacket = (p: Packet) => {
      const l = LANES[p.lane];
      const x = X(l.x0 + (l.x1 - l.x0) * p.t);
      const y = Y(l.y);
      const col = p.kind === "diff" ? C.accent : C.ok;
      const g = ctx.createLinearGradient(x - 26 * kx, y, x, y);
      g.addColorStop(0, "transparent");
      g.addColorStop(1, col);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = g;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 26 * kx, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = col;
      roundRect(x - 4, y - 2.5, 8, 5, 2);
      ctx.fill();
    };

    const drawNode = (n: LiveNode, i: number) => {
      const x = X(n.x), y = Y(n.y);
      const lit = Math.max(n.glow, n.pulse);
      const linked = selectedBot >= 0 && bots[selectedBot].targetNode === i;
      if (lit > 0.02 || n.resolved > 0 || linked) {
        const rr = 14 + lit * 10 + (1 - n.resolved) * 0;
        ctx.globalAlpha = 0.18 * Math.max(lit, n.resolved, linked ? 0.8 : 0);
        ctx.fillStyle = n.resolved > 0 ? C.ok : C.accent;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.fill();
      }
      if (n.kind === "commit") {
        const lt = tone(LANES[n.lane].tone);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = C.paper;
        ctx.strokeStyle = n.resolved > 0 ? C.ok : lt;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, y, 4.5 + lit * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (n.resolved > 0) {
          ctx.globalAlpha = n.resolved;
          ctx.strokeStyle = C.ok;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x - 2.4, y);
          ctx.lineTo(x - 0.6, y + 1.8);
          ctx.lineTo(x + 2.6, y - 1.8);
          ctx.stroke();
        }
      } else if (n.kind === "issue") {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = C.surface;
        ctx.strokeStyle = n.resolved > 0.2 ? C.ok : C.ok;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = C.ok;
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (n.kind === "pr") {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = C.surface;
        ctx.strokeStyle = n.resolved > 0.2 ? C.ok : C.accent;
        ctx.lineWidth = 1.6;
        roundRect(x - 11, y - 9, 22, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = n.resolved > 0.2 ? C.ok : C.accent;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x - 4, y - 3.5, 2, 0, Math.PI * 2);
        ctx.moveTo(x - 4, y - 1.5);
        ctx.lineTo(x - 4, y + 5);
        ctx.moveTo(x + 4, y + 1.5);
        ctx.lineTo(x + 4, y - 3);
        ctx.quadraticCurveTo(x + 4, y - 5, x + 1, y - 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + 4, y + 3.5, 2, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.globalAlpha = 0.95;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = C.surface;
        ctx.strokeStyle = C.info;
        ctx.lineWidth = 1.6;
        roundRect(-9, -9, 18, 18, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = C.info;
        ctx.font = "600 8px " + mono;
        ctx.textAlign = "center";
        ctx.fillText("CI", x, y + 3);
      }

      // telemetry label near pointer / resolved
      const showLabel = n.label && (lit > 0.25 || n.resolved > 0.05 || linked);
      if ((showLabel && (!inTextZone(x, y) || lit > 0.25)) || (n.label && width >= 1024 && n.kind !== "commit" && !inTextZone(x, y))) {
        const a = showLabel ? Math.max(lit, n.resolved, linked ? 1 : 0) : 0.55;
        ctx.globalAlpha = Math.min(1, a);
        ctx.font = "500 10px " + mono;
        ctx.textAlign = "center";
        const text = n.resolved > 0.05 ? n.label + " ✓" : n.label;
        const w = ctx.measureText(text).width + 10;
        const ly = y - 16;
        ctx.fillStyle = C.surface;
        roundRect(x - w / 2, ly - 9, w, 14, 3);
        ctx.fill();
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = n.resolved > 0.05 ? C.ok : C.inkSoft;
        ctx.fillText(text, x, ly + 1.5);
      }
    };

    let AF = 1;
    const textFade = (sx: number, sy: number) => {
      if (width >= 1024) {
        const t = Math.max(0, Math.min(1, (width * 0.5 - sx) / (width * 0.12)));
        return 1 - t * 0.62;
      }
      const t = Math.max(0, Math.min(1, (height * 0.66 - sy) / (height * 0.12)));
      return 1 - t * 0.62;
    };

    const drawBot = (b: Bot, i: number) => {
      AF = textFade(X(b.x), Y(b.y));
      const R = ROLES[b.role];
      const col = tone(R.tone);
      const s = scale;
      const x = X(b.x), y = Y(b.y);
      const highlight = b.selected || b.hover;

      // ion wake
      if (b.trail.length > 1) {
        for (let k = b.trail.length - 1; k > 0; k--) {
          const a = b.trail[k], c = b.trail[k - 1];
          ctx.globalAlpha = (a.a * 0.35 * (1 - k / b.trail.length)) * AF;
          ctx.strokeStyle = col;
          ctx.lineWidth = (5 - (k / b.trail.length) * 4) * s;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(X(a.x), Y(a.y) + 12 * s);
          ctx.lineTo(X(c.x), Y(c.y) + 12 * s);
          ctx.stroke();
        }
      }

      // route highlight when selected/hovered
      if (highlight) {
        const L = LANES[b.lane];
        ctx.globalAlpha = (0.7) * AF;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -clock * 30;
        ctx.beginPath();
        ctx.moveTo(X(L.x0), Y(L.y));
        ctx.lineTo(X(L.x1), Y(L.y));
        ctx.stroke();
        ctx.setLineDash([]);
        if (b.targetNode >= 0) {
          ctx.globalAlpha = (0.8) * AF;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(X(nodes[b.targetNode].x), Y(nodes[b.targetNode].y));
          ctx.stroke();
        }
      }

      // scanning beam
      const beam = beams.find((bm) => bm.bot === i);
      if (beam && b.state === "scan") {
        const bx = X(beam.x), by = Y(beam.y);
        const flick = 0.75 + Math.sin(clock * 18) * 0.15;
        const g = ctx.createLinearGradient(x, y, bx, by);
        g.addColorStop(0, col);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = (0.22 * flick * Math.min(1, beam.life * 2)) * AF;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x - 3 * s, y + 8 * s);
        ctx.lineTo(bx - 16, by);
        ctx.lineTo(bx + 16, by);
        ctx.lineTo(x + 3 * s, y + 8 * s);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = (0.8 * flick) * AF;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y + 8 * s);
        ctx.lineTo(bx, by);
        ctx.stroke();
        // sweeping scan line across the target
        const sweep = Math.sin(clock * 6) * 10;
        ctx.globalAlpha = (0.7) * AF;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + sweep * 0.4);
        ctx.lineTo(bx + 12, by + sweep * 0.4);
        ctx.stroke();
        void g;
      }

      ctx.save();
      ctx.translate(x, y);
      // slight bank into horizontal motion
      const bank = Math.max(-0.18, Math.min(0.18, b.vx / 900));
      ctx.rotate(bank);
      ctx.scale(s, s);

      // thrusters
      const thrust = Math.min(1, Math.hypot(b.vx, b.vy) / 120) + 0.25 + b.boost * 0.5;
      for (const sx of [-7, 7]) {
        const fl = 5 + thrust * 7 + Math.sin(clock * 30 + sx) * 1.2;
        const g = ctx.createLinearGradient(sx, 12, sx, 12 + fl);
        g.addColorStop(0, col);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = (0.75) * AF;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx - 2.6, 12);
        ctx.lineTo(sx + 2.6, 12);
        ctx.lineTo(sx, 12 + fl);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = (0.95) * AF;
        ctx.fillStyle = C.inkSoft;
        roundRect(sx - 3.2, 9.5, 6.4, 3.5, 1.2);
        ctx.fill();
      }

      // role silhouette accents
      ctx.globalAlpha = (0.95) * AF;
      ctx.strokeStyle = col;
      ctx.fillStyle = C.surface;
      ctx.lineWidth = 1.4;
      if (R.role === "triage") {
        // side sensor pods
        for (const sx of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(sx * 19, 1, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (R.role === "fix") {
        // manipulator arms
        for (const sx of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(sx * 14, 4);
          ctx.lineTo(sx * 21, 8);
          ctx.lineTo(sx * 23, 4);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sx * 23.5, 3, 1.8, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (R.role === "review") {
        // wide shoulder fins
        for (const sx of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(sx * 13, -6);
          ctx.lineTo(sx * 22, -2);
          ctx.lineTo(sx * 20, 6);
          ctx.lineTo(sx * 13, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (R.role === "rebase") {
        // twin rails
        for (const sx of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(sx * 17, -9);
          ctx.lineTo(sx * 17, 9);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx * 14, -9);
          ctx.lineTo(sx * 20, -9);
          ctx.moveTo(sx * 14, 9);
          ctx.lineTo(sx * 20, 9);
          ctx.stroke();
        }
      } else {
        // cargo package on top-back
        ctx.fillStyle = C.surface;
        roundRect(-6, -24, 12, 7, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(0, -17);
        ctx.stroke();
      }

      // chassis shadow
      ctx.globalAlpha = (C.dark ? 0.35 : 0.12) * AF;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(0, 17, 14, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // chassis
      ctx.globalAlpha = (1) * AF;
      hexPath(0, 0, 17);
      const body = ctx.createLinearGradient(0, -16, 0, 16);
      body.addColorStop(0, C.surface);
      body.addColorStop(1, C.dark ? C.paper : "#efece4");
      ctx.fillStyle = body;
      ctx.fill();
      ctx.strokeStyle = highlight ? col : col;
      ctx.lineWidth = highlight ? 2.2 : 1.6;
      ctx.stroke();
      // inner panel lines
      ctx.globalAlpha = (0.35) * AF;
      ctx.strokeStyle = C.lineStrong;
      ctx.lineWidth = 1;
      hexPath(0, 0, 13.5);
      ctx.stroke();
      // role stripe
      ctx.globalAlpha = (0.9) * AF;
      ctx.fillStyle = col;
      roundRect(-7, 7.5, 14, 2.2, 1);
      ctx.fill();

      // antenna + sensor arc
      ctx.globalAlpha = (0.9) * AF;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(b.look * 1.5, -22);
      ctx.stroke();
      const blink = 0.55 + Math.sin(clock * 4 + b.phase) * 0.45;
      ctx.globalAlpha = (0.5 + blink * 0.5) * AF;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(b.look * 1.5, -23.5, 1.9, 0, Math.PI * 2);
      ctx.fill();
      if (R.role === "triage" || R.role === "review") {
        ctx.globalAlpha = (0.25 + blink * 0.35) * AF;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.look * 1.5, -23.5, 5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.look * 1.5, -23.5, 8, Math.PI * 1.2, Math.PI * 1.8);
        ctx.stroke();
      }

      // visor
      ctx.globalAlpha = (1) * AF;
      roundRect(-11, -6.5, 22, 10, 5);
      ctx.fillStyle = C.dark ? "#070706" : C.contrast;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.globalAlpha = (0.7) * AF;
      ctx.lineWidth = 1;
      ctx.stroke();
      // visor glass sheen
      ctx.globalAlpha = (0.18) * AF;
      ctx.fillStyle = "#fff";
      roundRect(-9, -5.5, 8, 2.2, 1.1);
      ctx.fill();
      // optical sensors tracking
      const ex = b.look * 3.2;
      const ey = b.lookY * 1.6;
      ctx.globalAlpha = (1) * AF;
      ctx.shadowColor = col;
      ctx.shadowBlur = 6;
      ctx.fillStyle = col;
      if (R.role === "review") {
        // single wide scanner eye
        roundRect(-6 + ex, -2.6 + ey, 12, 3.2, 1.6);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(-4 + ex, -1.5 + ey, 2, 0, Math.PI * 2);
        ctx.arc(4 + ex, -1.5 + ey, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.restore();

      // selection ring
      if (highlight) {
        ctx.globalAlpha = (b.selected ? 0.9 : 0.55) * AF;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.lineDashOffset = clock * 12;
        ctx.beginPath();
        ctx.arc(x, y, 27 * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // micro-HUD tag
      const showStatus = clock < b.statusUntil || highlight;
      let tag = showStatus && b.status ? R.name + " · " + b.status : highlight ? R.name : "";
      if (inTextZone(x, y) && !highlight) tag = "";
      if (tag && (width >= 480 || highlight || showStatus)) {
        ctx.font = "500 " + (10 * Math.max(s, 0.9)).toFixed(1) + "px " + mono;
        ctx.textAlign = "center";
        const tw = ctx.measureText(tag).width + 12;
        const ty = y - 32 * s;
        const tagX = Math.max(tw / 2 + 4, Math.min(width - tw / 2 - 4, x));
        const fade = clock < b.statusUntil ? Math.min(1, (b.statusUntil - clock) * 2) : 1;
        ctx.globalAlpha = (0.95 * fade) * AF;
        ctx.fillStyle = C.surface;
        roundRect(tagX - tw / 2, ty - 8, tw, 15, 4);
        ctx.fill();
        ctx.strokeStyle = b.statusTone === "ok" && b.status === R.done ? C.ok : col;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = b.statusTone === "ok" && b.status === R.done ? C.ok : C.ink;
        ctx.fillText(tag, tagX, ty + 3);
      } else if (width >= 768 && !inTextZone(x, y)) {
        ctx.font = "500 9px " + mono;
        ctx.textAlign = "center";
        ctx.globalAlpha = (0.6) * AF;
        ctx.fillStyle = C.muted;
        ctx.fillText(R.name, x, y - 30 * s);
      }
      ctx.globalAlpha = (1) * AF;
    };

    const inTextZone = (sx: number, sy: number) => (width >= 1024 ? sx < width * 0.47 : sy < height * 0.62);

      AF = 1;
    const drawRipple = (r: Ripple) => {
      const x = X(r.x), y = Y(r.y);
      ctx.globalAlpha = Math.max(0, r.life) * 0.8;
      ctx.strokeStyle = tone(r.tone);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = Math.max(0, r.life) * 0.35;
      ctx.beginPath();
      ctx.arc(x, y, r.r * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      if (r.label && !inTextZone(x, y)) {
        ctx.globalAlpha = Math.max(0, r.life);
        ctx.font = "600 10px " + mono;
        ctx.textAlign = "center";
        ctx.fillStyle = tone(r.tone);
        ctx.fillText(r.label, x, y - r.r - 6);
      }
    };

    const drawPointerField = () => {
      if (!pointer.active) return;
      const g = ctx.createRadialGradient(pointer.dx, pointer.dy, 0, pointer.dx, pointer.dy, 150);
      g.addColorStop(0, C.accent);
      g.addColorStop(1, "transparent");
      ctx.globalAlpha = C.dark ? 0.1 : 0.07;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pointer.dx, pointer.dy, 150, 0, Math.PI * 2);
      ctx.fill();
    };

    // readability veil: keep the headline column calm
    const drawVeil = () => {
      ctx.globalAlpha = 1;
      if (width >= 1024) {
        const g = ctx.createLinearGradient(0, 0, width * 0.62, 0);
        g.addColorStop(0, C.paper);
        g.addColorStop(0.55, C.paper);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, C.paper);
        g.addColorStop(0.5, C.paper);
        g.addColorStop(0.72, "transparent");
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalAlpha = 1;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      drawPointerField();
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = C.lineStrong;
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1;
      for (const [a, b] of DOCK_LINKS) {
        ctx.beginPath();
        ctx.moveTo(X(nodes[a].x), Y(nodes[a].y));
        ctx.lineTo(X(nodes[b].x), Y(nodes[b].y));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const l of LANES) drawLane(l);
      for (const p of packets) drawPacket(p);
      nodes.forEach(drawNode);
      for (const r of ripples) drawRipple(r);
      bots.forEach(drawBot);
      drawVeil();
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      if (!running) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      update(dt);
      draw();
      raf = window.requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || disposed || !visible || document.hidden) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    // ---------------------------------------------------------- interaction
    const localPoint = (ev: PointerEvent | MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };
    const botAt = (cx: number, cy: number) => {
      let best = -1, bd = 30 * scale + 6;
      bots.forEach((b, i) => {
        const d = Math.hypot(X(b.x) - cx, Y(b.y) - cy);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    const isInteractiveTarget = (t: EventTarget | null) => {
      const el = t as Element | null;
      if (!el || !el.closest) return false;
      return !!el.closest("a, button, input, textarea, select, label, summary, [role=button], .hive-card");
    };

    const onPointerMove = (ev: PointerEvent) => {
      const p = localPoint(ev);
      pointer.dx = p.x;
      pointer.dy = p.y;
      pointer.active = p.x >= 0 && p.y >= 0 && p.x <= width && p.y <= height;
      const over = isInteractiveTarget(ev.target) ? -1 : botAt(p.x, p.y);
      if (over !== hoveredBot) {
        hoveredBot = over;
        bots.forEach((b, i) => (b.hover = i === over));
        section.style.cursor = over >= 0 ? "pointer" : "";
      }
    };
    const onPointerLeave = () => {
      pointer.active = false;
      hoveredBot = -1;
      bots.forEach((b) => (b.hover = false));
      section.style.cursor = "";
    };

    let downX = 0, downY = 0, downT = 0;
    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
      downT = performance.now();
    };
    const onPointerUp = (ev: PointerEvent) => {
      if (ev.button !== 0 && ev.pointerType === "mouse") return;
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 8) return; // scroll / drag
      if (performance.now() - downT > 600) return;
      if (isInteractiveTarget(ev.target)) return;
      const p = localPoint(ev);
      if (p.x < 0 || p.y < 0 || p.x > width || p.y > height) return;
      const hit = botAt(p.x, p.y);
      if (hit >= 0) {
        const b = bots[hit];
        if (selectedBot === hit) {
          // second click boosts it
          b.boost = 1;
          b.status = "boost ↑";
          b.statusUntil = clock + 1.4;
          selectedBot = -1;
          b.selected = false;
        } else {
          selectedBot = hit;
          bots.forEach((bb, i) => (bb.selected = i === hit));
          b.status = b.state === "patrol" ? "patrolling " + LANES[b.lane].name : b.status || "on task";
          b.statusUntil = clock + 3;
        }
        return;
      }
      if (selectedBot >= 0) {
        bots[selectedBot].selected = false;
        selectedBot = -1;
      }
      const d = toDesign(p.x, p.y);
      dispatch(d.x, d.y);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onReduced = () => {
      if (reduced.matches) {
        stop();
        setAnimated(false);
      }
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave, { passive: true });
    section.addEventListener("pointerdown", onPointerDown, { passive: true });
    section.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onReduced);

    const ro = new ResizeObserver(() => {
      resize();
      if (!running) draw();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);

    const mo = new MutationObserver(() => {
      readColors();
      if (!running) draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // warm up the simulation so the first revealed frame already shows activity
    for (let k = 0; k < 90; k++) update(1 / 30);
    draw();
    setAnimated(true);
    start();

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      section.removeEventListener("pointerdown", onPointerDown);
      section.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onReduced);
      section.style.cursor = "";
    };
  }

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="hero-mesh pointer-events-none absolute inset-0 -z-0 overflow-hidden"
    >
      <div className={"absolute inset-0 transition-opacity duration-700 " + (animated ? "opacity-0" : "opacity-100")}>
        <StaticScene />
      </div>
      <canvas
        ref={canvasRef}
        className={"absolute inset-0 h-full w-full transition-opacity duration-700 " + (animated ? "opacity-100" : "opacity-0")}
        aria-hidden="true"
      />
    </div>
  );
}
