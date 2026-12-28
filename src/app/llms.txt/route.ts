import { DOCS_URL, PLATFORM_URL, SITE_URL } from "@/lib/urls";

export const dynamic = "force-static";

/**
 * llms.txt (https://llmstxt.org): a short, link-rich summary for AI search
 * engines and assistants. Served from a route handler so the standalone
 * Docker image includes it without copying a public/ directory.
 */
export function GET() {
  const body = `# RepoHive

> RepoHive runs maintenance bots on GitHub repositories. Seven bots (triage, fix, review, rebase, bump deps, plan, and build) triage issues, fix bugs, review pull requests, rebase stale branches, and update dependencies. Each bot runs in a zero-credential sandbox, and GitHub writes go through a policy-checked Write Gate, so changes land as pull requests or comments for maintainers to review.

RepoHive is open source under the MIT license. It runs in two modes:

- RepoHive Cloud: hosted by RepoHive. Sign up, install the RepoHive GitHub App, and add your own LLM key.
- Self-Hosted: the same stack on your own Linux server with Docker Compose. Free under MIT.

Every plan is bring-your-own-key (BYOK): OpenAI, Anthropic, or OpenRouter. RepoHive does not supply LLM usage.

## Operations and governance

- Rollbacks: every GitHub write records a receipt, and 1-click rollback supports three strategies: close_pr_delete_branch (close an unmerged bot PR and delete its branch), revert_merged_pr (open a revert PR for a merged change), and restore_policy (restore the previous .agents/policy.json snapshot).
- Controls: global kill switch, per-repository pause, and a human approval queue for held writes.
- Live logs and webhook replay: continuous Server-Sent Events log streaming and 1-click replay of stored GitHub webhook deliveries.
- Team RBAC: workspace members with owner, maintainer, or viewer roles, invited through copyable invite links.
- Slack and Discord incident alerts for run failures, approval waits, rollbacks, and kill-switch toggles.
- Scheduled maintenance runs: cron schedules with timezones and manual Run Now.
- Per-tenant custom sandbox runners: Docker, AWS ECS, or E2B configured per workspace.
- SAML 2.0 SSO and SCIM v2 provisioning, with Sign in with SSO on the console login page.
- Accounts: email or GitHub sign-in and self-service password reset.

## Pages

- [RepoHive homepage](${SITE_URL}): product overview, the 7 bots, security model, Cloud vs Self-Hosted, and FAQ
- [Pricing](${SITE_URL}/pricing): Self-Hosted free (MIT), Cloud Free $0, Cloud Pro $29/workspace/month, Cloud Team $99/workspace/month, Enterprise custom
- [About](${SITE_URL}/about): why RepoHive uses zero-credential sandboxes and a deterministic Write Gate
- [Contact](${SITE_URL}/contact): Enterprise, self-hosting, and support
- [Privacy Policy](${SITE_URL}/privacy)
- [Terms of Service](${SITE_URL}/terms)

## Product

- [RepoHive Cloud console](${PLATFORM_URL}): sign up, setup wizard, repositories, runs, approvals, and rollbacks
- [RepoHive GitHub App](https://github.com/apps/repohive): install the hosted app on your repositories
- [RepoHive on GitHub](https://github.com/repohive): source repositories
- [repohive/core](https://github.com/repohive/core): control plane, worker, policy runtime, and Docker Compose stack

## Documentation

- [Docs home](${DOCS_URL})
- [Cloud quickstart](${DOCS_URL}/cloud)
- [Self-hosting guide](${DOCS_URL}/self-hosting)
- [GitHub App setup](${DOCS_URL}/github-app)
- [Bots](${DOCS_URL}/agents)
- [Policies (.agents/policy.json)](${DOCS_URL}/policies)
- [Controls and rollbacks](${DOCS_URL}/controls-and-rollbacks)
- [Architecture](${DOCS_URL}/architecture)
- [Plans and entitlements](${DOCS_URL}/billing-and-entitlements)

## Bots

- triage: diagnoses new issues and proposes labels or a scoped fix
- fix: reproduces a bug, writes a minimal patch, runs your tests, and opens a pull request
- review: reviews pull request diffs and posts feedback
- rebase: rebases stale pull requests and re-runs checks
- bump deps: updates outdated dependencies in focused pull requests
- plan: breaks a larger issue into an ordered task plan for sign-off
- build: implements approved plan tasks within declared file scope

## How bots are triggered

Install the GitHub App, merge the setup pull request that adds .agents/policy.json, then open an issue or comment /repohive triage, /repohive fix, /repohive review, /repohive rebase, /repohive bump-deps, /repohive plan, or /repohive build.
`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
