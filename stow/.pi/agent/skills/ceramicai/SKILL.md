---
name: ceramicai
description: Search the web with Ceramic.ai's lexical search API through codemode or MCP, including preflight checks, query syntax, and known traps. Use when searching the web, looking up current facts or docs, researching a topic, or verifying sources—even if the user does not explicitly ask to search.
---

# Ceramic.ai web search

Ceramic.ai Search is a lexical (keyword-based) search API for agents, not a semantic engine: it matches exact terms and does not infer intent or synonyms. [Best practices](https://docs.ceramic.ai/api/search/best-practices) · [FAQ](https://www.ceramic.ai/faq)

For any search: run the preflight below, rewrite the question into 2–8 word keyword queries, search, then answer with numbered citations. Read the matching reference before each step.

## Preflight

The skill depends on two optional pieces: the `codemode` tool and the `ceramicai` MCP server. Both are enabled in `~/.pi/agent/settings.json` via `builtin:mcp` and `builtin:codemode`; credentials live in `~/.pi/agent/mcp.json` (`Authorization: Bearer ${CERAMIC_API_KEY}`).

Check before searching:

1. Confirm `codemode` is in your tool list. If it is not, look for a direct `mcp__ceramicai__ceramic_search` tool and call it with `{query, maxResults?, maxDescriptionLength?}`.
2. Inside codemode, accessing a missing tool throws `TypeError: ... does not exist`. Probe with `Object.keys(tools)` instead of touching the property directly.
3. If neither codemode nor a direct ceramic search tool is available, use the direct API fallback pointer below when a shell/HTTP client is available. If no HTTP path works, say web search is unavailable (and name the missing piece: `mcp.json`, `CERAMIC_API_KEY`, or the `builtin:mcp` / `builtin:codemode` extensions). Do not fabricate results.

```js
if (!Object.keys(tools).includes("mcp__ceramicai__ceramic_search")) {
  return "ceramicai search MCP tool not loaded; check mcp.json, CERAMIC_API_KEY, and builtin:mcp/codemode";
}

const r = await tools.mcp__ceramicai__ceramic_search({
  query: "OAuth 2",
  maxResults: 5,
  maxDescriptionLength: 1500,
});
const data = JSON.parse(r.content[0].text);
```

## Reference router

- **[Query rules](references/querying.md)** — read before writing or retrying any query: keyword rewriting, operators, parallel variants, and syntax traps.
- **[API call](references/api.md)** — read before every tool call and on tool error or 401: parameter ranges, response shape, result caveats, key handling.
- **[Answer rules](references/answering.md)** — read before answering: citation format, weak-evidence wording, and when Ceramic alone is insufficient.
- **[Direct API fallback](references/fallback.md)** — read when neither codemode nor a direct ceramicai tool is available but a shell/HTTP client is: call the REST search endpoint directly.
