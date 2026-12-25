import { Check } from "lucide-react";
import Link from "next/link";
import { PLATFORM_URL } from "@/lib/urls";

type Plan = {
  name: string;
  badge: string;
  price: string;
  unit: string;
  description: string;
  cta: string;
  href: string;
  external: boolean;
  featured: boolean;
  features: string[];
};

const PLANS: Plan[] = [
  {
    name: "Self-Hosted",
    badge: "MIT Open Source",
    price: "$0",
    unit: "forever",
    description: "Run the full RepoHive stack, including the console, on your own Linux server with Docker Compose.",
    cta: "Self-Host Free",
    href: "https://docs.repohive.stashdev.com/self-hosting",
    external: true,
    featured: false,
    features: [
      "Unlimited repositories on your own infrastructure",
      "All 7 bots: triage, fix, review, rebase, bump_deps, plan, build",
      "Concurrency limited only by your own server",
      "Bring your own LLM key (OpenAI, Anthropic, OpenRouter)",
      "Your own GitHub App via the setup wizard",
      "Code and keys stay on your infrastructure",
    ],
  },
  {
    name: "Cloud Free",
    badge: "Hosted",
    price: "$0",
    unit: "forever",
    description: "Hosted RepoHive for public repositories, using your own LLM key.",
    cta: "Start on RepoHive Cloud",
    href: PLATFORM_URL + "/signup?plan=free",
    external: true,
    featured: false,
    features: [
      "Up to 2 public repositories",
      "1 concurrent run",
      "60 sandbox minutes / month",
      "Triage, Fix, and Review bots",
      "Bring your own LLM key",
      "7-day log retention",
    ],
  },
  {
    name: "Cloud Pro",
    badge: "Most Popular",
    price: "$29",
    unit: "/ workspace / mo",
    description: "For active maintainers who want private repositories and the Rebase and Bump Deps bots.",
    cta: "Start on Cloud Free",
    href: PLATFORM_URL + "/signup?plan=pro",
    external: true,
    featured: true,
    features: [
      "Up to 10 repositories, private and public",
      "3 concurrent runs",
      "600 sandbox minutes / month",
      "Triage, Fix, and Review, plus Rebase and Bump Deps",
      "Live log streaming, 1-click PR rollback, and webhook replay",
      "Bring your own LLM key",
      "30-day log retention",
    ],
  },
  {
    name: "Cloud Team",
    badge: "Governance",
    price: "$99",
    unit: "/ workspace / mo",
    description: "For engineering teams that need approvals, audit trails, and the Plan and Build bots.",
    cta: "Start on Cloud Free",
    href: PLATFORM_URL + "/signup?plan=team",
    external: true,
    featured: false,
    features: [
      "Up to 9,999 active repositories, private and public",
      "10 concurrent runs",
      "3,000 sandbox minutes / month",
      "All 7 bots, including Plan and Build",
      "Team governance: human approval gates, global kill switch, and RBAC roles",
      "90-day audit trail",
      "Bring your own LLM key",
    ],
  },
  {
    name: "Cloud Enterprise",
    badge: "Custom",
    price: "Custom",
    unit: "",
    description: "For regulated organizations that need custom runners, SSO, and audit export.",
    cta: "Talk to Engineering",
    href: "/contact",
    external: false,
    featured: false,
    features: [
      "Up to 99,999 active repositories, private and public",
      "50 concurrent runs",
      "20,000 sandbox minutes / month",
      "All 7 bots",
      "SAML SSO and SCIM",
      "Custom ECS or self-hosted runners (beta)",
      "365-day audit export",
      "Dedicated support and SLA",
      "Bring your own LLM key",
    ],
  },
];

export function PricingClient() {
  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          return (
            <article
              key={plan.name}
              className={
                "rounded-xl border p-7 flex flex-col justify-between gap-6 " +
                (plan.featured
                  ? "border-panel bg-panel text-panel-fg shadow-lg"
                  : "border-line bg-surface text-ink")
              }
            >
              <div className="space-y-4">
                <div className="rh-display-flex-row rh-items-center rh-justify-between rh-gap-8">
                  <h2 className="font-semibold text-lg">{plan.name}</h2>
                  <span
                    className={
                      "font-mono text-[11px] px-2 py-0.5 rounded " +
                      (plan.featured
                        ? "bg-accent text-white"
                        : "bg-stone text-muted")
                    }
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-display text-5xl tracking-tight">{plan.price}</span>
                  <span className={plan.featured ? "text-xs text-panel-muted" : "text-xs text-muted"}>
                    {plan.unit}
                  </span>
                </div>

                <p className={plan.featured ? "text-sm text-panel-muted" : "text-sm text-muted"}>
                  {plan.description}
                </p>

                <ul className="space-y-2.5 pt-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check
                        className={
                          "w-4 h-4 shrink-0 mt-0.5 " +
                          (plan.featured ? "text-ok-bright" : "text-ok")
                        }
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.external ? (
                <a
                  href={plan.href}
                  className={
                    "block text-center px-4 py-2.5 rounded-md text-sm font-medium transition-colors " +
                    (plan.featured
                      ? "bg-accent text-white hover:bg-accent-hover"
                      : "bg-contrast text-contrast-fg hover:bg-accent")
                  }
                >
                  {plan.cta}
                </a>
              ) : (
                <Link
                  href={plan.href}
                  className="block text-center px-4 py-2.5 rounded-md text-sm font-medium bg-contrast text-contrast-fg hover:bg-accent transition-colors"
                >
                  {plan.cta}
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
