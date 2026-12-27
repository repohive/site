"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Check,
  CheckCircle2,
  FileSearch,
  GitBranch,
  GitPullRequest,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from "lucide-react";

/**
 * Interactive "live-hive" hero card: a realistic repo-ops console.
 * Visitors pick a command pill (/triage, /fix, /review, /rebase, /bump-deps) or an
 * agent capsule; the chosen agent travels the pipeline (intake → sandbox → checks →
 * approval gate → pull request) while the run log streams policy checks, branch
 * creation, test results, the approval gate and the rollback receipt.
 */

type AgentId = "triage" | "fix" | "review" | "rebase" | "deps";
type Stage = 0 | 1 | 2 | 3 | 4;
type LogKind = "cmd" | "info" | "ok" | "gate";

type Agent = {
  id: AgentId;
  cmd: string;
  role: string;
  target: string;
  branch: string;
  tone: string;
  lines: { stage: Stage; kind: LogKind; text: string }[];
  result: string;
  pr: string;
};

const STAGES = ["intake", "sandbox", "checks", "approval", "pull request"] as const;

const AGENTS: Agent[] = [
  {
    id: "triage",
    cmd: "/triage",
    role: "triage",
    target: "#847",
    branch: "—",
    tone: "#f0b35a",
    lines: [
      { stage: 0, kind: "cmd", text: "$ repohive /triage #847" },
      { stage: 0, kind: "info", text: "issue #847 · worker timeout on retry" },
      { stage: 1, kind: "info", text: "reproducing stack trace in sandbox" },
      { stage: 1, kind: "ok", text: "suspect: services/worker/activities.py:142" },
      { stage: 2, kind: "ok", text: "labels applied: bug, area/worker, sev-2" },
      { stage: 2, kind: "ok", text: "duplicate check: no matching open issue" },
      { stage: 3, kind: "gate", text: "routed → fix agent · no write needed" },
      { stage: 4, kind: "ok", text: "triage complete · 3 files linked" },
    ],
    result: "labeled sev-2 · routed to fix",
    pr: "Issue #847",
  },
  {
    id: "fix",
    cmd: "/fix",
    role: "fix",
    target: "#142",
    branch: "repohive/fix/142",
    tone: "#f0704c",
    lines: [
      { stage: 0, kind: "cmd", text: "$ repohive /fix #142" },
      { stage: 0, kind: "ok", text: "policy check: .agents/policy.json @ base_sha ✓" },
      { stage: 1, kind: "ok", text: "branch created: repohive/fix/142" },
      { stage: 1, kind: "info", text: "patching tenant quota race (+14 −3)" },
      { stage: 2, kind: "ok", text: "tests passing: 73/73 in 12.4s" },
      { stage: 2, kind: "ok", text: "secret scan: 0 credentials in diff" },
      { stage: 3, kind: "gate", text: "approval gate: waiting for maintainer" },
      { stage: 4, kind: "ok", text: "opened PR #418 · rollback receipt ready" },
    ],
    result: "PR #418 opened · awaiting approval",
    pr: "PR #418",
  },
  {
    id: "review",
    cmd: "/review",
    role: "review",
    target: "PR #89",
    branch: "feat/write-gate",
    tone: "#5eead4",
    lines: [
      { stage: 0, kind: "cmd", text: "$ repohive /review #89" },
      { stage: 0, kind: "info", text: "fetching diff · 6 files, +112 −40" },
      { stage: 1, kind: "ok", text: "scope within allowlist ✓" },
      { stage: 2, kind: "ok", text: "0 leaks · path policy pinned to base_sha" },
      { stage: 2, kind: "info", text: "2 suggestions posted as review comments" },
      { stage: 3, kind: "gate", text: "approval gate: human review required" },
      { stage: 4, kind: "ok", text: "review submitted · checks green" },
    ],
    result: "reviewed · 2 suggestions",
    pr: "PR #89",
  },
  {
    id: "rebase",
    cmd: "/rebase",
    role: "rebase",
    target: "PR #412",
    branch: "repohive/rebase/412",
    tone: "#f0b35a",
    lines: [
      { stage: 0, kind: "cmd", text: "$ repohive /rebase #412" },
      { stage: 0, kind: "info", text: "PR #412 is 7 commits behind main" },
      { stage: 1, kind: "ok", text: "branch created: repohive/rebase/412" },
      { stage: 1, kind: "ok", text: "git rebase origin/main · clean" },
      { stage: 2, kind: "ok", text: "CI green · fast-forward verified" },
      { stage: 3, kind: "gate", text: "approval gate: waiting for maintainer" },
      { stage: 4, kind: "ok", text: "updated PR #412 · rollback receipt ready" },
    ],
    result: "rebased onto main · CI green",
    pr: "PR #412",
  },
  {
    id: "deps",
    cmd: "/bump-deps",
    role: "bump-deps",
    target: "next@16.2",
    branch: "repohive/deps/next-16",
    tone: "#7dd3fc",
    lines: [
      { stage: 0, kind: "cmd", text: "$ repohive /bump-deps" },
      { stage: 0, kind: "info", text: "outdated: next 16.0.4 → 16.2.1" },
      { stage: 1, kind: "ok", text: "branch created: repohive/deps/next-16" },
      { stage: 1, kind: "ok", text: "lockfile regenerated · audit 0 CVEs" },
      { stage: 2, kind: "ok", text: "build green · tests passing 73/73" },
      { stage: 3, kind: "gate", text: "approval gate: waiting for maintainer" },
      { stage: 4, kind: "ok", text: "opened PR #419 · rollback receipt ready" },
    ],
    result: "PR #419 opened · 0 CVEs",
    pr: "PR #419",
  },
];

