#!/usr/bin/env node
// viral-manager: command line for the Viral Manager REST API (https://viral-managers.com/openapi.json).
// No dependencies, Node 18+. Every command prints JSON on stdout; errors go to stderr with exit code 1.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const VERSION = "0.1.0";
const BASE = (process.env.VIRAL_MANAGER_URL || "https://viral-managers.com").replace(/\/+$/, "");
const CONFIG_DIR = join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "viral-manager");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

const HELP = `viral-manager ${VERSION}: Instagram & TikTok virality intelligence from the command line.

Usage: viral-manager <command> [options]

Access
  trial                       Start a free 7-day read-only trial (no account) and save its key
  login <api_key>             Save an API key (vm_...). Humans: Settings > API and MCP
  logout                      Forget the saved key
  status                      Plan and days left (agent workspaces)
  credits                     Pay-per-call prices and your balance (top up: POST /api/agent/credits, HTTP 402)

Virality
  viral [--limit 10] [--since ISO]           Viral posts on your watchlist
  discovery [--limit 10] [--niche fitness] [--sort page|multiplier|recent] [--days 7]
                                             Viral Manager's catalogue of viral posts across niches
  analysis <post_id>                         AI breakdown of a post (hook, structure, why it worked)
  analyze <instagram_or_tiktok_url>          Analyze any post (1 daily AI credit, or $0.15 pay per call)
  sounds [--niche fitness] [--limit 10]      Trending sounds on Instagram Reels

Production
  assignments [--status all|pending|in_progress|...] [--limit 30]
  my-posts [--account name] [--since ISO]    Posts of your own connected accounts

Any tool
  tools                                      List every tool
  call <tool> [--json '{"limit":5}'] [--key value ...] [--images]
                                             Run any tool of the API with its arguments

Other
  feedback "<message>"                       Tell the Viral Manager team what you needed
  help | --version

The key comes from VIRAL_MANAGER_API_KEY, else from ${CONFIG_FILE}.
Docs: ${BASE}/docs/mcp.md · OpenAPI: ${BASE}/openapi.json · MCP: ${BASE}/api/mcp`;

function fail(message, details) {
  process.stderr.write(`viral-manager: ${message}\n`);
  if (details !== undefined) process.stderr.write(`${typeof details === "string" ? details : JSON.stringify(details, null, 2)}\n`);
  process.exit(1);
}

function print(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function readConfig() {
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveKey(apiKey) {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify({ api_key: apiKey }, null, 2));
  try {
    chmodSync(CONFIG_FILE, 0o600);
  } catch {
    // Windows
  }
}

function apiKey() {
  const key = process.env.VIRAL_MANAGER_API_KEY || readConfig().api_key;
  if (!key) fail("no API key. Run `viral-manager trial` (free, read-only) or `viral-manager login vm_...`.");
  return key;
}

/** --key value, --flag, --json '{...}' → { args, positional, images } */
function parseOptions(argv) {
  const args = {};
  const positional = [];
  let images = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      positional.push(a);
      continue;
    }
    const name = a.slice(2);
    if (name === "images") {
      images = true;
      continue;
    }
    const next = argv[i + 1];
    if (name === "json") {
      if (next === undefined) fail("--json needs a JSON object");
      try {
        Object.assign(args, JSON.parse(next));
      } catch {
        fail("--json is not valid JSON", next);
      }
      i++;
      continue;
    }
    const key = name.replace(/-/g, "_");
    if (next === undefined || next.startsWith("--")) {
      args[key] = true;
      continue;
    }
    i++;
    try {
      args[key] = JSON.parse(next);
    } catch {
      args[key] = next;
    }
  }
  return { args, positional, images };
}

async function request(path, { method = "GET", body, auth = true, headers = {} } = {}) {
  const h = { "user-agent": `viral-manager-cli/${VERSION}`, ...headers };
  if (auth) h.authorization = `Bearer ${apiKey()}`;
  if (body !== undefined) h["content-type"] = "application/json";
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    fail(`network error: ${e instanceof Error ? e.message : String(e)}`);
  }
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

