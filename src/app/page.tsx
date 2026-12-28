import Link from "next/link";
import { ArrowRight, Check, Lock, Terminal } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { AgentShowcase } from "@/components/AgentShowcase";
import { HiveHeroVisual } from "@/components/HiveHeroVisual";
import { HeroMeshBackground } from "@/components/HeroMeshBackground";
import { DOCS_URL, PLATFORM_URL, SITE_URL } from "@/lib/urls";
import { ORGANIZATION_ID, WEBSITE_ID, jsonLdScript } from "@/lib/seo";

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Connect GitHub",
    body: "Install the RepoHive GitHub App on the repositories you want maintained, on Cloud or on your own server.",
  },
  {
    num: "02",
    title: "Add .agents/ by pull request",
    body: "The setup wizard opens a pull request with .agents/environment.json and .agents/policy.json, so you review the rules before anything runs.",
  },
  {
    num: "03",
    title: "Trigger a bot",
    body: "Open an issue for triage, or comment /repohive fix, /repohive review, /repohive rebase, or /repohive bump-deps.",
  },
  {
    num: "04",
    title: "Review the result",
    body: "The bot runs your test commands in a sandbox, and the write gate posts a comment, a review, or a pull request for you to approve.",
  },
];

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
    feature: "Best for",
    cloud: "Developers and teams who want bots running without operating servers",
    selfHosted: "Teams that want code and keys on their own infrastructure",
  },
  {
    feature: "Setup",
    cloud: "Sign up, install the hosted RepoHive GitHub App, add your LLM key",
    selfHosted: "Linux server with Docker Compose, HTTPS, and your own GitHub App",
  },
  {
    feature: "Where it runs",
    cloud: "Hosted by RepoHive",
    selfHosted: "Your server: Postgres, Temporal, API, worker, and console",
  },
  {
    feature: "Code & keys",
    cloud: "Stored in RepoHive's hosted Postgres with tenant isolation and encryption",
    selfHosted: "Stay in your own Postgres",
  },
  {
    feature: "LLM billing",
    cloud: "Bring your own OpenAI, Anthropic, or OpenRouter key",
    selfHosted: "Bring your own OpenAI, Anthropic, or OpenRouter key",
  },
  {
    feature: "Bots",
    cloud: "Depends on plan: Free includes triage, fix, and review",
    selfHosted: "All 7 bots",
  },
  {
    feature: "Price",
    cloud: "Free plan, then Pro $29/mo or Team $99/mo",
    selfHosted: "Free, MIT license",
  },
  {
    feature: "Console",
    cloud: "platform.repohive.stashdev.com",
    selfHosted: "Your own domain",
  },
];

