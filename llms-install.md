# Installing Viral Manager (for AI agents such as Cline)

Viral Manager is a hosted (remote) MCP server: there is nothing to clone, build or run locally.

## 1. Get an API key

- The user already has a Viral Manager account: ask them for an API key (in the app: Settings > API and MCP, available from the Scale plan).
- No account: get a free 7-day read-only key without signing up:

  ```sh
  curl -X POST https://viral-managers.com/api/agent/trial
  ```

  The response contains `api_key` (`vm_...`). It is shown once: keep it.

## 2. Add the server to the MCP settings

Streamable HTTP transport, bearer token:

```json
{
  "mcpServers": {
    "viral-manager": {
      "type": "streamableHttp",
      "url": "https://viral-managers.com/api/mcp",
      "headers": {
        "Authorization": "Bearer vm_YOUR_API_KEY"
      }
    }
  }
}
```

Clients that support OAuth 2.1 with dynamic client registration (Claude.ai, Claude Desktop, Claude Code) can use the URL alone and sign in instead of using a key.

## 3. Check it works

Call `list_discovery_posts` with `{"limit": 3}`: it returns viral Instagram Reels and TikToks with their view multiplier. `get_trending_sounds` lists trending sounds.

## Paying without a human

A trial key can be turned into a pay-per-call balance: `POST https://viral-managers.com/api/agent/credits?amount=10` answers HTTP 402 with a Machine Payments Protocol challenge (card through a Stripe shared payment token, or USDC on Tempo). Ask the user before paying.

Docs for agents: https://viral-managers.com/docs/mcp.md
