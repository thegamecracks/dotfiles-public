---
name: ceramicai
description: Search the web with Ceramic.ai's lexical search API through codemode or MCP, including preflight checks, query syntax, and known traps. Use when searching the web, looking up current facts or docs, researching a topic, or verifying sources—even if the user does not explicitly ask to search.
---

# Ceramic.ai web search

Ceramic.ai Search is a lexical (keyword-based) search API for agents, not a semantic engine: it matches exact terms and does not infer intent or synonyms. [Best practices](https://docs.ceramic.ai/api/search/best-practices) · [FAQ](https://www.ceramic.ai/faq)

For any search: run the preflight below, rewrite the question into 2–8 word keyword queries, search, then answer with numbered citations. Use the reference router for each step.

## Preflight

The skill depends on two optional pieces: the `codemode` tool and the `ceramicai` MCP server. Both are enabled in `~/.pi/agent/settings.json` via `builtin:mcp` and `builtin:codemode`; credentials live in `~/.pi/agent/mcp.json` (`Authorization: Bearer ${CERAMIC_AI_API_KEY}`).

Check before searching:

1. Confirm `codemode` is in your tool list. If it is not, look for a direct `mcp__ceramicai__ceramic_search` tool and call it with `{query, maxResults?, maxDescriptionLength?}`.
2. Inside codemode, accessing a missing tool throws `TypeError: ... does not exist`. Probe with `Object.keys(tools)` instead of touching the property directly.
3. If neither codemode nor a direct ceramic search tool is available, say web search is unavailable (and name the missing piece: `mcp.json`, `CERAMIC_AI_API_KEY`, or the `builtin:mcp` / `builtin:codemode` extensions). Do not fabricate results.

```js
if (!Object.keys(tools).includes("mcp__ceramicai__ceramic_search")) {
  return "ceramicai search MCP tool not loaded; check mcp.json, CERAMIC_AI_API_KEY, and builtin:mcp/codemode";
}

const r = await tools.mcp__ceramicai__ceramic_search({
  query: "OAuth 2",
  maxResults: 5,
  maxDescriptionLength: 1500,
});
const data = JSON.parse(r.content[0].text);
```

## Reference router

- [Rewrite queries](references/querying.md) — rewrite questions into 2–8 word keyword queries, hard constraints, dates, examples, multi-query variants, operators, and tested syntax traps.
- [Call the API](references/api.md) — call parameters, response shape, result caveats, and key/401 handling.
- [Answer and cite](references/answering.md) — numbered sources, weak evidence, and when Ceramic alone is not enough.
