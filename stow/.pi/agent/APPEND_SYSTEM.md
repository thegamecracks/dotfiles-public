## Web searching

For web searches, use ceramic.ai MCP through codemode: `tools.mcp__ceramicai__ceramic_search({query, maxResults?, maxDescriptionLength?})`.

- `maxResults` is capped at 20 (default 10); `maxDescriptionLength` has an unexpected minimum of 1000 (default 3000), so smaller values fail validation.
- The response is a JSON *string* in `content[0].text`, not `structuredContent`: `{success, summary: {total_results, ...}, results: [{rank, title, url, description}]}`. Parse with `JSON.parse(r.content[0].text)`.
- No search operators: `site:...` returns zero results.
- Result quality is uneven and volume is low ("news" returned 15 random local-news pages; some queries return 0). Use precise 2-8 word queries and verify or fetch the results rather than trusting the ranking. Descriptions are raw page excerpts.

## mq-crawl cheatsheet

Use `mq-crawl` for a page you want to _read_ — docs, a blog post, an issue, or a README. One command returns the whole page as Markdown with nav, sidebars, and scripts stripped, ready to read or query.

```bash
# The whole page, readable. --depth 0 = this page only, don't follow links.
mq-crawl --depth 0 <url> 2>/dev/null

# Structure first: a TOC beats a line-range guess.
mq-crawl --depth 0 <url> 2>/dev/null | mq '.h | to_text'

# One passage, with its neighbours.
mq-crawl --depth 0 <url> 2>/dev/null | mq -F grep --context 2 'select(contains("retry"))'

# One node type at a time.
mq-crawl --depth 0 <url> 2>/dev/null | mq '.link.url'         # every URL
mq-crawl --depth 0 <url> 2>/dev/null | mq '.code.value'         # code blocks

# HTML you already fetched (POST, auth, a saved file).
curl -s <url> | mq -I html 'identity'
curl -s <url> | mq -I html '.h | to_text'

# What curl itself is for.
curl -sI <url>                                        # status + headers
curl -s -o page.html -w '%{http_code} %{time_total}\n' <url>
```

Traps:

- `2>/dev/null` on every `mq-crawl`; its log/stats block goes to stderr and turns scripted output into noise.
- Omitting `--depth` means unlimited crawl depth, not depth 1; pass `--depth 0` for a single page.
- Exit status is unreliable for network failures: an HTTP 404 exits 1, but an unresolvable host can exit 0 with empty stdout and empty stderr. Check that output is nonempty.
- `--map` prints reachable URLs without converting pages.
- Plain output is one value per line, which is usually what you want. `-F json` wraps Markdown nodes in `Fragment`/`Text` structures instead.

For JS-rendered pages (`--headless`), multi-page crawls (`--depth 2 --allowed-domains <domain>`), `-o DIR`, and `http()` for POST/auth inside a query, read `/home/thegamecracks/.agents/skills/web-scraping/SKILL.md`.

## mq cheatsheet

`mq` converts Markdown or HTML into agent-friendly Markdown and queries it with a jq-like language. Reach for it whenever a file's formatting is noise you would otherwise read around — HTML reviews, generated reports, doc sites — and for Markdown where you want one part rather than the whole. For plain text, `rg` is already the right tool.

```bash
# Structure first: a TOC beats a line-range guess.
mq '.h | to_text' <file>

# Read one section by heading, exactly. No line numbers to guess, no bleed.
mq -A 'section::section("Installation")' <file>

# Search the prose. Matches text nodes, so markup attributes stay out.
mq 'select(contains("retry"))' <file>

# One node type at a time.
mq '.list.value' <file>          # bullets
mq '.link.url' <file>            # URLs
mq '.code.value' <file>          # code blocks

# The whole file as clean Markdown; .html/.md are detected by extension.
mq 'identity' <file>
```

Syntax traps that cost more than the query saves:

- `section::*` needs `-A` (it takes an array of nodes). Without it the error is a misleading "not defined".
- Property access after an index breaks — write `.[0] | ."children"`, and quote dict keys.
- `or` is prefix-only: `or(a, b)`, not `a or b`.
- `.h` is a stream of nodes, not an array: `map(...)` on it fails with "Invalid types for foreach" unless you pass `-A` to collect into an array.
- `to_text` on a heading (or any node containing a link) includes the link URL after the text; e.g. `.h | to_text` appends each docs heading's `¶` anchor URL. Clean it with `.h | to_text | gsub("https?://[^ ]*", "")` (or `split("http")[0]`).

To go deeper — the full selector list, `-U` in-place edits, `--stream`, multi-file aggregation, `section::filter_sections` — read `/home/thegamecracks/.agents/skills/processing-markdown/SKILL.md`.
