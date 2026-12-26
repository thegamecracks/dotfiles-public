# Rewrite queries

[Best practices](https://docs.ceramic.ai/api/search/best-practices.md) recommends rewriting natural-language questions into precise keywords and issuing multiple simple queries rather than one over-optimized query. Start from the agent-readable docs index at https://docs.ceramic.ai/llms.txt; any docs page is also available as Markdown by appending `.md`.

Rules on this page follow Ceramic's [Best practices](https://docs.ceramic.ai/api/search/best-practices.md) unless marked **Observed**; observed rules are field notes that may differ from or go beyond the docs.

Convert the user's question into keyword queries of **2–8 words**.

- **Do not send a bare single-token identifier.** The API accepts one word, but a lone handle, username, or package name gives the index nothing to disambiguate. Add likely context terms such as a platform (`github`, `reddit`), role (`author`, `maintainer`), or the matching site or domain name. Observed: a bare username returned only unrelated pages, while the handle plus a platform name surfaced relevant pages.
- **Avoid vague or abstract queries** (`technology trends`, `how people feel about AI`) and **misspelled or loosely related terms**; lexical matching relies on exact spelling and concrete terms. Rewrite conversational questions before searching.
- Extract specific entities, topics, locations, and dates.
- **Keep every hard constraint** from the question: the entity, city, state or country, year, product, company, team, league, or event. Dropping one returns results about the wrong thing.
- Replace relative time words such as `latest`, `current`, `recent`, `this year`, or `today` with the specific year or date. Use the current date from your context, or run `date` if you are unsure.
- Omit task words and filler such as `find`, `search`, `verify`, `official page`, or publisher names, unless the word is part of what you are looking for.
- Omit articles (the, a, an). Avoid prepositions (on, about, in, for, of, at, by, with) unless they are part of an established phrase or name (United States of America, Into the Wild).
- **Use concrete keywords and named entities.** Exact names, technical terms, product names or identifiers, people, dates, and phrases likely to appear in the target page. Filler such as "how does", "what are the", or "for beginners with examples" dilutes matching. Try the source's own vocabulary too (e.g. `whatsnew`, `changelog`, `release notes`).
- **Expand synonyms explicitly.** Ceramic does not match BBQ to barbecue or gym to fitness center. `gym membership cost fitness center pricing` beat either phrase alone.
- **Word order matters.** `cat house` finds outdoor shelters; `house cat` finds domestic cats.

**Never include these in a query:**

- Slashes. This means no URLs, links, or file paths.
- Numbers with commas, such as `101,342`.
- Non-Latin characters.

| Question | Bad query | Good query |
|---|---|---|
| What are United Airlines' carry-on size limits? | `carry-on dimensions` | `United Airlines carry-on size` |
| Who performed at the Super Bowl halftime show this year? | `Super Bowl halftime show performer` | `2026 Super Bowl halftime performer` (if asked in 2026) |
| Find the official schedule for Los Angeles bulky item pickup | `find official page schedule Los Angeles` | `Los Angeles bulky item pickup` |
| How do I start investing? | `how do I start investing` | `beginner investing strategies stocks bonds basics` |

## Multi-query variants

For questions that are not a simple lookup, run two or three variants and merge the results:

- One naming the entity: `FAA drone registration`.
- One using words likely to appear in the answer: `drone registration 250 grams`.
- One with synonyms: `recreational drone weight limit`.

Issue the variants in parallel and merge or rank the results yourself.

## Operators and punctuation

- **Exact phrases:** wrap in double quotes (`"security deposit return"`). Observed behavior: an exact phrase that exists works well; a nonsense quoted phrase returned 0 (the docs describe fallback to individual words, so don't count on it).
- **OR:** uppercase `OR` between terms or phrases, grouped with parentheses: `(orange marmalade OR jam) recipe`. Lowercase `or` is treated as a literal term. `AND` is unnecessary; terms are combined by default.
- **Punctuation:** **(Observed)** avoid everything except `-`, `+`, and `_`. Hyphens work (`machine-learning` ≈ `machine learning`), and `C++` works.
- **Version numbers:** **(Observed)** dots are the biggest trap. `OAuth 2.0`, `node.js`, `next.js`, `asp.net`, and `python 3.13` returned 0 results or unrelated garbage. Write `OAuth 2`, `OAuth2`, `oauth 2 0`, `node js`, `next js`, `asp net`, or `python 3 13` instead. The docs' own `OAuth 2.0` example does not reflect this observed behavior; keep splitting dots in version numbers.
- **Unsupported content** ([docs](https://docs.ceramic.ai/api/search/best-practices.md)): slashes/URLs/file paths, numbers with commas, and non-Latin characters. Observed: URLs and non-Latin queries returned malformed or empty responses; `1,000,000 users` only matched `users`. Ceramic indexes English pages only ([FAQ](https://docs.ceramic.ai/resources/faqs.md)).
- **`site:` is documented but unreliable in practice (Observed).** `site:oauth.net oauth` returned oauth.net pages, but `site:github.com actions workflow`, `site:docs.python.org asyncio tutorial`, `site:wikipedia.org pricing`, `site:bbc.com news`, and `site:nytimes.com news` all returned 0. Include the domain as a keyword instead, and verify.

## Result quality and follow-up

- Quality is uneven and volume is low: some queries return 0, and generic queries can surface old or irrelevant pages. Prefer precise keyword queries and fetch/verify candidate pages with `mq-crawl` rather than trusting titles, rankings, or excerpts.
- Empty results are normal. Retry with simpler terms, remove punctuation and version dots, add synonyms, reorder terms, or split into multiple queries. If several variants still return nothing relevant, stop retrying and use the direct-fetch fallback in [answering.md](answering.md).
- Versioned topics are a weak spot. Splitting dots (`python 3 15 whatsnew`) still fails to isolate a version, and the index can lag recent releases even when older documentation-family pages exist. A quoted phrase such as `"What's New In Python"` finds the docs family but not necessarily the current version. After two or three dot-free variants with no official result, fetch the docs directly rather than rewriting further.
- For fetching and reading result pages, use the `web-scraping` skill (`mq-crawl`).
