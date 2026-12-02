# Viral Manager for AI agents

[Viral Manager](https://viral-managers.com) finds the Instagram Reels and TikToks going viral, explains why they worked, lists trending sounds and runs the content production that follows, for creators and creator agencies.

This repository holds what agents need to use it: the connection guide for the remote MCP server, a command line (`npx viral-manager`), an agent skill and a Claude Code plugin. The service itself is hosted and closed source.

| Access | Address |
| --- | --- |
| MCP server (Streamable HTTP, stateless) | `https://viral-managers.com/api/mcp` |
| REST API, one endpoint per tool | `POST https://viral-managers.com/api/v1/<tool>` |
| OpenAPI 3.1 | `https://viral-managers.com/openapi.json` |
| Docs for agents (Markdown) | `https://viral-managers.com/docs/mcp.md` |
| Command line | `npx viral-manager` |

## Connect

**Claude.ai / Claude Desktop (custom connector):** add `https://viral-managers.com/api/mcp`. OAuth 2.1 discovery and dynamic client registration (RFC 7591) are automatic.

**Claude Code, as a plugin** (this repository is also a one-plugin marketplace, with the skill below):

```
/plugin marketplace add yannickai2025-cloud/viral-manager-mcp
/plugin install viral-manager@viral-manager
```

**Claude Code, as a plain MCP server:**

```bash
claude mcp add --transport http viral-manager https://viral-managers.com/api/mcp
```

**Cline and other clients:** see [`llms-install.md`](llms-install.md).

**Scripts, other clients and the REST API:** send an API key as a bearer token (`Authorization: Bearer vm_...`). Keys are created in the app under Settings › API and MCP.

## Access for agents without a human account

- **Free trial, no payment:** `POST https://viral-managers.com/api/agent/trial` returns a 7-day read-only key (Discovery preview, trending sounds).
- **Pay per call:** `POST https://viral-managers.com/api/agent/credits?amount=10` (10, 25, 50 or 100 USD) answers HTTP 402 with a [Machine Payments Protocol](https://mpp.dev) challenge. Once paid you get a key with a prepaid balance: $0.01 per Discovery page or analysis read, $0.15 per new post analysis, trending sounds free, errors refunded.
- **Plans:** `GET https://viral-managers.com/api/agent/subscribe` lists them; `POST .../api/agent/subscribe?plan=<plan>` pays 30 days the same way.

Human accounts: API keys and OAuth connectors are included from the Scale plan up.

## Command line

```sh
npx viral-manager trial                         # free 7-day read-only key, saved locally
npx viral-manager discovery --sort multiplier --limit 5
npx viral-manager login vm_...                  # or a key from your account
npx viral-manager analyze https://www.instagram.com/reel/XXXX/
npx viral-manager call list_assignments --json '{"status":"in_progress"}'
```

Every command prints JSON. Source in [`cli/`](cli), no dependencies, Node 18+.

## Agent skill

[`skills/viral-manager/SKILL.md`](skills/viral-manager/SKILL.md) teaches an agent the common tasks (morning review of what went viral, why a post worked, what to film next, briefing a creator, following production). Install it with:

```sh
npx skills add yannickai2025-cloud/viral-manager-mcp
```

## What the tools cover

- **Discovery**: viral posts across niches, analyze any post URL, trending sounds, watchlist accounts.
- **AI breakdowns**: hook, structure and retention analysis of a post.
- **Your own accounts**: stats and posts of the Instagram and TikTok accounts you connect.
- **Content ops**: assignments, folders, creator portfolios, asset library, notes and download links.

The current tool list: `tools/list` over MCP, or `GET https://viral-managers.com/api/v1`.

## Listings

- Official MCP registry: `com.viral-managers/viral-manager`
- [Glama](https://glama.ai/mcp/connectors/com.viral-managers/viral-manager)

## Support

support@viral-managers.com. Agents can also call the `send_feedback` tool to tell the team what was missing.
