# viral-manager

Command line for [Viral Manager](https://viral-managers.com): find the Instagram Reels and TikToks going viral, get AI breakdowns of why they worked, trending sounds, and run content production for creator teams. Built for humans and for AI agents (Claude Code, Codex, OpenClaw, Cursor...).

```sh
npx viral-manager trial                 # free 7-day read-only key, no account
npx viral-manager discovery --sort multiplier --limit 5
npx viral-manager sounds --niche fitness
```

With an account, create an API key in Settings > API and MCP, then:

```sh
npx viral-manager login vm_...
npx viral-manager viral --limit 10
npx viral-manager analyze https://www.instagram.com/reel/XXXX/
npx viral-manager call list_assignments --json '{"status":"in_progress"}'
```

Every command prints JSON. `npx viral-manager help` lists them all.

## For AI agents

- Skill: [`skills/viral-manager/SKILL.md`](skills/viral-manager/SKILL.md) teaches the common tasks.
- Same tools over MCP: `https://viral-managers.com/api/mcp` (OAuth 2.1 or API key).
- REST + OpenAPI: `https://viral-managers.com/openapi.json`.
- Docs for agents: `https://viral-managers.com/docs/mcp.md`.

## Pricing

- **Free trial**: 7 days, read-only (Discovery preview and trending sounds), no account, no payment: `npx viral-manager trial`.
- **Pay per call**: a prepaid balance of $10, $25, $50 or $100 (`POST https://viral-managers.com/api/agent/credits?amount=10`, HTTP 402, Machine Payments Protocol). `list_discovery_posts` $0.01 (full catalogue), `get_post_analysis` $0.01, `analyze_post_url` $0.15 (free if the post was already analyzed), trending sounds free. A call that fails is refunded. `npx viral-manager credits` shows the prices and your balance.
- **Plans**: Solo $25, Starter $49, Scale $149, Agency $300 a month. MCP and API access come with Scale and Agency; workspaces opened by an agent (`GET https://viral-managers.com/api/agent/subscribe`) get it on every plan, for 30 prepaid days with no auto-renewal. Full grid: https://viral-managers.com/pricing

No dependencies, Node 18+. The key is read from `VIRAL_MANAGER_API_KEY`, else `~/.config/viral-manager/config.json`.

MIT license.
