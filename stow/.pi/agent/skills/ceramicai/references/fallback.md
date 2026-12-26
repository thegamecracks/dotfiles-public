# Direct API fallback

Use this when `codemode` and a direct `mcp__ceramicai__ceramic_search` tool are unavailable, but a shell/HTTP client is. Call Ceramic's REST search endpoint directly. This is the command recommended by the [official agent skill](https://docs.ceramic.ai/api/search/agent-skill).

The query and parameter rules in `querying.md` and `api.md` still apply: rewrite to 2–8 keyword terms, `query` is required, `maxResults` is 1–20, and `maxDescriptionLength` is 1000–8000.

## Call

```sh
curl -sS https://api.ceramic.ai/search \
  -H "Authorization: Bearer $CERAMIC_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "2026 Super Bowl halftime performer"}'
```

Keep the key in the environment variable; never print or log it.

## Response

The response is JSON with `requestId` and a `result` object:

```json
{
  "requestId": "...",
  "result": {
    "results": [
      {"title": "...", "url": "...", "description": "..."}
    ],
    "totalResults": 5,
    "searchMetadata": {...}
  }
}
```

Read results from `result.results`; `description` is a raw page excerpt, not a summary. Extract citations and apply the rules in `answering.md` as usual.

## Errors

- Invalid parameters return HTTP 422 with a message naming the argument, for example `Invalid parameter 'maxDescriptionLength': Must be between 1000 and 8000 characters.` Fix the argument and retry.
- An empty successful search returns `result.results` as an empty list; retry with the query-rewriting rules in `querying.md`.
- For a missing key or `401`, follow the key-handling steps in `api.md`.
- If the request fails and no HTTP path works, report that web search is unavailable. Do not fabricate results.
