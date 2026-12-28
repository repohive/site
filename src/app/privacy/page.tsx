import type { Metadata } from "next";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "RepoHive Privacy Policy: Data, BYOK Keys & Telemetry",
  absoluteTitle: true,
  description:
    "How RepoHive handles GitHub repository metadata, encrypted bring-your-own-key (BYOK) LLM credentials, and telemetry on RepoHive Cloud and Self-Hosted deployments.",
  path: "/privacy",
});

import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd("Privacy Policy", "/privacy")) }}
      />
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 mx-auto max-w-3xl px-6 py-16 space-y-8">
        <header className="space-y-2 border-b border-line pb-6">
          <h1 className="font-display text-5xl">Privacy Policy</h1>
          <p className="font-mono text-xs text-muted">Effective December 18, 2026</p>
        </header>
        <section className="space-y-4 text-sm text-muted leading-relaxed">
          <p>
            RepoHive collects only the account details, GitHub installation metadata, encrypted
            workspace credentials, and run telemetry required to operate your autonomous maintenance
            workflows.
          </p>
          <p>
            Repository source code checked out inside ephemeral sandboxes is destroyed immediately
            when a workflow completes. We never train models on your proprietary source code.
          </p>
          <p>
            Workspace secrets (GitHub App private keys, webhook secrets, and BYOK LLM keys) are
            encrypted at rest using tenant-bound AES-GCM and isolated via PostgreSQL Row-Level
            Security. You may revoke or delete your credentials at any time from Workspace Settings.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
