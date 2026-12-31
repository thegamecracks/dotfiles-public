---
name: mq-crawl
description: Read web pages as clean Markdown. Use whenever you are about to open or read any URL — docs, a blog post, an issue, a README, or an API doc page — or any saved .html file on disk, instead of fetching raw HTML with curl. mq-crawl is the default page reader; use curl only for status/headers/timing, POST/auth requests, or non-HTML APIs. Covers single-page reads, outlines/TOCs, searching passages, mining links/code blocks, JS-rendered pages, multi-page crawls, and in-query http().
---

# Reading Pages with mq-crawl

Reach for `mq-crawl` for a page you want to _read_ — docs, a blog post, an issue, a README, or a saved HTML file. One command returns the whole page as Markdown with nav, sidebars, and scripts stripped, ready to read or query.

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

# HTML you already have on disk (or got from a POST/auth request).
mq -I html 'identity' page.html
mq -I html '.h | to_text' page.html
```

Curl is for what `mq-crawl` cannot give you:

```bash
curl -sI <url>                                        # status + headers
curl -s -o page.html -w '%{http_code} %{time_total}\n' <url>
```

Traps:

- `2>/dev/null` on every `mq-crawl`; its log/stats block goes to stderr and turns scripted output into noise.
- Omitting `--depth` means unlimited crawl depth, not depth 1; pass `--depth 0` for a single page.
- Exit status is unreliable for network failures: an HTTP 404 exits 1, but an unresolvable host can exit 0 with empty stdout and empty stderr. Check that output is nonempty.
- `--map` prints reachable URLs without converting pages.
- Plain output is one value per line, which is usually what you want. `-F json` wraps Markdown nodes in `Fragment`/`Text` structures instead.

## More detail

| Task | Read |
| --- | --- |
| JS-rendered pages (`--headless`), multi-page crawls (`--depth 2 --allowed-domains`), `-o DIR`, `http()` for POST/auth, raw HTML selectors | `references/web-scraping.md` |
| Full `mq` selector and function reference | `references/processing-markdown.md` in the `mq` skill |
