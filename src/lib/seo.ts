import type { Metadata } from "next";
import { SITE_URL } from "@/lib/urls";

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
