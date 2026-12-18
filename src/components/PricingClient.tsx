"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Link from "next/link";
import { PLATFORM_URL } from "@/lib/urls";

const PLANS = [
  {
    name: "Self-Hosted",
    badge: "MIT Open Source",
    monthly: 0,
    yearly: 0,
    description: "Run the entire RepoHive stack on your own Linux VPS, Oracle Cloud, or Kubernetes cluster.",
    cta: "Self-Host Guide",
    href: "https://docs.repohive.stashdev.com/self-hosting",
    external: true,
    featured: false,
    features: [
      "All 7 autonomous bots (triage, fix, review, rebase, bump_deps, plan, build)",
      "Unlimited repositories & self-dogfooding",
      "BYOK LLM providers (OpenAI, Anthropic, OpenRouter via LiteLLM)",
      "Docker, AWS ECS Fargate & E2B sandbox drivers",
      "PostgreSQL RLS & encrypted secrets at rest",
    ],
  },
  {
    name: "Team Cloud",
    badge: "Most Popular",
    monthly: 49,
    yearly: 39,
    description: "Managed micro-sandboxes, instant GitHub App install, and team approval queues.",
    cta: "Start Free Trial",
    href: PLATFORM_URL + "/signup?plan=team",
    external: true,
    featured: true,
    features: [
      "Up to 15 connected repositories",
      "1,000 managed sandbox runs / month",
      "Real-time SSE log streaming & 1-click PR rollbacks",
      "Global kill switch, repo pause & approval gates",
      "Managed model pool or encrypted BYOK",
    ],
  },
  {
    name: "Enterprise",
    badge: "Dedicated",
    monthly: 249,
    yearly: 199,
    description: "Dedicated VPC workers, custom SLA, SAML SSO, and organization-wide policy templates.",
    cta: "Talk to Engineering",
    href: "/contact",
    external: false,
    featured: false,
    features: [
      "Unlimited repositories & dedicated Temporal workers",
      "Custom egress allowlists & air-gapped runner support",
      "Audit log export & SOC2 compliance package",
      "Custom 20-gate feature entitlements & beta flags",
      "Priority Slack & engineering support",
    ],
  },
];

export function PricingClient() {
  const [annual, setAnnual] = useState(true);

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-center gap-3">
        <span className={annual ? "text-sm text-[#52514c]" : "text-sm font-semibold text-[#141413]"}>
          Monthly
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={annual}
          aria-label="Toggle annual billing"
          onClick={() => setAnnual((v) => !v)}
          className="relative inline-flex h-6 w-11 items-center rounded-full bg-[#181816] transition-colors cursor-pointer"
        >
          <span
            className={
              "inline-block h-4 w-4 transform rounded-full bg-[#f7f5f0] transition-transform " +
              (annual ? "translate-x-6" : "translate-x-1")
            }
          />
        </button>
        <span className={annual ? "text-sm font-semibold text-[#141413]" : "text-sm text-[#52514c]"}>
          Annual{" "}
          <span className="ml-1 font-mono text-xs px-1.5 py-0.5 rounded bg-[#c23e1b]/10 text-[#c23e1b]">
            Save 20%
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const price = annual ? plan.yearly : plan.monthly;
          return (
            <article
              key={plan.name}
              className={
                "rounded-xl border p-7 flex flex-col justify-between gap-6 " +
                (plan.featured
                  ? "border-[#181816] bg-[#181816] text-[#f7f5f0] shadow-lg"
                  : "border-[#ddd8cc] bg-[#ffffff] text-[#141413]")
              }
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-lg">{plan.name}</h2>
                  <span
                    className={
                      "font-mono text-[11px] px-2 py-0.5 rounded " +
                      (plan.featured
                        ? "bg-[#c23e1b] text-[#f7f5f0]"
                        : "bg-[#efece4] text-[#52514c]")
                    }
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-display text-5xl tracking-tight">${price}</span>
                  <span className={plan.featured ? "text-xs text-[#b8b3a6]" : "text-xs text-[#52514c]"}>
                    {price === 0 ? "forever" : "/ workspace / mo"}
                  </span>
                </div>

                <p className={plan.featured ? "text-sm text-[#c9c4b8]" : "text-sm text-[#52514c]"}>
                  {plan.description}
                </p>

                <ul className="space-y-2.5 pt-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check
                        className={
                          "w-4 h-4 shrink-0 mt-0.5 " +
                          (plan.featured ? "text-[#5eead4]" : "text-[#0f766e]")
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
                      ? "bg-[#c23e1b] text-[#f7f5f0] hover:bg-[#a63315]"
                      : "bg-[#181816] text-[#f7f5f0] hover:bg-[#c23e1b]")
                  }
                >
                  {plan.cta}
                </a>
              ) : (
                <Link
                  href={plan.href}
                  className="block text-center px-4 py-2.5 rounded-md text-sm font-medium bg-[#181816] text-[#f7f5f0] hover:bg-[#c23e1b] transition-colors"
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
