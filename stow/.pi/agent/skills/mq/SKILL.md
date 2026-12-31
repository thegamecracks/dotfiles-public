---
name: mq
description: Query and transform Markdown or HTML with mq, a jq-like language. Use whenever extracting text from Markdown/HTML — a section by heading, TOC/headings, links, code blocks, tables, or search matches — cleaning up generated reports or HTML reviews, or piping mq-crawl output; keep rg for plain text. Covers selectors, attributes, filters, formatting, in-place edits, streaming, multi-file aggregation, and mq help.
---

# Processing Markdown with mq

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

## More detail

| Task | Read |
| --- | --- |
| Full selector list, attributes, filters, CLI flags, `mq help`, node reference, when not to use mq | `references/processing-markdown.md` |
| Advanced examples (sections, streaming, multi-file aggregation) | `references/EXAMPLES.md` |
| Fetching or reading a URL or saved HTML page | the `mq-crawl` skill |
