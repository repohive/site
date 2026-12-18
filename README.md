# RepoHive Site (repohive.stashdev.com)

Public SEO marketing site for **RepoHive** built with Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS).

## Features
- **Interactive Live Hive Codebase Hero**: 7 autonomous bots patrolling a multi-module codebase graph with 60fps pointer-tracked parallax, radial spotlight, animated SVG signal edges, and live diff inspection popovers.
- **Full SEO**: Per-route metadata, canonical URLs, JSON-LD structured data (Organization, SoftwareApplication, FAQPage), dynamic sitemap.xml, robots.txt, and generated OpenGraph image.
- **Standalone Docker Build**: arm64 & amd64 compatible multi-stage Dockerfile using Next.js standalone output.

## Local Development

```bash
pnpm install
pnpm dev
```

## Environment Variables
- `NEXT_PUBLIC_SITE_URL` (default: `https://repohive.stashdev.com`)
- `NEXT_PUBLIC_PLATFORM_URL` (default: `https://platform.repohive.stashdev.com`)
- `NEXT_PUBLIC_DOCS_URL` (default: `https://docs.repohive.stashdev.com`)
- `NEXT_PUBLIC_API_URL` (default: `https://platform.repohive.stashdev.com/api/v1/public/contact`)
