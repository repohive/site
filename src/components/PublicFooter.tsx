import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { DOCS_URL, PLATFORM_URL, homeHref } from "@/lib/urls";

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-stone text-ink">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-7 h-7" />
            <span className="font-semibold tracking-tight text-[15px]">RepoHive</span>
          </div>
          <p className="text-sm text-muted max-w-sm leading-relaxed">
            A coordinated hive of 7 autonomous bots that triage issues, patch bugs, review PRs,
            rebase branches, and upgrade dependencies inside zero-credential sandboxes.
          </p>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Product
          </div>
          <ul className="space-y-2 text-ink">
            <li>
              <Link href={homeHref("agents")} className="hover:text-accent transition-colors">
                The 7-Bot Hive
              </Link>
            </li>
            <li>
              <Link href={homeHref("deployment")} className="hover:text-accent transition-colors">
                Cloud vs Self-Hosted
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-accent transition-colors">
                Pricing
              </Link>
            </li>
            <li>
              <a href={PLATFORM_URL + "/dashboard"} className="hover:text-accent transition-colors">
                RepoHive Cloud Console
              </a>
            </li>
            <li>
              <a href={DOCS_URL} className="hover:text-accent transition-colors">
                Documentation
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Developers
          </div>
          <ul className="space-y-2 text-ink">
            <li>
              <a href={DOCS_URL + "/self-hosting"} className="hover:text-accent transition-colors">
                Self-Hosting
              </a>
            </li>
            <li>
              <a href={DOCS_URL + "/github-app"} className="hover:text-accent transition-colors">
                GitHub App Setup
              </a>
            </li>
            <li>
              <a href={DOCS_URL + "/policies"} className="hover:text-accent transition-colors">
                .agents/ Policies
              </a>
            </li>
            <li>
              <a
                href="https://github.com/repohive"
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors"
              >
                GitHub Org
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Company &amp; Legal
          </div>
          <ul className="space-y-2 text-ink">
            <li>
              <Link href="/about" className="hover:text-accent transition-colors">
                About RepoHive
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-accent transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-accent transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-accent transition-colors">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div>© {new Date().getFullYear()} RepoHive. Open-source MIT core, available as RepoHive Cloud and Self-Hosted.</div>
          <div className="font-mono">Zero credentials inside sandboxes · Policy pinned to base_sha</div>
        </div>
      </div>
    </footer>
  );
}
