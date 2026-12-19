"use client";

import { useState } from "react";

interface AgentSpec {
  id: string;
  name: string;
  trigger: string;
  summary: string;
  sandboxBehavior: string;
  writeGateAction: string;
  policySnippet: string;
}

const AGENTS: AgentSpec[] = [
  {
    id: "triage",
    name: "Triage",
    trigger: "issues.opened · /triage",
    summary:
      "Reads newly opened issues against the repository tree, reproduces stack traces, classifies severity, and proposes labels or a scoped /fix command.",
    sandboxBehavior: "Read-only workspace inspection. Never modifies files or pushes commits.",
    writeGateAction: "Posts a structured diagnosis comment and applies approved labels.",
    policySnippet: `"triage": {
  "enabled": true,
  "allow": ["**"],
  "autoMerge": false
}`,
  },
  {
    id: "fix",
    name: "Fix",
    trigger: "/fix · label: repohive:fix",
    summary:
      "Reproduces the failing behavior inside an isolated container, writes the minimal patch within allowed path globs, and runs your repo's lint and test suite.",
    sandboxBehavior: "Runs repo verify commands inside Docker/ECS/E2B with no secrets mounted.",
    writeGateAction: "Scans diff for secrets, checks path allow/deny rules, and opens a PR.",
    policySnippet: `"fix": {
  "enabled": true,
  "allow": ["src/**", "tests/**"],
  "deny": [".github/workflows/**", ".agents/**"]
}`,
  },
  {
    id: "review",
    name: "Review",
    trigger: "pull_request.opened · /review",
    summary:
      "Audits pull request diffs for logic bugs, security regressions, missing test coverage, and policy compliance before posting inline feedback.",
    sandboxBehavior: "Inspects base and head trees, runs checks, produces a typed ReviewReport.",
    writeGateAction: "Submits review comments and optionally auto-merges safe, verified PRs.",
    policySnippet: `"review": {
  "enabled": true,
  "autoMerge": {
    "authors": "maintainers",
    "paths": ["docs/**", "tests/**"]
  }
}`,
  },
  {
    id: "rebase",
    name: "Rebase",
    trigger: "/rebase · branch behind base",
    summary:
      "Rebases stale pull requests onto the latest default branch, resolves mechanical conflicts, and re-runs verification checks.",
    sandboxBehavior: "Rebases locally in the ephemeral container and runs full verification.",
    writeGateAction: "Pushes the verified rebased head commit through the trusted write gate.",
    policySnippet: `"rebase": {
  "enabled": true,
  "allow": ["**"],
  "maxFilesChanged": 20
}`,
  },
  {
    id: "bump_deps",
    name: "Bump Deps",
    trigger: "schedule · /bump-deps",
    summary:
      "Updates outdated Python, Node, Go, or Rust dependencies in isolated PRs, regenerating lockfiles and proving tests stay green.",
    sandboxBehavior: "Egress allowlisted only to package registries (PyPI, npm, crates.io).",
    writeGateAction: "Opens a focused dependency PR with changelog and verification output.",
    policySnippet: `"bump_deps": {
  "enabled": true,
  "allow": ["pyproject.toml", "uv.lock", "package.json", "pnpm-lock.yaml"]
}`,
  },
  {
    id: "plan",
    name: "Plan",
    trigger: "/plan · label: repohive:plan",
    summary:
      "Breaks a larger feature issue into an ordered, file-scoped task graph with explicit dependencies for maintainer sign-off.",
    sandboxBehavior: "Analyzes module boundaries and produces a DAG of PlanItems.",
    writeGateAction: "Creates a Plan Board in the dashboard and posts the roadmap on the issue.",
    policySnippet: `"plan": {
  "enabled": true,
  "allow": ["**"]
}`,
  },
  {
    id: "build",
    name: "Build",
    trigger: "Plan task approved · /build",
    summary:
      "Executes approved plan tasks sequentially, strictly confined to each task's declared file scope and verification gates.",
    sandboxBehavior: "Implements one scoped task at a time; fails closed if files escape scope.",
    writeGateAction: "Requires explicit write approval before opening the implementation PR.",
    policySnippet: `"build": {
  "enabled": true,
  "requireWriteApproval": true,
  "maxDiffLines": 600
}`,
  },
];

export function AgentShowcase() {
  const [selected, setSelected] = useState<string>("fix");
  const active = AGENTS.find((a) => a.id === selected) ?? AGENTS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div
        role="tablist"
        aria-label="RepoHive maintenance agents"
        className="lg:col-span-4 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0"
      >
        {AGENTS.map((agent, index) => {
          const isActive = agent.id === active.id;
          return (
            <button
              key={agent.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelected(agent.id)}
              className={`shrink-0 text-left px-4 py-3 rounded-lg border transition-colors flex items-baseline justify-between gap-3 ${
                isActive
                  ? "bg-[#181816] text-[#f7f5f0] border-[#181816]"
                  : "bg-white text-[#141413] border-[#ddd8cc] hover:border-[#141413]"
              }`}
            >
              <span className="font-medium text-sm">{agent.name}</span>
              <span
                className={`font-mono text-xs ${
                  isActive ? "text-[#b8b3a6]" : "text-[#52514c]"
                }`}
              >
                0{index + 1}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="lg:col-span-8 rounded-xl border border-[#ddd8cc] bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#efece4] pb-4">
          <h3 className="font-display text-3xl text-[#141413]">{active.name} Agent</h3>
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#efece4] text-[#52514c]">
            {active.trigger}
          </span>
        </div>

        <p className="text-[15px] text-[#52514c] leading-relaxed">{active.summary}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="rounded-lg border border-[#ddd8cc] bg-[#f7f5f0] p-4">
            <div className="text-xs font-semibold text-[#141413] mb-1">Inside the sandbox</div>
            <p className="text-sm text-[#52514c] leading-relaxed">{active.sandboxBehavior}</p>
          </div>
          <div className="rounded-lg border border-[#ddd8cc] bg-[#f7f5f0] p-4">
            <div className="text-xs font-semibold text-[#141413] mb-1">At the write gate</div>
            <p className="text-sm text-[#52514c] leading-relaxed">{active.writeGateAction}</p>
          </div>
        </div>

        <div>
          <div className="text-xs font-mono text-[#52514c] mb-2">.agents/policy.json</div>
          <pre className="rounded-lg bg-[#181816] text-[#e8e4da] p-3 sm:p-4 text-[11px] sm:text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            <code>{active.policySnippet}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
