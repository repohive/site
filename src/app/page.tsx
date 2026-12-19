import Link from "next/link";
import { ArrowRight, Check, Lock, Terminal } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { AgentShowcase } from "@/components/AgentShowcase";
import { HiveHeroVisual } from "@/components/HiveHeroVisual";
import { DOCS_URL, PLATFORM_URL, SITE_URL } from "@/lib/urls";

const GUARANTEES = [
  {
    num: "01",
    title: "Zero credentials inside sandboxes",
    body: "The read-only clone token is deleted before the bot loop starts. Even if a hostile pull request attempts prompt injection, there are no GitHub tokens, API keys, or cloud credentials in the container to exfiltrate.",
  },
  {
    num: "02",
    title: "Policy pinned to base_sha",
    body: "Bot permissions, verification commands, and path allowlists are read exclusively from the repository's base commit—never from an untrusted pull request branch.",
  },
  {
    num: "03",
    title: "Deterministic GitHub Write Gate",
    body: "Sandboxed bots return a typed report and patch. Only the trusted control plane outside the container scans diffs for leaked secrets, checks scope limits, and opens pull requests or merges.",
  },
  {
    num: "04",
    title: "Multi-tenant Postgres RLS & encrypted BYOK",
    body: "Every tenant table enforces PostgreSQL Row-Level Security on tenant_id. Bring-your-own-key credentials and GitHub App PEM keys are encrypted at rest with tenant-bound AES-GCM.",
  },
];

const COMPARISON = [
  {
    feature: "Setup time",
    selfHosted: "2 minutes via 1-click GitHub App Manifest",
    cloud: "60 seconds via hosted GitHub App install",
  },
  {
    feature: "Sandbox execution",
    selfHosted: "Docker Compose or your own AWS ECS Fargate / E2B",
    cloud: "Managed isolated micro-sandboxes with egress allowlists",
  },
  {
    feature: "LLM keys & routing",
    selfHosted: "BYOK (OpenAI, Anthropic, OpenRouter via LiteLLM)",
    cloud: "Managed model pool or encrypted BYOK",
  },
  {
    feature: "Self-dogfooding bots",
    selfHosted: "Included — 1-click deploy to your own repo",
    cloud: "Included across connected repos",
  },
  {
    feature: "Database isolation",
    selfHosted: "Single-tenant or multi-tenant Postgres with RLS",
    cloud: "Managed Postgres with enforced tenant RLS",
  },
];

