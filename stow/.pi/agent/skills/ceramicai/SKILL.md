---
name: ceramicai
description: Search the web with Ceramic.ai's lexical search API through codemode or MCP, including preflight checks, query syntax, and known traps. Use when searching the web, looking up current facts or docs, researching a topic, or verifying sources.
---

# Ceramic.ai web search

Ceramic.ai Search is a lexical (keyword-based) search API for agents, not a semantic engine: it matches exact terms and does not infer intent or synonyms. [Best practices](https://docs.ceramic.ai/api/search/best-practices) · [FAQ](https://www.ceramic.ai/faq)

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

## Call shape

- `query`: required string.
- `maxResults`: default 10, capped at 20.
- `maxDescriptionLength`: default 3000, valid range 1000–8000. Values below 1000 fail validation.
- The response is a JSON **string** in `content[0].text`, not `structuredContent`:

  ```json
  {
    "success": true,
    "summary": {"total_results": 5, "returned_results": 5, "execution_time_seconds": 0.04},
    "results": [{"rank": 1, "title": "...", "url": "...", "description": "..."}]
  }
  ```

- `summary.total_results` only counts returned results, capped by `maxResults`; it is not a true total, so use several queries for recall.
- `description` is a raw page excerpt, not a summary.

## Query syntax

[Best practices](https://docs.ceramic.ai/api/search/best-practices) recommends rewriting natural-language questions into precise keywords and issuing multiple simple queries rather than one over-optimized query.

- **Use concrete keywords and named entities.** Technical terms, product names, people, dates. Filler such as "how does", "what are the", "for beginners with examples" dilutes matching.
- **Aim for roughly 3–8 terms.** Specific extra terms narrow results well (`climate change impact agriculture developing countries smallholder farmers` returned targeted papers), while generic padding returns generic pages.
- **Expand synonyms explicitly.** Ceramic does not match BBQ to barbecue or gym to fitness center. `gym membership cost fitness center pricing` beat either phrase alone.
- **Word order matters.** `cat house` finds outdoor shelters; `house cat` finds domestic cats.
- **Exact phrases:** wrap in double quotes (`"security deposit return"`). Observed behavior: an exact phrase that exists works well; a nonsense quoted phrase returned 0 (the docs describe fallback to individual words, so don't count on it).
- **OR:** uppercase `OR` between terms/phrases, grouped with parentheses: `(orange marmalade OR jam) recipe`. Lowercase `or` is treated as a literal term. `AND` is unnecessary; terms are combined by default.
- **Punctuation:** avoid everything except `-`, `+`, and `_`. Hyphens work (`machine-learning` ≈ `machine learning`), `C++` works.
- **Version numbers:** dots are the biggest trap. `OAuth 2.0`, `node.js`, `next.js`, `asp.net`, and `python 3.13` returned 0 results or unrelated garbage. Write `OAuth 2`, `OAuth2`, `oauth 2 0`, `node js`, `next js`, `asp net`, or `python 3 13` instead.
- **Unsupported content** ([docs](https://docs.ceramic.ai/api/search/best-practices)): slashes/URLs/file paths, numbers with commas, and non-Latin characters. Observed: URLs and non-Latin queries returned malformed/empty responses; `1,000,000 users` only matched `users`.
- **`site:` is documented but unreliable in practice.** `site:oauth.net oauth` returned oauth.net pages, but `site:github.com actions workflow`, `site:docs.python.org asyncio tutorial`, `site:wikipedia.org pricing`, `site:bbc.com news`, and `site:nytimes.com news` all returned 0. Include the domain as a keyword instead, and verify.

## Result quality and follow-up

- Quality is uneven and volume is low: some queries return 0, and generic queries can surface old or irrelevant pages. Prefer precise keyword queries and fetch/verify candidate pages with `mq-crawl` rather than trusting titles, rankings, or excerpts.
- Empty results are normal. Retry with simpler terms, remove punctuation/version dots, add synonyms, reorder terms, or split into multiple queries.
- For multi-query retrieval, issue the variants in parallel and merge/rank results yourself.
- For fetching and reading result pages, use the `web-scraping` skill (`mq-crawl`).

## Citations

- [Ceramic.ai Search — Best Practices](https://docs.ceramic.ai/api/search/best-practices): lexical matching, query rewriting, multi-query retrieval, word order, operators, `site:`/`OR`/quotes, unsupported content, `maxDescriptionLength` range, English-only support.
- [Ceramic.ai FAQ](https://www.ceramic.ai/faq): lexical vs semantic tradeoffs, 40B+ page index, MCP availability, 1,000 free queries.
- [Quickstart](https://docs.ceramic.ai/api/search/quickstart) and [API Reference](https://docs.ceramic.ai/api-reference/search).
- [Ceramic MCP server](https://docs.ceramic.ai/mcp/ceramic-mcp).
