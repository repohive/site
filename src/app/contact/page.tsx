import type { Metadata } from "next";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ContactFormClient } from "@/components/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach the RepoHive engineering team for enterprise deployments, VPC sandboxes, or self-hosting support.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f7f5f0] text-[#141413]">
      <PublicHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-10">
        <div className="space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
            Contact
          </div>
          <h1 className="font-display text-5xl tracking-tight text-[#141413]">
            Talk to the RepoHive team.
          </h1>
          <p className="text-base text-[#52514c] leading-relaxed">
            Questions about self-hosting on your own cloud, dedicated Temporal workers, or custom
            policy guardrails? Send us a note directly.
          </p>
        </div>
        <ContactFormClient />
      </main>
      <PublicFooter />
    </div>
  );
}
