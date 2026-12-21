import type { Metadata } from "next";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { PricingClient } from "@/components/PricingClient";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Self-host RepoHive free under the MIT license, or use hosted RepoHive Cloud: Free, Pro $29/mo, Team $99/mo, or Enterprise.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pricing | RepoHive",
    description:
      "Pricing for Self-Hosted RepoHive and RepoHive Cloud Free, Pro, Team, and Enterprise.",
    url: "/pricing",
  },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-6xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="font-mono text-xs uppercase tracking-wider text-accent">
            Pricing
          </div>
          <h1 className="font-display text-5xl sm:text-6xl tracking-tight text-ink">
            Free to self-host. Predictable in the cloud.
          </h1>
          <p className="text-base text-muted leading-relaxed">
            Self-Hosted is free under MIT. RepoHive Cloud starts free with your own LLM key.
            Every plan runs bots in zero-credential sandboxes behind policy-pinned GitHub Write Gates.
          </p>
        </div>
        <PricingClient />
      </main>
      <PublicFooter />
    </div>
  );
}