const FAQS = [
  {
    q: "Do I have to edit .env files or create GitHub Apps manually?",
    a: "No. Sign in to the platform console and open the Guided Setup Wizard. For self-hosted instances, a single click registers a pre-configured GitHub App via GitHub's App Manifest flow and saves encrypted credentials straight into Postgres.",
  },
  {
    q: "How do I activate bots on my repository without writing JSON by hand?",
    a: "Step 3 of the Guided Setup Wizard lets you pick a repository, toggle any of the 7 bots, select a stack preset (Python/uv, Node/pnpm, Go, Rust, or custom), preview the exact .agents/policy.json diff, and open a setup PR in one click.",
  },
  {
    q: "Can a malicious pull request modify .agents/policy.json to auto-merge itself?",
    a: "No. RepoHive always loads .agents/policy.json and .agents/environment.json from the trusted base commit SHA, and defaults to denying modifications to .agents/** and .github/workflows/**.",
  },
  {
    q: "Can I use RepoHive to maintain RepoHive itself (self-dogfooding)?",
    a: "Yes. Flip the Self-Dogfood toggle in the Guided Setup Wizard and RepoHive will generate and open a PR with .agents/ configuration on your chosen repo immediately.",
  },
];

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RepoHive",
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    sameAs: ["https://github.com/repohive"],
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "RepoHive",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Docker",
    url: SITE_URL,
    description:
      "Autonomous multi-bot engineering maintenance platform with 7 specialized bots operating inside zero-credential sandboxes.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f5f0] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#ddd8cc]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#ddd8cc] bg-[#ffffff] text-xs font-mono text-[#52514c]">
                <span className="w-2 h-2 rounded-full bg-[#c23e1b]" />
                7-bot autonomous hive · MIT self-hosted &amp; cloud
              </div>

              <h1 className="font-display text-5xl sm:text-6xl leading-[1.03] tracking-tight text-[#141413]">
                Small autonomous bots keeping your{" "}
                <span className="italic text-[#c23e1b]">entire codebase</span> green.
              </h1>

              <p className="text-base sm:text-lg text-[#52514c] leading-relaxed max-w-xl">
                RepoHive dispatches a coordinated hive of 7 specialized bots to triage issues,
                patch bugs, review pull requests, rebase stale branches, and upgrade dependencies
                inside zero-credential sandboxes—while every GitHub write passes through a
                deterministic policy gate.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={PLATFORM_URL + "/signup"}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#181816] text-[#f7f5f0] text-sm font-medium hover:bg-[#c23e1b] transition-colors"
                >
                  Deploy your Hive
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={DOCS_URL}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#c6bfb0] bg-[#ffffff] text-[#141413] text-sm font-medium hover:border-[#181816] transition-colors"
                >
                  <Terminal className="w-4 h-4" />
                  Read the docs
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#52514c]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                  Zero creds inside containers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                  1-click GitHub App setup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                  1-click PR rollbacks
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HiveHeroVisual />
            </div>
          </div>
        </section>

        {/* 7-Bot Hive Showcase */}
        <section id="agents" className="border-b border-[#ddd8cc] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
                The 7-Bot Hive
              </div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-[#141413]">
                Seven specialists. One deterministic Write Gate.
              </h2>
              <p className="text-base text-[#52514c] leading-relaxed">
                Each bot runs in an ephemeral sandbox with strict file allowlists and verification
                commands pinned to <code className="font-mono text-xs bg-[#efece4] px-1.5 py-0.5 rounded">base_sha</code>.
                Toggle any subset per repository from the console or <code className="font-mono text-xs bg-[#efece4] px-1.5 py-0.5 rounded">.agents/policy.json</code>.
              </p>
            </div>
            <AgentShowcase />
          </div>
        </section>

        {/* Security Architecture */}
        <section id="architecture" className="border-b border-[#ddd8cc] bg-[#efece4]/60 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
                <Lock className="w-3.5 h-3.5" />
                Defense-in-Depth Architecture
              </div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-[#141413]">
                Untrusted code never touches a GitHub token.
              </h2>
              <p className="text-base text-[#52514c] leading-relaxed">
                Import-boundary contracts enforced in CI guarantee that agent loops, LLM routers,
                and sandbox runners cannot even import the GitHub writer package.
              </p>
            </div>

            <ArchitectureDiagram />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {GUARANTEES.map((g) => (
                <article
                  key={g.num}
                  className="rounded-lg border border-[#ddd8cc] bg-[#ffffff] p-6 space-y-2.5"
                >
                  <div className="font-mono text-xs text-[#c23e1b] font-semibold">{g.num}</div>
                  <h3 className="font-semibold text-base text-[#141413]">{g.title}</h3>
                  <p className="text-sm text-[#52514c] leading-relaxed">{g.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Self-Hosted vs Cloud Comparison */}
        <section className="border-b border-[#ddd8cc] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
                Deployment Modes
              </div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-[#141413]">
                Self-host on your own VPS, or run on RepoHive Cloud.
              </h2>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#ddd8cc] bg-[#ffffff]">
              <table className="w-full text-left border-collapse text-[13px] sm:text-sm">
                <thead>
                  <tr className="border-b border-[#ddd8cc] bg-[#efece4]/70">
                    <th className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-mono text-xs uppercase tracking-wider text-[#52514c] break-words">
                      Capability
                    </th>
                    <th className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-semibold text-[#141413]">
                      Self-Hosted (MIT)
                    </th>
                    <th className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-semibold text-[#141413]">
                      RepoHive Cloud
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ddd8cc]">
                  {COMPARISON.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-medium text-[#141413]">{row.feature}</td>
                      <td className="py-3 px-2.5 sm:py-3.5 sm:px-5 text-[#52514c]">{row.selfHosted}</td>
                      <td className="py-3 px-2.5 sm:py-3.5 sm:px-5 text-[#52514c]">{row.cloud}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-b border-[#ddd8cc] bg-[#efece4]/50 py-16 sm:py-24">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="space-y-2">
              <div className="font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
                Frequently Asked Questions
              </div>
              <h2 className="font-display text-4xl tracking-tight text-[#141413]">
                How teams adopt RepoHive safely.
              </h2>
            </div>

            <div className="divide-y divide-[#ddd8cc] border-y border-[#ddd8cc]">
              {FAQS.map((item) => (
                <article key={item.q} className="py-6 space-y-2">
                  <h3 className="font-semibold text-base text-[#141413]">{item.q}</h3>
                  <p className="text-sm text-[#52514c] leading-relaxed">{item.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[#181816] text-[#f7f5f0] py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl tracking-tight">
              Put the Hive to work on your repositories today.
            </h2>
            <p className="text-sm sm:text-base text-[#c9c4b8] max-w-2xl mx-auto leading-relaxed">
              Start in dry-run mode to inspect proposed diffs with zero writes, or enable
              policy-gated PRs in under two minutes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={PLATFORM_URL + "/signup"}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#c23e1b] text-[#f7f5f0] text-sm font-medium hover:bg-[#a63315] transition-colors"
              >
                Open Platform Console
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#3a3934] text-[#f7f5f0] text-sm font-medium hover:border-[#f7f5f0] transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
