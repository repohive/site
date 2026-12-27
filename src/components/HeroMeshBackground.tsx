"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Decorative + subtly interactive hero background with a developer-infrastructure
 * aesthetic: a fine architectural grid, quiet git-topology lanes routed along the
 * outer margins, telemetry packets and clean status nodes.
 *
 *  - Server renders a static inline SVG of the same grid/topology (zero CLS).
 *  - After hydration, unless reduced motion is requested, a canvas fades in and
 *    animates packets, pointer illumination and click-dispatched signal pulses.
 *  - The headline/CTA column and the live-hive card are measured from the DOM and
 *    softly erased with feathered elliptical masks, so nothing sits behind the
 *    copy or gets chopped by the card, and no hard gradient seam appears.
 */

type Pt = { x: number; y: number };
type Lane = { pts: Pt[]; kind: "main" | "branch" };

// Design space 1440 x 820 (desktop). Lanes live in the margins.
const DESKTOP_LANES: Lane[] = [
  { kind: "main", pts: [{ x: -20, y: 62 }, { x: 1460, y: 62 }] },
  { kind: "main", pts: [{ x: -20, y: 770 }, { x: 1460, y: 770 }] },
  { kind: "main", pts: [{ x: 1404, y: -20 }, { x: 1404, y: 840 }] },
  { kind: "branch", pts: [{ x: 560, y: 62 }, { x: 600, y: 62 }, { x: 640, y: 26 }, { x: 900, y: 26 }] },
  { kind: "branch", pts: [{ x: 1404, y: 250 }, { x: 1360, y: 250 }, { x: 1330, y: 290 }, { x: 1330, y: 520 }, { x: 1360, y: 560 }, { x: 1404, y: 560 }] },
  { kind: "branch", pts: [{ x: 980, y: 770 }, { x: 1020, y: 770 }, { x: 1060, y: 800 }, { x: 1300, y: 800 }] },
  { kind: "branch", pts: [{ x: 760, y: 770 }, { x: 760, y: 800 }] },
];

const DESKTOP_NODES: { x: number; y: number; kind: "commit" | "merge" | "pr" | "ci" }[] = [
  { x: 600, y: 62, kind: "commit" },
  { x: 700, y: 26, kind: "commit" },
  { x: 820, y: 26, kind: "commit" },
  { x: 900, y: 26, kind: "pr" },
  { x: 1404, y: 250, kind: "commit" },
  { x: 1330, y: 340, kind: "commit" },
  { x: 1330, y: 440, kind: "ci" },
  { x: 1404, y: 560, kind: "merge" },
  { x: 1404, y: 680, kind: "commit" },
  { x: 1020, y: 770, kind: "commit" },
  { x: 1130, y: 800, kind: "commit" },
  { x: 1300, y: 800, kind: "pr" },
  { x: 560, y: 770, kind: "commit" },
  { x: 760, y: 800, kind: "ci" },
];

function laneLength(pts: Pt[]) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return len;
}

function pointAt(pts: Pt[], d: number): Pt {
  let rem = d;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (rem <= seg || i === pts.length - 1) {
      const t = seg === 0 ? 0 : Math.max(0, Math.min(1, rem / seg));
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
    }
    rem -= seg;
  }
  return pts[pts.length - 1];
}

function distToLane(pts: Pt[], p: Pt) {
  let best = Infinity;
  let bestD = 0;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const vx = b.x - a.x, vy = b.y - a.y;
    const seg = Math.hypot(vx, vy) || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (seg * seg)));
    const d = Math.hypot(p.x - (a.x + vx * t), p.y - (a.y + vy * t));
    if (d < best) { best = d; bestD = acc + seg * t; }
    acc += seg;
  }
  return { dist: best, along: bestD };
}

