"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "./BrandMark";
import { DOCS_URL, PLATFORM_URL } from "@/lib/urls";

const NAV_LINKS = [
  { href: "/#agents", label: "Bots" },
  { href: "/#architecture", label: "Security" },
  { href: "/pricing", label: "Pricing" },
  { href: DOCS_URL, label: "Docs", external: true },
  { href: "/about", label: "About" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#ddd8cc] bg-[#f7f5f0]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <BrandMark className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-semibold tracking-tight text-[#141413] text-[15px]">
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
                  className="text-[#52514c] hover:text-[#141413] transition-colors"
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
                    ? "text-[#141413] font-medium transition-colors"
                    : "text-[#52514c] hover:text-[#141413] transition-colors"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a
            href={PLATFORM_URL + "/login"}
            className="px-3 py-1.5 text-sm text-[#52514c] hover:text-[#141413] transition-colors"
          >
            Sign in
          </a>
          <a
            href={PLATFORM_URL + "/signup"}
            className="px-3.5 py-1.5 rounded-md bg-[#181816] text-[#f7f5f0] text-sm font-medium hover:bg-[#c23e1b] transition-colors"
          >
            Get started
          </a>
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-md border border-[#ddd8cc] text-[#141413]"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#ddd8cc] bg-[#f7f5f0] px-5 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm">
            {NAV_LINKS.map((item) =>
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  className="py-1.5 text-[#141413]"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="py-1.5 text-[#141413]"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>
          <div className="pt-3 border-t border-[#ddd8cc] flex items-center gap-3">
            <a
              href={PLATFORM_URL + "/login"}
              className="flex-1 text-center px-3 py-2 rounded-md border border-[#c6bfb0] text-sm font-medium text-[#141413]"
            >
              Sign in
            </a>
            <a
              href={PLATFORM_URL + "/signup"}
              className="flex-1 text-center px-3 py-2 rounded-md bg-[#181816] text-[#f7f5f0] text-sm font-medium"
            >
              Get started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
