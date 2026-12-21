import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About RepoHive: Sandboxed GitHub Maintenance Bots",
  description:
    "Why RepoHive runs maintenance bots in zero-credential sandboxes and writes to GitHub only through a deterministic Write Gate, on RepoHive Cloud or Self-Hosted.",
  path: "/about",
});

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <article className="mx-auto max-w-4xl px-6 py-16 lg:py-24 space-y-14">
          <header className="space-y-4 border-b border-line pb-10">
            <p className="font-mono text-xs text-muted">Engineering Thesis</p>
            <h1 className="font-display text-5xl sm:text-6xl leading-[1.06] text-ink">
              Maintenance software should earn trust through architecture, not promises.
            </h1>
            <p className="text-lg text-muted leading-relaxed max-w-2xl">
              RepoHive started with a simple observation: engineering teams spend a third of their
              week triaging issues, rebasing pull requests, bumping dependencies, and reviewing
              mechanical diffs—yet handing broad GitHub write tokens to an LLM runner is unacceptable.
            </p>
          </header>

          <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <h2 className="md:col-span-4 font-semibold text-base text-ink">
              Zero-credential by construction
            </h2>
            <div className="md:col-span-8 space-y-4 text-[15px] text-muted leading-relaxed">
              <p>
                Every RepoHive agent executes inside a disposable sandbox container (Docker locally,
                ECS Fargate or E2B in production). Before the model receives a single prompt, the
                short-lived read-only clone token is deleted from disk and environment variables.
              </p>
              <p>
                When the agent finishes, it emits a typed report and a patch. Only the trusted
                control plane outside the sandbox verifies that the diff respects the base commit&apos;s
                path allowlists, contains no leaked secrets, and passes repository verification commands
                before opening a pull request or merging.
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-12 gap-8 border-t border-line pt-10">
            <h2 className="md:col-span-4 font-semibold text-base text-ink">
              Open-core and self-hostable from day one
            </h2>
            <div className="md:col-span-8 space-y-4 text-[15px] text-muted leading-relaxed">
              <p>
                Security-conscious teams shouldn&apos;t have to ship proprietary source code to a third
                party to get autonomous maintenance. RepoHive runs identically on your own laptop
                via Docker Compose, inside your AWS VPC via Terraform, or on hosted RepoHive Cloud.
              </p>
              <p>
                And because setting up GitHub Apps, webhook secrets, and policy files by hand used to
                be tedious, we built the Guided Setup Wizard directly behind the dashboard login wall—so
                anyone can register a GitHub App, encrypt their LLM keys, and start
                bots in under two minutes.
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-surface p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="font-display text-3xl text-ink">Ready to put your repos on autopilot?</h2>
              <p className="text-sm text-muted">
                Create a free workspace or talk to us about dedicated VPC deployment.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="px-4 py-2.5 rounded-md border border-ink text-sm font-medium text-ink hover:bg-contrast hover:text-contrast-fg"
              >
                Contact us
              </Link>
            </div>
          </section>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