function RoleIcon({ id, className }: { id: AgentId; className?: string }) {
  const c = className ?? "w-3.5 h-3.5";
  switch (id) {
    case "fix":
      return <Wrench className={c} />;
    case "deps":
      return <PackageCheck className={c} />;
    case "rebase":
      return <GitBranch className={c} />;
    case "review":
      return <ShieldCheck className={c} />;
    default:
      return <FileSearch className={c} />;
  }
}

const STEP_MS = 1150;
const HOLD_MS = 4200;

export function HiveHeroVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const [activeId, setActiveId] = useState<AgentId>("fix");
  const [stage, setStage] = useState<number>(STAGES.length - 1); // SSR shows a completed run
  const [manual, setManual] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [reduced, setReduced] = useState(false);

  const targetPointer = useRef({ x: 0.5, y: 0.42 });
  const currentPointer = useRef({ x: 0.5, y: 0.42 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Advance the run one pipeline stage at a time.
  useEffect(() => {
    if (reduced) {
      setStage(STAGES.length - 1);
      return;
    }
    if (stage < STAGES.length - 1) {
      const t = window.setTimeout(() => setStage((s) => s + 1), STEP_MS);
      return () => window.clearTimeout(t);
    }
    if (!manual) {
      const t = window.setTimeout(() => {
        setActiveId((prev) => AGENTS[(AGENTS.findIndex((a) => a.id === prev) + 1) % AGENTS.length].id);
        setStage(0);
        setRunKey((k) => k + 1);
      }, HOLD_MS);
      return () => window.clearTimeout(t);
    }
  }, [stage, manual, reduced, activeId, runKey]);

  // Pointer spotlight
  useEffect(() => {
    if (reduced) return;
    let rafId = 0;
    const tick = () => {
      const cur = currentPointer.current;
      const tgt = targetPointer.current;
      cur.x += (tgt.x - cur.x) * 0.1;
      cur.y += (tgt.y - cur.y) * 0.1;
      if (spotlightRef.current) {
        spotlightRef.current.style.background =
          "radial-gradient(360px circle at " + (cur.x * 100).toFixed(2) + "% " + (cur.y * 100).toFixed(2) + "%, rgba(194, 62, 27, 0.16), transparent 70%)";
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reduced]);

  const startRun = (id: AgentId) => {
    setActiveId(id);
    setManual(true);
    setStage(reduced ? STAGES.length - 1 : 0);
    setRunKey((k) => k + 1);
  };

  const agent = AGENTS.find((a) => a.id === activeId) ?? AGENTS[1];
  const done = stage >= STAGES.length - 1;
  const visibleLines = agent.lines.filter((l) => l.stage <= stage);
  const progress = stage / (STAGES.length - 1);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const el = containerRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        targetPointer.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      }}
      className="hive-card relative rounded-xl border border-panel-line bg-panel text-panel-fg overflow-hidden shadow-[0_24px_60px_-24px_rgba(20,20,19,0.55)]"
      aria-label="Interactive live-hive console: run RepoHive maintenance commands and watch agents move through the pipeline"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(247,245,240,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(247,245,240,0.10) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div ref={spotlightRef} className="pointer-events-none absolute inset-0" />

      {/* Title bar */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 border-b border-panel-line bg-panel-raised/90">
        <div className="flex items-center gap-2 text-xs font-mono text-panel-muted whitespace-nowrap shrink-0">
          <span className="flex gap-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-panel-line" />
            <span className="w-2 h-2 rounded-full bg-panel-line" />
            <span className="w-2 h-2 rounded-full bg-panel-line" />
          </span>
          <span className="text-panel-fg font-medium">live-hive</span>
          <span className="hidden sm:inline text-panel-faint">·</span>
          <span className="hidden sm:inline text-panel-faint">acme/monorepo</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono whitespace-nowrap shrink-0">
          <span className={"inline-flex items-center gap-1.5 px-2 py-0.5 rounded border " + (done ? "bg-ok/15 text-ok-bright border-ok/40" : "bg-accent/15 text-panel-fg border-accent/40")}>
            <span className={"w-1.5 h-1.5 rounded-full " + (done ? "bg-ok-bright" : "bg-accent animate-pulse")} />
            {done ? "run complete" : "running " + agent.cmd}
          </span>
        </div>
      </div>

      {/* Command pills */}
      <div className="relative z-10 flex flex-wrap items-center gap-1.5 px-4 pt-3" role="group" aria-label="Run a maintenance command">
        {AGENTS.map((a) => {
          const on = a.id === activeId;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => startRun(a.id)}
              aria-pressed={on}
              className={
                "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] transition-colors cursor-pointer " +
                (on
                  ? "border-accent/70 bg-accent/15 text-panel-fg"
                  : "border-panel-line bg-panel-raised/70 text-panel-muted hover:text-panel-fg hover:border-panel-faint")
              }
            >
              <RoleIcon id={a.id} className="w-3 h-3" />
              {a.cmd}
            </button>
          );
        })}
      </div>

      {/* Agent capsules */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 gap-1.5 px-4 pt-3">
        {AGENTS.map((a) => {
          const on = a.id === activeId;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => startRun(a.id)}
              aria-pressed={on}
              className={
                "hive-agent relative flex flex-col items-center gap-1.5 rounded-lg text-center border px-2 py-1.5 transition-all cursor-pointer min-w-0 " +
                (on ? "border-panel-faint bg-panel-raised" : "border-panel-line bg-panel-raised/50 hover:bg-panel-raised")
              }
              style={{ "--agent-tone": a.tone } as CSSProperties}
              aria-label={a.role + " agent, target " + a.target}
            >
              <span className={"hive-agent-glyph relative flex items-center justify-center w-7 h-7 rounded-md shrink-0 " + (on && !done ? "is-active" : "")}>
                <RoleIcon id={a.id} />
              </span>
              <span className="min-w-0 max-w-full leading-tight">
                <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-panel-fg">
                  <span className={"w-1.5 h-1.5 rounded-full shrink-0 " + (on ? (done ? "bg-ok-bright" : "bg-accent animate-pulse") : "bg-panel-faint/60")} />
                  <span className="truncate">{a.role}</span>
                </span>
                <span className="block font-mono text-[10px] text-panel-faint truncate">{on ? a.target : "idle"}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Pipeline */}
      <div className="relative z-10 px-4 pt-4 pb-1">
        <div className="relative mx-3 h-9">
          <div className="absolute left-0 right-0 top-[13px] h-px bg-panel-line" />
          <div
            className="absolute left-0 top-[13px] h-px bg-accent transition-[width] duration-700 ease-out"
            style={{ width: progress * 100 + "%" }}
          />
          {STAGES.map((s, i) => {
            const reached = i <= stage;
            const current = i === stage && !done;
            const left = (i / (STAGES.length - 1)) * 100;
            return (
              <div key={s} className="absolute top-0 -translate-x-1/2 flex flex-col items-center" style={{ left: left + "%" }}>
                <span
                  className={
                    "flex items-center justify-center w-[26px] h-[26px] rounded-full border font-mono text-[10px] transition-colors " +
                    (reached ? "border-accent bg-panel text-panel-fg" : "border-panel-line bg-panel text-panel-faint") +
                    (current ? " shadow-[0_0_0_4px_rgba(194,62,27,0.18)]" : "")
                  }
                >
                  {i < stage || (done && i === stage) ? <Check className="w-3 h-3 text-ok-bright" /> : i + 1}
                </span>
              </div>
            );
          })}
          {/* moving agent marker */}
          <div
            className="hive-runner absolute top-[-17px] -translate-x-1/2 transition-[left] duration-700 ease-out"
            style={{ left: progress * 100 + "%" }}
            aria-hidden="true"
          >
            <span className="flex items-center justify-center w-5 h-5 rounded-[5px] border border-accent bg-panel-raised text-panel-fg" style={{ color: agent.tone }}>
              <RoleIcon id={agent.id} className="w-3 h-3" />
            </span>
          </div>
        </div>
        <div className="relative mx-3 h-4 mt-1">
          {STAGES.map((s, i) => {
            const left = (i / (STAGES.length - 1)) * 100;
            const align = i === 0 ? "translate-x-0 -ml-[13px]" : i === STAGES.length - 1 ? "-translate-x-full ml-[13px]" : "-translate-x-1/2";
            return (
              <span
                key={s}
                className={"absolute top-0 font-mono text-[9.5px] sm:text-[10px] whitespace-nowrap " + align + " " + (i <= stage ? "text-panel-muted" : "text-panel-faint/70")}
                style={{ left: left + "%" }}
              >
                {i === STAGES.length - 1 ? (<><span className="sm:hidden">PR</span><span className="hidden sm:inline">{s}</span></>) : s}
              </span>
            );
          })}
        </div>
      </div>

      {/* Run log */}
      <div className="relative z-10 mx-4 mt-3 mb-3 rounded-lg border border-panel-line bg-panel-raised/70">
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-panel-line font-mono text-[10.5px] text-panel-faint">
          <span className="truncate">
            run · {agent.role} · {agent.target}
            {agent.branch !== "—" ? " · " + agent.branch : ""}
          </span>
          <button
            type="button"
            onClick={() => startRun(agent.id)}
            className="inline-flex items-center gap-1 text-panel-muted hover:text-panel-fg cursor-pointer shrink-0"
            aria-label={"Replay " + agent.cmd}
          >
            <RotateCcw className="w-3 h-3" />
            replay
          </button>
        </div>
        <div className="px-3 py-2 font-mono text-[10.5px] sm:text-[11px] leading-[1.65] h-[150px] overflow-hidden" aria-live="polite">
          {visibleLines.map((l, i) => (
            <div
              key={runKey + "-" + i}
              className={
                "hive-log-line whitespace-pre-wrap break-words " +
                (l.kind === "cmd" ? "text-panel-fg" : l.kind === "ok" ? "text-ok-bright" : l.kind === "gate" ? "text-[#f0b35a]" : "text-panel-muted")
              }
            >
              {l.kind === "ok" && !l.text.trim().endsWith("✓") ? "✓ " : l.kind === "gate" ? "◆ " : l.kind === "info" ? "› " : ""}
              {l.text}
            </div>
          ))}
          {!done && <div className="text-panel-faint"><span className="inline-block w-[6px] h-[11px] align-[-1px] bg-panel-faint animate-pulse" /></div>}
        </div>
      </div>

      {/* Footer status */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-2.5 border-t border-panel-line bg-panel/95 font-mono text-[11px]">
        <span className="inline-flex items-center gap-1.5 min-w-0 text-panel-muted">
          {done ? <CheckCircle2 className="w-3.5 h-3.5 text-ok-bright shrink-0" /> : <GitPullRequest className="w-3.5 h-3.5 text-panel-faint shrink-0" />}
          <span className="truncate">{done ? agent.result : STAGES[stage] + " · in progress"}</span>
        </span>
        <span className="text-panel-faint whitespace-nowrap shrink-0">{done ? agent.pr : agent.cmd}</span>
      </div>
    </div>
  );
}
