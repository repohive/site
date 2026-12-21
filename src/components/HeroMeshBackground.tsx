"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Decorative hero background: a mesh of connected "bubble bot" nodes.
 *
 * Progressive enhancement:
 *  - The server renders a static inline SVG with the same geometry, so first
 *    paint, crawlers and no-JS clients see the background with zero CLS.
 *  - After hydration, when the browser is idle and the user has not requested
 *    reduced motion, a lightweight <canvas> fades in over the SVG and animates
 *    the mesh, reacting to pointer movement.
 *  - Colors are read from the theme CSS variables (--rh-*) and refreshed when
 *    data-theme changes, so light and dark mode both look right.
 */

type Node = { x: number; y: number; r: number; kind: 0 | 1 | 2; phase: number };

const VW = 1200;
const VH = 640;

// Deterministic pseudo-random layout (same on server and client).
function buildNodes(): Node[] {
  let seed = 20261221;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const nodes: Node[] = [];
  const cols = 8;
  const rows = 5;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if ((row + col) % 5 === 4) continue; // a few gaps keep the mesh organic
      const x = ((col + 0.5) / cols) * VW + (rand() - 0.5) * 90;
      const y = ((row + 0.5) / rows) * VH + (rand() - 0.5) * 70;
      const bubble = rand() > 0.62;
      nodes.push({
        x,
        y,
        r: bubble ? 9 + rand() * 7 : 2.2 + rand() * 1.4,
        kind: bubble ? ((col + row) % 2 === 0 ? 1 : 2) : 0,
        phase: rand() * Math.PI * 2,
      });
    }
  }
  return nodes;
}

const NODES = buildNodes();
const LINK_DIST = 215;

const EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < NODES.length; i++) {
    for (let j = i + 1; j < NODES.length; j++) {
      const dx = NODES[i].x - NODES[j].x;
      const dy = NODES[i].y - NODES[j].y;
      if (Math.hypot(dx, dy) < LINK_DIST) edges.push([i, j]);
    }
  }
  return edges;
})();

