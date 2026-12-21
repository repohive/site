"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  CheckCircle2,
  GitBranch,
  GitPullRequest,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Wrench,
  FileSearch,
} from "lucide-react";

type BotNode = {
  id: string;
  bot: string;
  module: string;
  file: string;
  action: string;
  diff: string;
  status: string;
  pr: string;
  snippet: string[];
  x: number; // percentage 0..100 (wide card)
  y: number; // percentage 0..100 (wide card)
  mx: number; // percentage 0..100 (compact card, < 500px wide)
  my: number; // percentage 0..100 (compact card, < 500px wide)
  accent: string;
};

const HIVE_NODES: BotNode[] = [
  {
    id: "fix",
    bot: "fix-bot",
    module: "billing/entitlements",
    file: "packages/billing/entitlements.py",
    action: "Patching race condition in tenant quota check",
    diff: "+14 −3",
    status: "tests green · 73/73",
    pr: "PR #418",
    snippet: [
      "- quota = await store.read(tenant_id)",
      "+ quota = await store.read_for_update(tenant_id)",
      "+ assert quota.remaining >= requested_units",
    ],
    x: 24,
    y: 26,
    mx: 27,
    my: 17,
    accent: "#c23e1b",
  },
  {
    id: "deps",
    bot: "deps-bot",
    module: "deps/lockfile",
    file: "apps/platform/package.json",
    action: "Upgrading next@16.2 & auditing transitive tree",
    diff: "+6 −6",
    status: "0 CVEs · build green",
    pr: "PR #419",
    snippet: [
      '- "next": "16.0.4",',
      '+ "next": "16.2.1",',
      "  ✓ lockfile verified · 0 high advisories",
    ],
    x: 76,
    y: 22,
    mx: 73,
    my: 17,
    accent: "#0f766e",
  },
  {
    id: "rebase",
    bot: "rebase-bot",
    module: "core/api",
    file: "services/api/routes.py",
    action: "Rebasing stale PR #412 cleanly onto main",
    diff: "+2 −2",
    status: "clean rebase · CI green",
    pr: "PR #412",
    snippet: [
      "  git fetch origin main && git rebase origin/main",
      "  ✓ resolved import ordering in routes.py",
      "  ✓ fast-forward verified via Write Gate",
    ],
    x: 50,
    y: 44,
    mx: 50,
    my: 40,
    accent: "#c23e1b",
  },
  {
    id: "review",
    bot: "review-bot",
    module: "github/write-gate",
    file: "packages/github/writer.py",
    action: "Auditing diff for secret leaks & path policy",
    diff: "0 leaks",
    status: "policy pinned · base_sha",
    pr: "PR #415",
    snippet: [
      "  ✓ .agents/policy.json loaded from base_sha",
      "  ✓ 0 credentials in diff · scope within allowlist",
      "  ✓ approved for human merge queue",
    ],
    x: 80,
    y: 62,
    mx: 74,
    my: 63,
    accent: "#0f766e",
  },
  {
    id: "triage",
    bot: "triage-bot",
    module: "issues/intake",
    file: "issue #847 · worker-timeout",
    action: "Reproducing stack trace & labeling sev-2",
    diff: "3 files linked",
    status: "routed → fix-bot",
    pr: "Issue #847",
    snippet: [
      "  label: bug, area/worker, sev-2",
      "  suspect: services/worker/activities.py:142",
      "  → dispatched fix-bot in isolated sandbox",
    ],
    x: 18,
    y: 64,
    mx: 26,
    my: 63,
    accent: "#b45309",
  },
  {
    id: "plan",
    bot: "plan-bot",
    module: "rfc/multi-region",
    file: "docs/rfc-109-sandbox.md",
    action: "Drafting scoped execution plan across 4 modules",
    diff: "4 steps",
    status: "awaiting approval",
    pr: "Plan #109",
    snippet: [
      "  1. Add ECS task timeout budget to contracts",
      "  2. Wire retry policy in temporal workflow",
      "  3. Add unit + integration fixtures",
    ],
    x: 33,
    y: 78,
    mx: 27,
    my: 86,
    accent: "#b45309",
  },
  {
    id: "build",
    bot: "build-bot",
    module: "sandbox/runner",
    file: "packages/sandbox/docker.py",
    action: "Implementing approved Plan #104 in sandbox",
    diff: "+48 −11",
    status: "ruff + pytest green",
    pr: "PR #420",
    snippet: [
      "+ network_mode='none', read_only=True",
      "+ cap_drop=['ALL'], mem_limit='2g'",
      "  ✓ 73 passed, 0 failed in 12.4s",
    ],
    x: 70,
    y: 80,
    mx: 73,
    my: 86,
    accent: "#0f766e",
  },
];