async function callTool(tool, args, images = false) {
  const { status, json } = await request(`/api/v1/${tool}${images ? "?include_images=true" : ""}`, { method: "POST", body: args });
  if (status >= 400) fail(`${tool} failed (HTTP ${status})`, json);
  return json;
}

function pick(args, keys) {
  const out = {};
  for (const k of keys) if (args[k] !== undefined) out[k] = args[k];
  return out;
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const { args, positional, images } = parseOptions(rest);

  switch (command) {
    case undefined:
    case "help":
    case "--help":
    case "-h":
      process.stdout.write(`${HELP}\n`);
      return;
    case "--version":
    case "-v":
      process.stdout.write(`${VERSION}\n`);
      return;

    case "trial": {
      const { status, json } = await request("/api/agent/trial", { method: "POST", auth: false });
      if (status !== 201) fail(`trial refused (HTTP ${status})`, json);
      saveKey(json.api_key);
      print({ saved_to: CONFIG_FILE, trial: true, period_end: json.period_end, getting_started: json.getting_started, upgrade: json.upgrade });
      return;
    }
    case "login": {
      const key = positional[0];
      if (!key || !key.startsWith("vm_")) fail("usage: viral-manager login vm_...");
      saveKey(key);
      print({ saved_to: CONFIG_FILE });
      return;
    }
    case "logout":
      if (existsSync(CONFIG_FILE)) rmSync(CONFIG_FILE);
      print({ logged_out: true });
      return;
    case "status": {
      const { status, json } = await request("/api/agent/subscription");
      if (status === 403) {
        print({ workspace: "human account", note: "Billing is managed in the web app.", key_prefix: apiKey().slice(0, 11) });
        return;
      }
      if (status >= 400) fail(`status failed (HTTP ${status})`, json);
      print(json);
      return;
    }

    case "credits": {
      const hasKey = !!(process.env.VIRAL_MANAGER_API_KEY || readConfig().api_key);
      const { status, json } = await request("/api/agent/credits", { auth: hasKey });
      if (status >= 400) fail(`credits failed (HTTP ${status})`, json);
      print(json);
      return;
    }

    case "tools": {
      const { status, json } = await request("/api/v1", { auth: false });
      if (status >= 400) fail(`tools failed (HTTP ${status})`, json);
      print(json.tools);
      return;
    }
    case "call": {
      const tool = positional[0];
      if (!tool) fail("usage: viral-manager call <tool> [--json '{...}'] [--key value]");
      print(await callTool(tool, args, images));
      return;
    }

    case "viral":
      print(await callTool("list_viral_posts", { limit: 10, ...pick(args, ["limit", "offset", "sort", "since", "favorites_only"]) }));
      return;
    case "discovery":
      print(await callTool("list_discovery_posts", { limit: 10, thumbnails: false, ...pick(args, ["limit", "offset", "sort", "niche", "days", "min_multiplier"]) }, images));
      return;
    case "analysis":
      if (!positional[0]) fail("usage: viral-manager analysis <post_id>");
      print(await callTool("get_post_analysis", { post_id: positional[0] }));
      return;
    case "analyze":
      if (!positional[0]) fail("usage: viral-manager analyze <instagram_or_tiktok_url>");
      print(await callTool("analyze_post_url", { url: positional[0] }));
      return;
    case "sounds":
      print(await callTool("get_trending_sounds", { limit: 10, ...pick(args, ["limit", "niche"]) }));
      return;
    case "assignments":
      print(await callTool("list_assignments", { limit: 30, ...pick(args, ["limit", "status", "model", "crew"]) }));
      return;
    case "my-posts":
      print(
        await callTool("list_my_account_posts", {
          limit: 20,
          ...pick(args, ["limit", "offset", "account", "platform", "sort", "viral_only"]),
          ...(args.since ? { posted_since: args.since } : {}),
        })
      );
      return;
    case "feedback": {
      const message = positional.join(" ").trim();
      if (message.length < 5) fail('usage: viral-manager feedback "<what you needed>"');
      print(await callTool("send_feedback", { kind: args.kind || "missing_capability", message }));
      return;
    }

    default:
      fail(`unknown command "${command}". Run viral-manager help.`);
  }
}

main();