function StaticScene() {
  return (
    <svg
      viewBox="0 0 1440 820"
      preserveAspectRatio="xMidYMid slice"
      className="hero-mesh-static absolute inset-0 hidden h-full w-full lg:block"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="hero-grid-s" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="var(--rh-line-strong)" strokeWidth="0.6" opacity="0.45" />
        </pattern>
        <pattern id="hero-grid-l" width="128" height="128" patternUnits="userSpaceOnUse">
          <path d="M 128 0 L 0 0 0 128" fill="none" stroke="var(--rh-line-strong)" strokeWidth="0.8" opacity="0.55" />
        </pattern>
      </defs>
      <rect width="1440" height="820" fill="url(#hero-grid-s)" />
      <rect width="1440" height="820" fill="url(#hero-grid-l)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {DESKTOP_LANES.map((l, i) => (
          <polyline
            key={i}
            points={l.pts.map((p) => p.x + "," + p.y).join(" ")}
            stroke={l.kind === "main" ? "var(--rh-muted)" : "var(--rh-accent)"}
            strokeWidth={l.kind === "main" ? 1.2 : 1.1}
            opacity={l.kind === "main" ? 0.38 : 0.42}
          />
        ))}
      </g>
      {DESKTOP_NODES.map((n, i) => (
        <g key={i}>
          {n.kind === "pr" ? (
            <rect x={n.x - 5} y={n.y - 5} width="10" height="10" rx="2.5" fill="var(--rh-paper)" stroke="var(--rh-accent)" strokeWidth="1.3" opacity="0.85" />
          ) : n.kind === "ci" ? (
            <rect x={n.x - 4.5} y={n.y - 4.5} width="9" height="9" rx="1.5" transform={"rotate(45 " + n.x + " " + n.y + ")"} fill="var(--rh-paper)" stroke="var(--rh-ok)" strokeWidth="1.3" opacity="0.85" />
          ) : (
            <circle cx={n.x} cy={n.y} r={n.kind === "merge" ? 5 : 3.8} fill="var(--rh-paper)" stroke={n.kind === "merge" ? "var(--rh-ok)" : "var(--rh-muted)"} strokeWidth="1.3" opacity="0.85" />
          )}
        </g>
      ))}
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
    let dpr = 1;
    let last = 0;
    let clock = 0;
    let desktop = true;

    let C = { line: "#c6bfb0", muted: "#52514c", accent: "#c23e1b", ok: "#0f766e", paper: "#f7f5f0", ink: "#141413", dark: false };
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const v = (n: string, fb: string) => cs.getPropertyValue(n).trim() || fb;
      C = {
        line: v("--rh-line-strong", "#c6bfb0"),
        muted: v("--rh-muted", "#52514c"),
        accent: v("--rh-accent", "#c23e1b"),
        ok: v("--rh-ok", "#0f766e"),
        paper: v("--rh-paper", "#f7f5f0"),
        ink: v("--rh-ink", "#141413"),
        dark: document.documentElement.getAttribute("data-theme") === "dark",
      };
    };
    readColors();

    // Protected zones (CSS px relative to the canvas): hero copy column + live-hive card.
    type Zone = { x: number; y: number; w: number; h: number; feather: number; strength: number };
    let zones: Zone[] = [];
    const measureZones = () => {
      const base = wrap.getBoundingClientRect();
      const next: Zone[] = [];
      const copy = section.querySelector("h1")?.parentElement;
      const card = section.querySelector(".hive-card");
      if (copy) {
        const r = copy.getBoundingClientRect();
        next.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, feather: desktop ? 150 : 90, strength: 1 });
      }
      if (card) {
        const r = card.getBoundingClientRect();
        next.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, feather: 70, strength: 1 });
      }
      zones = next;
    };

    let lanes: Lane[] = [];
    let nodes: { x: number; y: number; kind: "commit" | "merge" | "pr" | "ci"; glow: number }[] = [];

    const buildLayout = () => {
      desktop = width >= 1024;
      if (desktop) {
        const kx = width / 1440;
        const ky = height / 820;
        const map = (p: Pt) => ({ x: p.x * kx, y: p.y * ky });
        lanes = DESKTOP_LANES.map((l) => ({ kind: l.kind, pts: l.pts.map(map) }));
        nodes = DESKTOP_NODES.map((n) => ({ ...map(n), kind: n.kind, glow: 0 }));
      } else {
        // Stacked layout: lanes hug the left/right margins and the bottom edge,
        // clear of the copy which spans nearly the full width.
        const m = Math.max(10, Math.min(18, width * 0.035));
        const bottom = height - 14;
        lanes = [
          { kind: "main", pts: [{ x: m, y: -10 }, { x: m, y: height + 10 }] },
          { kind: "main", pts: [{ x: width - m, y: -10 }, { x: width - m, y: height + 10 }] },
          { kind: "branch", pts: [{ x: width - m, y: height * 0.2 }, { x: width - m - 22, y: height * 0.2 + 22 }, { x: width - m - 22, y: height * 0.2 + 120 }, { x: width - m, y: height * 0.2 + 142 }] },
        ];
        nodes = [
          { x: width - m, y: height * 0.2, kind: "commit", glow: 0 },
          { x: width - m - 22, y: height * 0.2 + 70, kind: "pr", glow: 0 },
          { x: m, y: height * 0.12, kind: "commit", glow: 0 },
          { x: m, y: height * 0.5, kind: "ci", glow: 0 },
        ];
        void bottom;
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLayout();
      measureZones();
    };
    resize();

    type Packet = { lane: number; d: number; speed: number; tone: "accent" | "ok" | "muted" };
    let packets: Packet[] = [];
    const seedPackets = () => {
      packets = lanes.map((l, i) => ({ lane: i, d: laneLength(l.pts) * ((i * 0.37) % 1), speed: 40 + (i % 3) * 14, tone: i % 3 === 0 ? "accent" : i % 3 === 1 ? "ok" : "muted" }));
    };
    seedPackets();

    type Pulse = { lane: number; d: number; dir: 1 | -1; life: number };
    const pulses: Pulse[] = [];

    const pointer = { x: -9999, y: -9999, active: false };

    const update = (dt: number) => {
      clock += dt;
      for (const p of packets) {
        const len = laneLength(lanes[p.lane]?.pts ?? [{ x: 0, y: 0 }]);
        p.d += p.speed * dt;
        if (p.d > len + 60) p.d = -20;
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.d += p.dir * 520 * dt;
        p.life -= dt * 0.45;
        const len = laneLength(lanes[p.lane].pts);
        if (p.life <= 0 || p.d < -80 || p.d > len + 80) pulses.splice(i, 1);
      }
      for (const n of nodes) {
        const target = pointer.active ? Math.max(0, 1 - Math.hypot(n.x - pointer.x, n.y - pointer.y) / 170) : 0;
        n.glow += (target - n.glow) * Math.min(1, dt * 6);
      }
    };

    const traceLane = (pts: Pt[]) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      // rounded corners via quadratic curves
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i];
        const prev = pts[i - 1], next = pts[i + 1];
        const r = 14;
        const d1 = Math.hypot(p.x - prev.x, p.y - prev.y) || 1;
        const d2 = Math.hypot(next.x - p.x, next.y - p.y) || 1;
        const a = { x: p.x - ((p.x - prev.x) / d1) * Math.min(r, d1 / 2), y: p.y - ((p.y - prev.y) / d1) * Math.min(r, d1 / 2) };
        const b = { x: p.x + ((next.x - p.x) / d2) * Math.min(r, d2 / 2), y: p.y + ((next.y - p.y) / d2) * Math.min(r, d2 / 2) };
        ctx.lineTo(a.x, a.y);
        ctx.quadraticCurveTo(p.x, p.y, b.x, b.y);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    };

    const proximity = (p: Pt) => (pointer.active ? Math.max(0, 1 - Math.hypot(p.x - pointer.x, p.y - pointer.y) / 220) : 0);

    const drawGrid = () => {
      const small = 32;
      const big = 128;
      ctx.lineWidth = 1;
      ctx.strokeStyle = C.line;
      ctx.globalAlpha = C.dark ? 0.22 : 0.38;
      ctx.beginPath();
      for (let x = 0.5; x < width; x += small) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = 0.5; y < height; y += small) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
      ctx.globalAlpha = C.dark ? 0.3 : 0.5;
      ctx.beginPath();
      for (let x = 0.5; x < width; x += big) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = 0.5; y < height; y += big) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
      // intersection ticks on the major grid
      ctx.globalAlpha = C.dark ? 0.35 : 0.45;
      ctx.strokeStyle = C.muted;
      ctx.beginPath();
      for (let x = 0.5; x < width; x += big) {
        for (let y = 0.5; y < height; y += big) {
          ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y);
          ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3);
        }
      }
      ctx.stroke();

      // pointer illumination of the grid
      if (pointer.active) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.clip();
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 200);
        g.addColorStop(0, C.accent);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = C.dark ? 0.07 : 0.05;
        ctx.fillStyle = g;
        ctx.fillRect(pointer.x - 200, pointer.y - 200, 400, 400);
        ctx.restore();
      }
    };

    const drawLanes = () => {
      lanes.forEach((l) => {
        const mid = pointAt(l.pts, laneLength(l.pts) / 2);
        const near = proximity(mid);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = l.kind === "main" ? C.muted : C.accent;
        ctx.globalAlpha = (l.kind === "main" ? 0.36 : 0.42) + near * 0.2;
        ctx.lineWidth = 1.2;
        traceLane(l.pts);
        ctx.stroke();
        // proximity highlight: redraw brighter segments near pointer
        if (pointer.active) {
          const len = laneLength(l.pts);
          for (let d = 0; d < len; d += 12) {
            const p = pointAt(l.pts, d);
            const k = proximity(p);
            if (k <= 0.02) continue;
            const q = pointAt(l.pts, Math.min(len, d + 12));
            ctx.globalAlpha = k * 0.7;
            ctx.strokeStyle = C.accent;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      });
    };

    const toneColor = (t: Packet["tone"]) => (t === "accent" ? C.accent : t === "ok" ? C.ok : C.muted);

    const drawPackets = () => {
      for (const p of packets) {
        const lane = lanes[p.lane];
        if (!lane) continue;
        const head = pointAt(lane.pts, p.d);
        const col = toneColor(p.tone);
        for (let k = 0; k < 8; k++) {
          const a = pointAt(lane.pts, p.d - k * 4);
          const b = pointAt(lane.pts, p.d - (k + 1) * 4);
          ctx.globalAlpha = 0.55 * (1 - k / 8);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of pulses) {
        const lane = lanes[p.lane];
        const col = C.accent;
        for (let k = 0; k < 14; k++) {
          const a = pointAt(lane.pts, p.d - p.dir * k * 5);
          const b = pointAt(lane.pts, p.d - p.dir * (k + 1) * 5);
          ctx.globalAlpha = Math.max(0, p.life) * 0.9 * (1 - k / 14);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const h = pointAt(lane.pts, p.d);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawNodes = () => {
      for (const n of nodes) {
        const k = n.glow;
        if (k > 0.02) {
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 26);
          g.addColorStop(0, C.accent);
          g.addColorStop(1, "transparent");
          ctx.globalAlpha = 0.22 * k;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 26, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = C.paper;
        ctx.lineWidth = 1.3;
        if (n.kind === "pr") {
          ctx.strokeStyle = C.accent;
          ctx.beginPath();
          ctx.roundRect(n.x - 5, n.y - 5, 10, 10, 2.5);
          ctx.fill();
          ctx.stroke();
        } else if (n.kind === "ci") {
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(Math.PI / 4);
          ctx.strokeStyle = C.ok;
          ctx.beginPath();
          ctx.roundRect(-4.5, -4.5, 9, 9, 1.5);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.strokeStyle = n.kind === "merge" ? C.ok : C.muted;
          ctx.beginPath();
          ctx.arc(n.x, n.y, (n.kind === "merge" ? 5 : 3.8) + k * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (n.kind === "merge") {
            ctx.fillStyle = C.ok;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    // Softly erase protected zones with feathered ellipses (multi-stop falloff, no seams).
    const maskZones = () => {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      for (const z of zones) {
        const cx = z.x + z.w / 2;
        const cy = z.y + z.h / 2;
        const rx = z.w / 2 + z.feather;
        const ry = z.h / 2 + z.feather;
        const inner = Math.max(z.w / 2, z.h / 2) / Math.max(rx, ry);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(rx, ry);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        const core = Math.min(0.92, Math.max(0.3, inner * 0.92));
        g.addColorStop(0, "rgba(0,0,0," + z.strength + ")");
        g.addColorStop(core, "rgba(0,0,0," + z.strength + ")");
        g.addColorStop(core + (1 - core) * 0.35, "rgba(0,0,0," + z.strength * 0.72 + ")");
        g.addColorStop(core + (1 - core) * 0.7, "rgba(0,0,0," + z.strength * 0.28 + ")");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      drawGrid();
      drawLanes();
      drawPackets();
      drawNodes();
      maskZones();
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

    const local = (ev: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    };
    const interactive = (t: EventTarget | null) => {
      const el = t as Element | null;
      return !!el?.closest?.("a, button, input, textarea, select, label, summary, [role=button], .hive-card");
    };
    const onMove = (ev: PointerEvent) => {
      const p = local(ev);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = ev.pointerType !== "touch";
    };
    const onLeave = () => { pointer.active = false; };
    let downX = 0, downY = 0, downT = 0;
    const onDown = (ev: PointerEvent) => { downX = ev.clientX; downY = ev.clientY; downT = performance.now(); };
    const onUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 8) return;
      if (performance.now() - downT > 600) return;
      if (interactive(ev.target)) return;
      const p = local(ev);
      let best = -1, bd = Infinity, along = 0;
      lanes.forEach((l, i) => {
        const r = distToLane(l.pts, p);
        if (r.dist < bd) { bd = r.dist; best = i; along = r.along; }
      });
      if (best < 0) return;
      pulses.push({ lane: best, d: along, dir: 1, life: 1 });
      pulses.push({ lane: best, d: along, dir: -1, life: 1 });
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onReduced = () => {
      if (reduced.matches) { stop(); setAnimated(false); }
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    section.addEventListener("pointerdown", onDown, { passive: true });
    section.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onReduced);

    const relayout = () => {
      resize();
      seedPackets();
      if (!running) draw();
    };
    const ro = new ResizeObserver(relayout);
    ro.observe(wrap);
    const copyEl = section.querySelector("h1")?.parentElement;
    if (copyEl) ro.observe(copyEl);
    const cardEl = section.querySelector(".hive-card");
    if (cardEl) ro.observe(cardEl);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start(); else stop();
    });
    io.observe(wrap);

    const mo = new MutationObserver(() => { readColors(); if (!running) draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    if (document.fonts?.ready) document.fonts.ready.then(() => { if (!disposed) { measureZones(); if (!running) draw(); } });

    draw();
    setAnimated(true);
    start();

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("pointerup", onUp);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onReduced);
    };
  }

  return (
    <div ref={wrapRef} aria-hidden="true" className="hero-mesh pointer-events-none absolute inset-0 -z-0 overflow-hidden">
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
