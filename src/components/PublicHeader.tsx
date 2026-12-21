"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { BrandMark } from "./BrandMark";
import { DOCS_URL, PLATFORM_URL } from "@/lib/urls";

const NAV_LINKS = [
  { href: "/#agents", label: "Bots" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#deployment", label: "Cloud vs Self-Hosted" },
  { href: "/#architecture", label: "Security" },
  { href: "/pricing", label: "Pricing" },
  { href: DOCS_URL, label: "Docs", external: true },
  { href: "/about", label: "About" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <BrandMark className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-semibold tracking-tight text-ink text-[15px]">
            RepoHive
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm">
          {NAV_LINKS.map((item) => {
            const active = !item.external && pathname === item.href;
            if (item.external) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-muted hover:text-ink transition-colors"
                >
                  {item.label}
                </a>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "text-ink font-medium transition-colors"
                    : "text-muted hover:text-ink transition-colors"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <a
            href={PLATFORM_URL + "/login"}
            className="px-3 py-1.5 text-sm text-muted hover:text-ink transition-colors"
          >
            Sign in
          </a>
          <a
            href={PLATFORM_URL}
            className="px-3.5 py-1.5 rounded-md bg-contrast text-contrast-fg text-sm font-medium hover:bg-accent hover:text-white transition-colors"
          >
            Start on Cloud
          </a>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="p-2 rounded-md border border-line text-ink"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="site-mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="site-mobile-menu" className="md:hidden border-t border-line bg-paper px-5 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm">
            {NAV_LINKS.map((item) =>
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  className="py-1.5 text-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="py-1.5 text-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>
          <div className="pt-3 border-t border-line flex items-center gap-3">
            <a
              href={PLATFORM_URL + "/login"}
              className="flex-1 text-center px-3 py-2 rounded-md border border-line-strong text-sm font-medium text-ink"
            >
              Sign in
            </a>
            <a
              href={PLATFORM_URL}
              className="flex-1 text-center px-3 py-2 rounded-md bg-contrast text-contrast-fg text-sm font-medium"
            >
              Start on Cloud
            </a>
          </div>
          <a
            href={DOCS_URL + "/self-hosting"}
            className="block text-center px-3 py-2 rounded-md text-sm font-medium text-ink hover:text-accent"
            onClick={() => setOpen(false)}
          >
            Self-Host Free
          </a>
        </div>
      )}
    </header>
  );
}
