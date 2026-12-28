import type { Metadata } from "next";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ContactFormClient } from "@/components/ContactFormClient";

export const metadata: Metadata = pageMetadata({
  title: "Contact RepoHive: Enterprise, Self-Hosting & Support",
  absoluteTitle: true,
  description:
    "Contact the RepoHive team about Enterprise deployments, private VPC sandboxes, RepoHive Cloud plans, billing, or self-hosting the open-source MIT-licensed core.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd("Contact", "/contact")) }}
      />
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-8 py-16 sm:py-24 space-y-10">
        <div className="space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-accent">
            Contact
          </div>
          <h1 className="font-display text-5xl tracking-tight text-ink">
            Talk to the RepoHive team.
          </h1>
          <p className="text-base text-muted leading-relaxed">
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