const EDGES: [string, string][] = [
  ["triage", "fix"],
  ["fix", "rebase"],
  ["deps", "rebase"],
  ["rebase", "review"],
  ["triage", "plan"],
  ["plan", "build"],
  ["build", "review"],
  ["fix", "build"],
];

function BotIcon({ id }: { id: string }) {
  switch (id) {
    case "fix":
      return <Wrench className="w-3.5 h-3.5" />;
    case "deps":
      return <PackageCheck className="w-3.5 h-3.5" />;
    case "rebase":
      return <GitBranch className="w-3.5 h-3.5" />;
    case "review":
      return <ShieldCheck className="w-3.5 h-3.5" />;
    case "triage":
      return <FileSearch className="w-3.5 h-3.5" />;
    case "plan":
      return <Sparkles className="w-3.5 h-3.5" />;
    default:
      return <GitPullRequest className="w-3.5 h-3.5" />;
  }
}

export function HiveHeroVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const graphLayerRef = useRef<HTMLDivElement>(null);

  const [activeId, setActiveId] = useState<string>("fix");
  const [hovered, setHovered] = useState(false);

  const targetPointer = useRef({ x: 0.5, y: 0.42, active: false });
  const currentPointer = useRef({ x: 0.5, y: 0.42 });

  // Auto-cycle active bot when user is not hovering (respecting reduced motion)
  useEffect(() => {
    if (hovered) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = HIVE_NODES.findIndex((n) => n.id === prev);
        return HIVE_NODES[(idx + 1) % HIVE_NODES.length].id;
      });
    }, 3600);
    return () => window.clearInterval(timer);
  }, [hovered]);

  // 60fps requestAnimationFrame pointer smoothing for spotlight + subtle parallax
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const tick = () => {
      const cur = currentPointer.current;
      const tgt = targetPointer.current;
      cur.x += (tgt.x - cur.x) * 0.1;
      cur.y += (tgt.y - cur.y) * 0.1;

      if (spotlightRef.current) {
        const px = (cur.x * 100).toFixed(2);
        const py = (cur.y * 100).toFixed(2);
        spotlightRef.current.style.background = `radial-gradient(360px circle at ${px}% ${py}%, rgba(194, 62, 27, 0.22), rgba(247, 245, 240, 0.04) 48%, transparent 72%)`;
      }

      if (graphLayerRef.current) {
        const tx = ((cur.x - 0.5) * -10).toFixed(2);
        const ty = ((cur.y - 0.5) * -8).toFixed(2);
        graphLayerRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    targetPointer.current = { x, y, active: true };
  };

  const handlePointerLeave = () => {
    setHovered(false);
    targetPointer.current = { x: 0.5, y: 0.42, active: false };
  };

  const activeNode = HIVE_NODES.find((n) => n.id === activeId) ?? HIVE_NODES[0];
  const byId = Object.fromEntries(HIVE_NODES.map((n) => [n.id, n]));

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={handlePointerLeave}
      className="hive-card relative rounded-xl border border-panel-line bg-panel text-panel-fg overflow-hidden shadow-[0_24px_60px_-24px_rgba(20,20,19,0.55)] select-none"
      aria-label="Interactive Live Hive Codebase visualization showing 7 autonomous RepoHive bots"
    >
      {/* Subtle architectural dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(rgba(247, 245, 240, 0.24) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Pointer-tracked vermilion spotlight */}
      <div
        ref={spotlightRef}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />

      {/* Top terminal bar */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 border-b border-panel-line bg-panel-raised/90 backdrop-blur-xs">
        <div className="flex items-center gap-2 text-xs font-mono text-panel-muted whitespace-nowrap shrink-0">
          <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-panel-fg font-medium">live-hive</span>
          <span className="text-panel-faint">·</span>
          <span className="hive-wide-only text-panel-faint">monorepo · 142 modules</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono whitespace-nowrap shrink-0">
          <span className="px-2 py-0.5 rounded bg-ok/20 text-ok-bright border border-ok/40 whitespace-nowrap">
            7 bots active
          </span>
          <span className="hive-wide-only px-2 py-0.5 rounded bg-panel-raised text-panel-muted border border-panel-line">
            sandbox: zero-creds
          </span>
        </div>
      </div>

      {/* Interactive Codebase Graph Canvas */}
      <div className="hive-graph relative h-[360px] w-full overflow-hidden">
        <div
          ref={graphLayerRef}
          className="absolute inset-0 will-change-transform"
        >
          {/* SVG dependency edges + animated signal pulses */}
          {(["wide", "compact"] as const).map((layout) => (
          <svg
            key={layout}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={
              "absolute inset-0 w-full h-full pointer-events-none " +
              (layout === "wide" ? "hive-edges-wide" : "hive-edges-compact")
            }
            aria-hidden="true"
          >
            {EDGES.map(([fromId, toId], idx) => {
              const a =
                layout === "wide"
                  ? byId[fromId]
                  : { x: byId[fromId].mx, y: byId[fromId].my };
              const b =
                layout === "wide"
                  ? byId[toId]
                  : { x: byId[toId].mx, y: byId[toId].my };
              const isHighlighted = fromId === activeId || toId === activeId;
              return (
                <g key={fromId + "-" + toId}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isHighlighted ? "#c23e1b" : "rgba(247,245,240,0.16)"}
                    strokeWidth={isHighlighted ? "0.45" : "0.25"}
                    strokeDasharray={isHighlighted ? "none" : "1.2 1.2"}
                  />
                  {isHighlighted && (
                    <circle r="0.9" fill="#f7f5f0">
                      <animateMotion
                        dur={String(1.8 + (idx % 3) * 0.4) + "s"}
                        repeatCount="indefinite"
                        path={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>
          ))}

          {/* Codebase module + bot nodes */}
          {HIVE_NODES.map((node) => {
            const isSelected = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}
                style={
                  {
                    "--hive-x": `${node.x}%`,
                    "--hive-y": `${node.y}%`,
                    "--hive-mx": `${node.mx}%`,
                    "--hive-my": `${node.my}%`,
                  } as CSSProperties
                }
                className={
                  "hive-node group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all duration-200 cursor-pointer " +
                  (isSelected
                    ? "z-20 bg-panel-raised border-accent shadow-[0_0_0_3px_rgba(194,62,27,0.22)] scale-105"
                    : "z-10 bg-panel-raised/95 border-panel-line hover:border-panel-faint hover:scale-105")
                }
                aria-label={`${node.bot} working on ${node.module}`}
              >
                <span
                  className="flex items-center justify-center w-6 h-6 rounded-md shrink-0 text-panel-fg"
                  style={{
                    backgroundColor: isSelected ? node.accent : "#2a2926",
                  }}
                >
                  <BotIcon id={node.id} />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[11px] font-semibold leading-tight text-panel-fg whitespace-nowrap">
                    {node.bot}
                  </span>
                  <span className="hive-module font-mono text-[10px] leading-tight text-panel-faint whitespace-nowrap">
                    {node.module}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live inspection footer: every bot panel is stacked in one grid cell so the
          card height equals the tallest panel and switching bots never shifts the page */}
      <div className="relative z-10 grid border-t border-panel-line bg-panel/95">
        {HIVE_NODES.map((node) => {
          const isActive = node.id === activeNode.id;
          return (
            <div
              key={node.id}
              aria-hidden={!isActive}
              className={
                "col-start-1 row-start-1 transition-opacity duration-200 " +
                (isActive ? "visible opacity-100" : "invisible opacity-0 pointer-events-none")
              }
            >
        <div className="px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0 max-w-full">
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: node.accent }}
              />
              <span className="font-mono text-xs font-semibold text-panel-fg whitespace-nowrap shrink-0">
                {node.bot}
              </span>
              <span className="text-panel-faint">·</span>
              <span className="font-mono text-xs text-panel-muted break-words min-w-0">
                {node.file.split("/").map((part, i, arr) => (
                  <span key={i}>
                    {i > 0 && "/"}
                    {i > 0 && <wbr />}
                    {part}
                  </span>
                ))}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="px-1.5 py-0.5 rounded bg-panel-raised text-panel-fg border border-panel-line">
                {node.diff}
              </span>
              <span className="inline-flex items-center gap-1 text-ok-bright">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {node.status}
              </span>
            </div>
          </div>

          <p className="text-xs text-panel-muted mb-2">{node.action}</p>

          <div className="rounded-md bg-panel border border-panel-line px-3 py-2 font-mono text-[10.5px] sm:text-[11px] leading-relaxed overflow-x-auto">
            {node.snippet.map((line, i) => {
              const color = line.startsWith("+")
                ? "text-ok-bright"
                : line.startsWith("-")
                  ? "text-[#fca5a5]"
                  : "text-panel-muted";
              return (
                <div key={i} className={color + " whitespace-pre-wrap break-words"}>
                  {line}
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-start justify-between gap-3 text-[11px] font-mono text-panel-faint">
            <span className="min-w-0">
              <span className="hidden sm:inline">Hover or click any bot to inspect live sandbox activity</span>
              <span className="sm:hidden">Tap any bot to inspect live sandbox activity</span>
            </span>
            <span className="text-panel-muted whitespace-nowrap shrink-0">{node.pr}</span>
          </div>
        </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
