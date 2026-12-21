import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/urls";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "RepoHive — Autonomous Multi-Bot Codebase Maintenance",
    template: "%s | RepoHive",
  },
  description:
    "A coordinated hive of 7 autonomous bots that triage issues, patch bugs, review PRs, rebase branches, and upgrade dependencies inside zero-credential sandboxes.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "RepoHive",
    title: "RepoHive — Autonomous Multi-Bot Codebase Maintenance",
    description:
      "Deploy 7 specialized engineering bots inside zero-credential sandboxes with deterministic GitHub Write Gates. Self-host or run in the cloud.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RepoHive — Autonomous Multi-Bot Codebase Maintenance",
    description:
      "7 autonomous bots patrolling your codebase: triage, fix, review, rebase, bump_deps, plan, and build — with zero credentials inside sandboxes.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var p=localStorage.getItem('repohive-theme');var d=p==='dark'||((!p||p==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.setAttribute('data-theme',d?'dark':'light');e.setAttribute('data-theme-pref',p||'system');}catch(_){}})();",
          }}
        />
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>{children}</body>
    </html>
  );
}
