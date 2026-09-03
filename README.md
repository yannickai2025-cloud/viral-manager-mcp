# Viral Manager MCP server

Remote [MCP](https://modelcontextprotocol.io) server for [Viral Manager](https://viral-managers.com), a virality detection platform for creator agencies: it tracks TikTok and Instagram content, scores what is actually taking off, and turns the winners into briefs your creators can execute.

This repository only documents the server. The server itself is hosted, closed source, and runs at:

```
https://viral-managers.com/api/mcp
```

Transport: Streamable HTTP (stateless). SSE is not served.

## Connect

**Claude.ai / Claude Desktop (custom connector):** add `https://viral-managers.com/api/mcp` as a custom connector. OAuth 2.1 discovery and dynamic client registration (RFC 7591) are handled automatically, nothing to configure.

**Claude Code, as a plugin** (this repository is also a one-plugin marketplace):

```
/plugin marketplace add yannickai2025-cloud/viral-manager-mcp
/plugin install viral-manager@viral-manager
```

Then run `/mcp` and sign in: the server uses OAuth, no key to paste.

**Claude Code, as a plain MCP server:**

```bash
claude mcp add --transport http viral-manager https://viral-managers.com/api/mcp
```

**Scripts and other clients:** send an API key as a bearer token. Keys are created in the app under Settings › API and MCP.

```
Authorization: Bearer vm_...
```

## Access

The MCP server is available to Viral Manager accounts on the **Empire** plan and to white label agency organizations. Every tool runs with the permissions of the account that owns the key or token; restricted team members stay restricted.

## What the tools cover

- **Discovery**: viral post feed, analyze any post URL, trending sounds, watchlist accounts and their categories.
- **AI breakdowns**: hook, structure and retention analysis of a post, plus a permanent copy of the video.
- **Your own accounts**: stats, posts, categories and tags for the TikTok and Instagram accounts you connect.
- **Content ops**: assignments, folders, creator portfolios, Google Drive destinations, asset library search, notes and download links.

The full, always current tool list is returned by `tools/list`.

## Listings

- Official MCP registry: `com.viral-managers/viral-manager`
- [Glama](https://glama.ai/mcp/connectors/com.viral-managers/viral-manager)
- [Smithery](https://smithery.ai/servers/yannick-ai2025/viral-manager)

## Support

support@viral-managers.com