const FAQS = [
  {
    q: "What is RepoHive?",
    a: "RepoHive is a GitHub maintenance bot platform. Seven bots (triage, fix, review, rebase, bump deps, plan, and build) triage issues, fix bugs, review pull requests, rebase stale branches, and update dependencies. Each bot runs in a zero-credential sandbox, and every change lands as a pull request or comment for you to review. You can use RepoHive Cloud or self-host the MIT-licensed stack.",
  },
  {
    q: "How is RepoHive different from Dependabot or Renovate?",
    a: "Dependabot and Renovate focus on dependency update pull requests. RepoHive includes a Bump Deps bot for dependency updates, and adds bots that triage issues, fix bugs, review pull requests, rebase stale branches, and turn approved plans into code. RepoHive bots run in sandboxes with no credentials, and GitHub writes go through a policy-checked Write Gate.",
  },
  {
    q: "Can I self-host RepoHive for free?",
    a: "Yes. RepoHive Self-Hosted is free under the MIT license. You run the full stack, including the console, on your own Linux server with Docker Compose, and your code and keys stay on your infrastructure.",
  },
  {
    q: "Do RepoHive bots have direct GitHub write access?",
    a: "No. The read-only clone token is deleted before the bot loop starts, so there are no GitHub tokens inside the sandbox. Bots return a typed report and patch, and only the trusted control plane writes to GitHub through the Write Gate, which scans diffs for leaked secrets and checks scope limits first.",
  },
  {
    q: "What is the difference between RepoHive Cloud and Self-Hosted?",
    a: "They run the same bots, sandboxes, and policy engine. On RepoHive Cloud we host everything and you sign in at platform.repohive.stashdev.com. Self-Hosted runs the same MIT-licensed stack, including the console, on your own server.",
  },
  {
    q: "Do I need to run a server?",
    a: "Not on RepoHive Cloud. To self-host, you need a Linux server with Docker, a domain, and HTTPS. The console's Guided Setup Wizard then registers your GitHub App.",
  },
  {
    q: "Which LLM keys work?",
    a: "RepoHive uses your own key (BYOK) from OpenAI, Anthropic, or OpenRouter. Keys are encrypted at rest, and you choose the default model in the console.",
  },
  {
    q: "How do I activate bots on my repository without writing JSON by hand?",
    a: "The Guided Setup Wizard lets you pick a repository, toggle bots, select a stack preset, preview the generated .agents/policy.json, and open a setup pull request.",
  },
  {
    q: "Can a malicious pull request modify .agents/policy.json to auto-merge itself?",
    a: "No. RepoHive always loads .agents/policy.json and .agents/environment.json from the trusted base commit SHA, and path deny rules block changes to protected paths such as .agents/** and .github/**.",
  },
  {
    q: "Can bots merge on their own?",
    a: "Only if you configure auto-merge in .agents/policy.json for specific authors and paths. Otherwise every change lands as a pull request or comment for you to review.",
  },
];

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    name: "RepoHive",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, Cloud",
    url: SITE_URL,
    description:
      "GitHub maintenance bots that triage issues, fix bugs, review pull requests, rebase branches, and update dependencies inside zero-credential sandboxes.",
    license: "https://opensource.org/license/mit",
    isAccessibleForFree: true,
    publisher: { "@id": ORGANIZATION_ID },
    softwareHelp: {
      "@type": "CreativeWork",
      url: DOCS_URL,
    },
    downloadUrl: "https://github.com/repohive/core",
    offers: [
      {
        "@type": "Offer",
        name: "RepoHive Cloud Free",
        price: "0",
        priceCurrency: "USD",
        url: SITE_URL + "/pricing",
      },
      {
        "@type": "Offer",
        name: "RepoHive Cloud Pro",
        price: "29",
        priceCurrency: "USD",
        url: SITE_URL + "/pricing",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "29",
          priceCurrency: "USD",
          billingDuration: "P1M",
        },
      },
      {
        "@type": "Offer",
        name: "RepoHive Cloud Team",
        price: "99",
        priceCurrency: "USD",
        url: SITE_URL + "/pricing",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "99",
          priceCurrency: "USD",
          billingDuration: "P1M",
        },
      },
      {
        "@type": "Offer",
        name: "Self-Hosted (MIT)",
        price: "0",
        priceCurrency: "USD",
        url: DOCS_URL + "/self-hosting",
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    isPartOf: { "@id": WEBSITE_ID },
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
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(JSON_LD) }}
      />
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Hero */}
        <section className="relative isolate overflow-hidden border-b border-line">
          <HeroMeshBackground />
          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line bg-surface text-xs font-mono text-muted">
                <span className="w-2 h-2 rounded-full bg-accent" />
                Open source (MIT) · RepoHive Cloud &amp; Self-Hosted
              </div>

              <h1 className="font-display text-5xl sm:text-6xl leading-[1.03] tracking-tight text-ink">
                Maintenance bots for your{" "}
                <span className="italic text-accent">GitHub repos</span>.
              </h1>

              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                RepoHive puts a team of maintenance bots on your repositories. They triage issues,
                fix bugs, review pull requests, rebase stale branches, and update dependencies.
                Every change is tested in a sandbox and lands as a pull request you approve.
                Use it on RepoHive Cloud in minutes, or run the same MIT-licensed stack on your own server.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={PLATFORM_URL}
                  className="rh-button rh-button-primary rh-button-lg rh-gap-8"
                >
                  Start on RepoHive Cloud
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={DOCS_URL + "/self-hosting"}
                  className="rh-button rh-button-lg rh-gap-8"
                >
                  <Terminal className="w-4 h-4" />
                  Self-Host Free
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-muted">
                <span className="rh-display-inline-flex rh-items-center rh-gap-6">
                  <Check className="w-3.5 h-3.5 text-ok" />
                  Zero creds inside containers
                </span>
                <span className="rh-display-inline-flex rh-items-center rh-gap-6">
                  <Check className="w-3.5 h-3.5 text-ok" />
                  1-click GitHub App setup
                </span>
                <span className="rh-display-inline-flex rh-items-center rh-gap-6">
                  <Check className="w-3.5 h-3.5 text-ok" />
                  1-click PR rollbacks
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HiveHeroVisual />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-b border-line py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-accent">How it works</div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-ink">
                From GitHub install to your first bot pull request.
              </h2>
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {HOW_IT_WORKS.map((step) => (
                <li key={step.num} className="rounded-lg border border-line bg-surface p-6 space-y-2.5">
                  <div className="font-mono text-xs text-accent font-semibold">{step.num}</div>
                  <h3 className="font-semibold text-base text-ink">{step.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 7-Bot Hive Showcase */}
        <section id="agents" className="border-b border-line py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-accent">
                The 7-Bot Hive
              </div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-ink">
                Seven specialists. One deterministic Write Gate.
              </h2>
              <p className="text-base text-muted leading-relaxed">
                Each bot runs in an ephemeral sandbox with strict file allowlists and verification
                commands pinned to <code className="font-mono text-xs bg-stone px-1.5 py-0.5 rounded">base_sha</code>.
                Toggle any subset per repository from the console or <code className="font-mono text-xs bg-stone px-1.5 py-0.5 rounded">.agents/policy.json</code>.
              </p>
            </div>
            <AgentShowcase />
          </div>
        </section>

        {/* Security Architecture */}
        <section id="architecture" className="border-b border-line bg-stone/60 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
                <Lock className="w-3.5 h-3.5" />
                Defense-in-Depth Architecture
              </div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-ink">
                Untrusted code never touches a GitHub token.
              </h2>
              <p className="text-base text-muted leading-relaxed">
                Import-boundary contracts enforced in CI guarantee that agent loops, LLM routers,
                and sandbox runners cannot even import the GitHub writer package.
              </p>
            </div>

            <ArchitectureDiagram />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {GUARANTEES.map((g) => (
                <article
                  key={g.num}
                  className="rounded-lg border border-line bg-surface p-6 space-y-2.5"
                >
                  <div className="font-mono text-xs text-accent font-semibold">{g.num}</div>
                  <h3 className="font-semibold text-base text-ink">{g.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{g.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Cloud vs Self-Hosted */}
        <section id="deployment" className="border-b border-line py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-accent">
                Two ways to run RepoHive
              </div>
              <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-ink">
                RepoHive Cloud or Self-Hosted. Same bots, same guardrails.
              </h2>
              <p className="text-base text-muted leading-relaxed">
                The console at platform.repohive.stashdev.com is the hosted RepoHive Cloud console.
                Self-hosters run that same console on their own server.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <article className="rounded-xl border border-ink bg-surface p-6 sm:p-7 flex flex-col gap-4">
                <div className="font-mono text-xs uppercase tracking-wider text-accent">Hosted</div>
                <h3 className="font-display text-3xl text-ink">RepoHive Cloud</h3>
                <p className="text-sm text-muted leading-relaxed">
                  Nothing to deploy. Sign in, install the GitHub App, add your own LLM key, and merge
                  the setup pull request that adds <code className="font-mono text-xs bg-stone px-1.5 py-0.5 rounded">.agents/</code> to your repo.
                </p>
                <a
                  href={PLATFORM_URL}
                  className="rh-button rh-button-primary rh-gap-8 mt-auto"
                >
                  Start on RepoHive Cloud
                  <ArrowRight className="w-4 h-4" />
                </a>
              </article>
              <article className="rh-card rh-card-padding-lg p-6 sm:p-7 flex flex-col gap-4">
                <div className="font-mono text-xs uppercase tracking-wider text-accent">MIT license</div>
                <h3 className="font-display text-3xl text-ink">RepoHive Self-Hosted</h3>
                <p className="text-sm text-muted leading-relaxed">
                  Run the full stack on your own Linux server with Docker Compose. Your code, GitHub
                  App keys, and LLM keys stay on your infrastructure.
                </p>
                <a
                  href={DOCS_URL + "/self-hosting"}
                  className="rh-button rh-gap-8 mt-auto"
                >
                  <Terminal className="w-4 h-4" />
                  Self-Host Free
                </a>
              </article>
            </div>

            <div className="overflow-x-auto rounded-lg border border-line bg-surface">
              <table className="w-full text-left border-collapse text-[13px] sm:text-sm">
                <thead>
                  <tr className="border-b border-line bg-stone/70">
                    <th className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-mono text-xs uppercase tracking-wider text-muted break-words">
                      Compare
                    </th>
                    <th className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-semibold text-ink">
                      RepoHive Cloud
                    </th>
                    <th className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-semibold text-ink">
                      Self-Hosted (MIT)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {COMPARISON.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-2.5 sm:py-3.5 sm:px-5 font-medium text-ink">{row.feature}</td>
                      <td className="py-3 px-2.5 sm:py-3.5 sm:px-5 text-muted">{row.cloud}</td>
                      <td className="py-3 px-2.5 sm:py-3.5 sm:px-5 text-muted">{row.selfHosted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-b border-line bg-stone/50 py-16 sm:py-24">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="space-y-2">
              <div className="font-mono text-xs uppercase tracking-wider text-accent">
                Frequently Asked Questions
              </div>
              <h2 className="font-display text-4xl tracking-tight text-ink">
                RepoHive questions, answered.
              </h2>
            </div>

            <div className="divide-y divide-line border-y border-line">
              {FAQS.map((item) => (
                <article key={item.q} className="py-6 space-y-2">
                  <h3 className="font-semibold text-base text-ink">{item.q}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-panel text-panel-fg py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl tracking-tight">
              Put the Hive to work on your repositories today.
            </h2>
            <p className="text-sm sm:text-base text-panel-muted max-w-2xl mx-auto leading-relaxed">
              Start on RepoHive Cloud, or self-host the MIT-licensed stack on your own server.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={PLATFORM_URL}
                className="rh-button rh-button-primary rh-button-lg rh-gap-8"
              >
                Start on RepoHive Cloud
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={DOCS_URL + "/self-hosting"}
                className="rh-button rh-button-lg rh-gap-8"
              >
                Self-Host Free
              </a>
              <Link
                href="/pricing"
                className="rh-button rh-button-ghost rh-button-lg rh-gap-8"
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
