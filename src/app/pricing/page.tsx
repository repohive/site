import type { Metadata } from "next";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { PricingClient } from "@/components/PricingClient";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Self-host RepoHive free under the MIT license, or deploy managed multi-bot sandboxes on RepoHive Cloud.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pricing | RepoHive",
    description:
      "Transparent pricing for self-hosted MIT deployments, Team Cloud, and Enterprise workspaces.",
    url: "/pricing",
  },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f5f0] text-[#141413]">
      <PublicHeader />
      <main className="flex-1 max-w-6xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
            Pricing
          </div>
          <h1 className="font-display text-5xl sm:text-6xl tracking-tight text-[#141413]">
            Free to self-host. Predictable in the cloud.
          </h1>
          <p className="text-base text-[#52514c] leading-relaxed">
            Every plan includes the full 7-bot Hive, zero-credential sandboxes, and policy-pinned
            GitHub Write Gates.
          </p>
        </div>
        <PricingClient />
      </main>
      <PublicFooter />
    </div>
  );
}
