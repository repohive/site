import type { Metadata } from "next";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { PricingClient } from "@/components/PricingClient";

export const metadata: Metadata = pageMetadata({
  title: "RepoHive Pricing: Self-Hosted Free, Cloud Pro & Team",
  absoluteTitle: true,
  description:
    "RepoHive pricing: self-host the MIT-licensed core free, or use RepoHive Cloud Free with your own LLM key (BYOK), Pro at $29/mo, Team at $99/mo, or Enterprise.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd("Pricing", "/pricing")) }}
      />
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
            Cloud plans differ by concurrency, monthly sandbox minutes, private repository access, and which bots are included. Every plan runs bots in zero-credential sandboxes behind policy-pinned GitHub Write Gates.
          </p>
        </div>
        <PricingClient />
      </main>
      <PublicFooter />
    </div>
  );
}
