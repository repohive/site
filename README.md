<div align="center">
  <picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg" />
  <img alt="RepoHive — Autonomous multi-bot GitHub repository maintenance" src="assets/banner-light.svg" width="560" />
</picture>
  <h1>RepoHive Site</h1>
  <p><strong>Public marketing site for RepoHive with the interactive Live Hive Codebase visualization and full SEO.</strong></p>
  <p>
    <a href="https://repohive.stashdev.com/?redirect=false"><img alt="repohive.stashdev.com" src="https://img.shields.io/badge/repohive.stashdev.com-C23E1B?style=flat-square&logo=googlechrome&logoColor=F7F5F0" /></a>
  <a href="https://github.com/repohive/site/actions"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/repohive/site/ci.yml?branch=main&style=flat-square&label=CI&labelColor=181816" /></a>
  <a href="https://github.com/repohive/site/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-181816?style=flat-square&labelColor=181816" /></a>
  <a href="https://github.com/apps/repohive"><img alt="RepoHive GitHub App" src="https://img.shields.io/badge/GitHub%20App-RepoHive-181816?style=flat-square&logo=github&logoColor=F7F5F0" /></a>
  </p>
  <p>
    <a href="https://repohive.stashdev.com/?redirect=false">Website</a> &nbsp;•&nbsp;
    <a href="https://platform.repohive.stashdev.com">Platform</a> &nbsp;•&nbsp;
    <a href="https://docs.repohive.stashdev.com">Docs</a> &nbsp;•&nbsp;
    <a href="https://github.com/apps/repohive">GitHub App</a>
  </p>
</div>

---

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


## Pages

- `/` homepage with the Live Hive Codebase hero and a Cloud vs Self-Hosted comparison
- `/pricing` Self-Hosted (free, MIT), Cloud Free, Cloud Pro, Cloud Team, and Cloud Enterprise
- `/contact` contact form, which posts to the Core public contact endpoint
- `/about`, `/privacy`, and `/terms`

Sign-up and sign-in links go to the platform console.

## Prerequisites

Node.js 22 and pnpm 10.32.1 (pinned in `packageManager`).

## Checks and production build

```bash
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
pnpm build
pnpm start            # serves the production build on port 3000
docker build -t repohive-site .
```

CI also runs `node --experimental-strip-types --test tests/homepage-return.test.mjs` and `node --test tests/server-redirects.test.mjs`.

## Shared design libraries

Site installs exact public npm versions: `@repohive/tokens@0.1.1`, `@repohive/styles@0.1.1`, and `@repohive/ui-components@0.2.1`.

## Related repositories

[`repohive/core`](https://github.com/repohive/core) · [`repohive/platform`](https://github.com/repohive/platform) · [`repohive/docs`](https://github.com/repohive/docs) · [organization profile](https://github.com/repohive)

## License

[MIT](LICENSE) © 2026 RepoHive
