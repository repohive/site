import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { DOCS_URL, PLATFORM_URL } from "@/lib/urls";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#ddd8cc] bg-[#efece4] text-[#141413]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-7 h-7" />
            <span className="font-semibold tracking-tight text-[15px]">RepoHive</span>
          </div>
          <p className="text-sm text-[#52514c] max-w-sm leading-relaxed">
            A coordinated hive of 7 autonomous bots that triage issues, patch bugs, review PRs,
            rebase branches, and upgrade dependencies inside zero-credential sandboxes.
          </p>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#52514c]">
            Product
          </div>
          <ul className="space-y-2 text-[#141413]">
            <li>
              <Link href="/#agents" className="hover:text-[#c23e1b] transition-colors">
                The 7-Bot Hive
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-[#c23e1b] transition-colors">
                Pricing
              </Link>
            </li>
            <li>
              <a href={PLATFORM_URL + "/dashboard"} className="hover:text-[#c23e1b] transition-colors">
                Platform Console
              </a>
            </li>
            <li>
              <a href={DOCS_URL} className="hover:text-[#c23e1b] transition-colors">
                Documentation
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#52514c]">
            Developers
          </div>
          <ul className="space-y-2 text-[#141413]">
            <li>
              <a href={DOCS_URL + "/self-hosting"} className="hover:text-[#c23e1b] transition-colors">
                Self-Hosting
              </a>
            </li>
            <li>
              <a href={DOCS_URL + "/github-app"} className="hover:text-[#c23e1b] transition-colors">
                GitHub App Setup
              </a>
            </li>
            <li>
              <a href={DOCS_URL + "/policies"} className="hover:text-[#c23e1b] transition-colors">
                .agents/ Policies
              </a>
            </li>
            <li>
              <a
                href="https://github.com/repohive"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#c23e1b] transition-colors"
              >
                GitHub Org
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#52514c]">
            Company &amp; Legal
          </div>
          <ul className="space-y-2 text-[#141413]">
            <li>
              <Link href="/about" className="hover:text-[#c23e1b] transition-colors">
                About RepoHive
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#c23e1b] transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#c23e1b] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#c23e1b] transition-colors">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#ddd8cc]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#52514c]">
          <div>© {new Date().getFullYear()} RepoHive. Open-source MIT core &amp; managed cloud.</div>
          <div className="font-mono">Zero credentials inside sandboxes · Policy pinned to base_sha</div>
        </div>
      </div>
    </footer>
  );
}
