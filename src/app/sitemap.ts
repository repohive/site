import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/urls";

// Stable content dates. Using the build time would mark every page as changed
// on every deploy, which teaches crawlers to ignore <lastmod>.
const routes: {
  path: string;
  lastModified: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
}[] = [
  { path: "", lastModified: "2026-12-28", changeFrequency: "weekly", priority: 1.0 },
  { path: "/pricing", lastModified: "2026-12-28", changeFrequency: "weekly", priority: 0.9 },
  { path: "/about", lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", lastModified: "2026-12-18", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", lastModified: "2026-12-18", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: route.lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
