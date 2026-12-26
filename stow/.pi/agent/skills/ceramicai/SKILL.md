---
name: ceramicai
description: Search the web with Ceramic.ai's lexical search API through codemode or MCP, including preflight checks, query syntax, and known traps. Use when searching the web, looking up current facts or docs, researching a topic, or verifying sources—even if the user does not explicitly ask to search.
---

# Ceramic.ai web search

Ceramic.ai Search is a lexical (keyword-based) search API for agents, not a semantic engine: it matches exact terms and does not infer intent or synonyms. Agent-readable docs: [Best practices](https://docs.ceramic.ai/api/search/best-practices.md) · [Official skill](https://docs.ceramic.ai/api/search/agent-skill.md) · [API reference](https://docs.ceramic.ai/api-reference/search.md) · [Docs index](https://docs.ceramic.ai/llms.txt). Docs pages are also served as Markdown by appending `.md` to the path.

Read each step's rules before the first search of a session. Queries written from memory hit the documented traps and return zero results. Query rules in the reference files follow Ceramic's [best practices](https://docs.ceramic.ai/api/search/best-practices.md) unless marked **Observed**; observed rules are field notes that may differ from or go beyond the docs.

1. **Preflight** — check the tools and credentials below, then run the probe.
2. **Query** — read [Query rules](references/querying.md) before writing a query; reread when retrying after an unexpected result.
3. **Call** — read [API call](references/api.md) once before the first call in a session and again on any error; repeated calls with the same shape need no re-read.
4. **Answer** — read [Answer rules](references/answering.md) before writing citations; if a few query variants return nothing relevant, take the direct-fetch fallback there.

## Preflight

The skill depends on two optional pieces: the `codemode` tool and the `ceramicai` MCP server. Both are enabled in `~/.pi/agent/settings.json` via `builtin:mcp` and `builtin:codemode`; credentials live in `~/.pi/agent/mcp.json` (`Authorization: Bearer ${CERAMIC_API_KEY}`).

1. Confirm `codemode` is in your tool list. If it is not, look for a direct `mcp__ceramicai__ceramic_search` tool and call it with `{query, maxResults?, maxDescriptionLength?}`.
2. Inside codemode, accessing a missing tool throws `TypeError: ... does not exist`. Probe with `Object.keys(tools)` instead of touching the property directly:

   ```js
   if (!Object.keys(tools).includes("mcp__ceramicai__ceramic_search")) {
     return "ceramicai search MCP tool not loaded; check mcp.json, CERAMIC_API_KEY, and builtin:mcp/codemode";
   }
   ```

3. If neither codemode nor a direct ceramic search tool is available, read [Direct API fallback](references/fallback.md) before calling the REST endpoint. If no HTTP path works, say web search is unavailable (and name the missing piece: `mcp.json`, `CERAMIC_API_KEY`, or the `builtin:mcp` / `builtin:codemode` extensions). Do not fabricate results.
