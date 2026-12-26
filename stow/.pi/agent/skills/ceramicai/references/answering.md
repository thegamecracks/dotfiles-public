# Answer and cite

Write a concise answer from the result descriptions, then list the sources you used as numbered references:

**Sources**
1. [Title](url)
2. [Title](url)

- Only cite URLs whose content you actually read: search result descriptions, or pages you fetched directly. Only include those that contributed to the answer.
- Never add a URL from memory without fetching it, even for an official source you expect to exist. If a fetch fails, you can suggest the user check an official site, but don't list it under **Sources**.
- Say when the evidence is weak, stale, incomplete, or not from an authoritative source, instead of presenting it as fact.
- If the results aren't useful, refine the query with more specific keywords and try again before giving up. If several variants still return nothing relevant, switch to the direct-fetch fallback below.

## When Ceramic alone is not enough

Ceramic returns indexed pages with text descriptions. Use another tool (for example the `web-scraping` skill's `mq-crawl`), or tell the user its limits, when the task needs:

- Live structured data, such as weather, stock prices, sports scores, or flight status
- The full content of a page beyond the result description
- Paywalled or non-public content
- Recent or versioned content that Ceramic's index does not cover

## Direct-fetch fallback

When Ceramic returns zero relevant results after a few query variants, stop refining queries and fetch candidate pages directly with `mq-crawl`. Prefer the official source for the topic (for example the project's docs site or changelog). Answer from the fetched content, state that Ceramic returned nothing useful, and cite the fetched page under **Sources** like any other source.
