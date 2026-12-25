import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/urls";
import { ToastScope } from "@/components/ToastScope";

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
    default: "RepoHive — GitHub Maintenance Bots for Issues, PRs & Dependencies",
    template: "%s | RepoHive",
  },
  description:
    "RepoHive puts 7 maintenance bots on your GitHub repos to triage issues, fix bugs, review PRs, rebase branches, and update dependencies. Use RepoHive Cloud or self-host free.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "RepoHive",
    title: "RepoHive — GitHub Maintenance Bots for Issues, PRs & Dependencies",
    description:
      "Maintenance bots that triage issues, fix bugs, review PRs, rebase branches, and update dependencies in zero-credential sandboxes. Use RepoHive Cloud or self-host free.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RepoHive — GitHub Maintenance Bots for Issues, PRs & Dependencies",
    description:
      "Maintenance bots that triage issues, fix bugs, review PRs, rebase branches, and update dependencies in zero-credential sandboxes. Use RepoHive Cloud or self-host free.",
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
              "(function(){var p;try{p=localStorage.getItem('repohive-theme');}catch(_){}if(p!=='dark'&&p!=='light')p='system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.setAttribute('data-theme',d?'dark':'light');e.setAttribute('data-theme-pref',p);})();",
          }}
        />
      </head>
      <body className="antialiased">
        <ToastScope>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>{children}  </ToastScope>
      </body>
    </html>
  );
}