function BotGlyph({ node }: { node: Node }) {
  // Tiny bot face inside bubble nodes: two eyes and an antenna.
  if (node.kind === 0) return null;
  const e = node.r * 0.28;
  return (
    <g>
      <line x1={node.x} y1={node.y - node.r} x2={node.x} y2={node.y - node.r - 4} stroke="var(--rh-muted)" strokeWidth="1" />
      <circle cx={node.x} cy={node.y - node.r - 5} r="1.4" fill="var(--rh-accent)" />
      <circle cx={node.x - e} cy={node.y - 1} r="1.5" fill="var(--rh-ink)" />
      <circle cx={node.x + e} cy={node.y - 1} r="1.5" fill="var(--rh-ink)" />
      <path
        d={"M " + (node.x - e) + " " + (node.y + e * 1.2) + " Q " + node.x + " " + (node.y + e * 2.2) + " " + (node.x + e) + " " + (node.y + e * 1.2)}
        fill="none"
        stroke="var(--rh-ink)"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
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
  }, []);

  function mount(): (() => void) | undefined {
    {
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
    let colors = { line: "#000", ink: "#000", accent: "#000", ok: "#000", surface: "#fff" };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
      colors = {
        line: v("--rh-line-strong", "#c6bfb0"),
        ink: v("--rh-ink", "#141413"),
        accent: v("--rh-accent", "#c23e1b"),
        ok: v("--rh-ok", "#0f766e"),
        surface: v("--rh-surface", "#ffffff"),
      };
    };
    readColors();

    // Current (animated) positions in CSS pixels, plus pointer offset.
    const px = new Float32Array(NODES.length);
    const py = new Float32Array(NODES.length);
    const ox = new Float32Array(NODES.length);
    const oy = new Float32Array(NODES.length);
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = (t: number) => {
      const sx = width / VW;
      const sy = height / VH;
      const time = t / 1000;
      for (let i = 0; i < NODES.length; i++) {
        const n = NODES[i];
        const bx = n.x * sx + Math.sin(time * 0.35 + n.phase) * 7;
        const by = n.y * sy + Math.cos(time * 0.28 + n.phase * 1.3) * 6;
        let tx = 0;
        let ty = 0;
        if (pointer.active) {
          const dx = bx - pointer.x;
          const dy = by - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          const radius = 190;
          if (d < radius) {
            const force = (1 - d / radius) * 26;
            tx = (dx / d) * force;
            ty = (dy / d) * force;
          }
        }
        ox[i] += (tx - ox[i]) * 0.08;
        oy[i] += (ty - oy[i]) * 0.08;
        px[i] = bx + ox[i];
        py[i] = by + oy[i];
      }

      ctx.clearRect(0, 0, width, height);

      // Mesh lines
      const maxLink = LINK_DIST * Math.max(sx, 0.6);
      for (const [a, b] of EDGES) {
        const dx = px[a] - px[b];
        const dy = py[a] - py[b];
        const d = Math.hypot(dx, dy);
        let alpha = Math.max(0, 1 - d / (maxLink * 1.25)) * 0.55;
        let near = 0;
        if (pointer.active) {
          const mx = (px[a] + px[b]) / 2 - pointer.x;
          const my = (py[a] + py[b]) / 2 - pointer.y;
          near = Math.max(0, 1 - Math.hypot(mx, my) / 220);
        }
        ctx.beginPath();
        ctx.moveTo(px[a], py[a]);
        ctx.lineTo(px[b], py[b]);
        ctx.globalAlpha = Math.min(1, alpha + near * 0.45);
        ctx.strokeStyle = near > 0.05 ? colors.accent : colors.line;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Nodes
      for (let i = 0; i < NODES.length; i++) {
        const n = NODES[i];
        const x = px[i];
        const y = py[i];
        if (n.kind === 0) {
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = colors.ink;
          ctx.beginPath();
          ctx.arc(x, y, n.r, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const near = pointer.active ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 220) : 0;
        const r = n.r * (1 + near * 0.12);
        ctx.globalAlpha = 0.75 + near * 0.25;
        ctx.fillStyle = colors.surface;
        ctx.strokeStyle = n.kind === 1 ? colors.accent : colors.ok;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // antenna
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x, y - r - 4);
        ctx.stroke();
        ctx.fillStyle = colors.accent;
        ctx.beginPath();
        ctx.arc(x, y - r - 5, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // eyes + smile
        const e = r * 0.28;
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = colors.ink;
        ctx.beginPath();
        ctx.arc(x - e, y - 1, 1.5, 0, Math.PI * 2);
        ctx.arc(x + e, y - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - e, y + e * 1.2);
        ctx.quadraticCurveTo(x, y + e * 2.2, x + e, y + e * 1.2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      if (!running) return;
      draw(t);
      raf = window.requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || disposed || !visible || document.hidden) return;
      running = true;
      raf = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = ev.clientX - rect.left;
      pointer.y = ev.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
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
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onReduced);

    const ro = new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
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
      if (!running) draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Draw one frame, then reveal the canvas over the identical static SVG.
    draw(performance.now());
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
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onReduced);
    };
  }
  }

  // Defer nothing heavy: the effect itself only runs after hydration.

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="hero-mesh pointer-events-none absolute inset-0 -z-0 overflow-hidden"
    >
      <svg
        viewBox={"0 0 " + VW + " " + VH}
        preserveAspectRatio="xMidYMid slice"
        className={"absolute inset-0 h-full w-full transition-opacity duration-700 " + (animated ? "opacity-0" : "opacity-100")}
        aria-hidden="true"
        focusable="false"
      >
        <g stroke="var(--rh-line-strong)" strokeWidth="1">
          {EDGES.map(([a, b]) => (
            <line
              key={a + "-" + b}
              x1={NODES[a].x}
              y1={NODES[a].y}
              x2={NODES[b].x}
              y2={NODES[b].y}
              opacity={Math.max(0, 1 - Math.hypot(NODES[a].x - NODES[b].x, NODES[a].y - NODES[b].y) / (LINK_DIST * 1.25)) * 0.55}
            />
          ))}
        </g>
        {NODES.map((n, i) =>
          n.kind === 0 ? (
            <circle key={i} cx={n.x} cy={n.y} r={n.r} fill="var(--rh-ink)" opacity="0.55" />
          ) : (
            <g key={i} opacity="0.75">
              <circle cx={n.x} cy={n.y} r={n.r} fill="var(--rh-surface)" stroke={n.kind === 1 ? "var(--rh-accent)" : "var(--rh-ok)"} strokeWidth="1.2" />
              <BotGlyph node={n} />
            </g>
          ),
        )}
      </svg>
      <canvas
        ref={canvasRef}
        className={"absolute inset-0 h-full w-full transition-opacity duration-700 " + (animated ? "opacity-100" : "opacity-0")}
        aria-hidden="true"
      />
    </div>
  );
}
