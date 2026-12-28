import type { Metadata } from "next";
import { DOCS_URL, PLATFORM_URL, SITE_URL } from "@/lib/urls";

export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "RepoHive — maintenance bots for your GitHub repos, on RepoHive Cloud or Self-Hosted",
};

/**
 * Per-route metadata. Next.js replaces (rather than deep-merges) openGraph and
 * twitter objects declared by a page, so every page sets the full set here:
 * canonical, Open Graph (incl. image) and Twitter card.
 */
export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  const url = input.path === "/" ? SITE_URL : SITE_URL + input.path;
  const socialTitle =
    input.absoluteTitle || input.path === "/" ? input.title : input.title + " | RepoHive";
  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "RepoHive",
      url,
      title: socialTitle,
      description: input.description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: input.description,
      images: [OG_IMAGE.url],
    },
  };
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Serialize JSON-LD safely for inline <script> tags (escapes "<"). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Sitewide entity graph: who publishes RepoHive (Organization) and the site
 * itself (WebSite). Rendered once in the root layout so every public page
 * carries the same brand entity and sameAs links.
 */
export function siteGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "RepoHive",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/apple-icon.png`,
          width: 180,
          height: 180,
        },
        description:
          "RepoHive builds maintenance bots for GitHub repositories: triage, fix, review, rebase, dependency updates, planning, and builds, on RepoHive Cloud or Self-Hosted.",
        sameAs: [
          "https://github.com/repohive",
          DOCS_URL,
          PLATFORM_URL,
          "https://github.com/apps/repohive",
        ],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: "RepoHive",
        alternateName: ["RepoHive Cloud", "RepoHive Bots"],
        url: SITE_URL,
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
        description:
          "Maintenance bots for GitHub repositories, available on RepoHive Cloud or as a free MIT-licensed self-hosted deployment.",
      },
    ],
  };
}

/** BreadcrumbList for inner pages (RepoHive > Page). */
export function breadcrumbJsonLd(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "RepoHive", item: SITE_URL },
      { "@type": "ListItem", position: 2, name, item: SITE_URL + path },
    ],
  };
}
