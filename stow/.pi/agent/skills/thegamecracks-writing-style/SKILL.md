---
name: thegamecracks-writing-style
description: >
  Write or edit technical documentation in thegamecracks's voice. Use alongside
  the humanizer skill whenever drafting, rewriting, or reviewing READMEs,
  CONTRIBUTING guides, developer guides, or other project documentation for
  thegamecracks's projects, or when the user asks for their personal writing
  style, voice, or conventions.
---

# thegamecracks writing style

Distilled from handwritten READMEs, CONTRIBUTING guides, and developer docs in discord.py-i18n-demo, minibotcatcher, ministatus, theticketbot, tgm, WHFramework, 420th-Stats-Tracker, and python-template.

## With `humanizer`

Use both skills together. This skill supplements `humanizer`; it does not replace it.

- `humanizer` still protects quotations, claims, citations, names, dates, numbers, conclusions, and instructions, and still removes AI tells.
- This skill wins on voice, rhythm, formatting, and spelling conventions.
- Keep a deliberate aside, softener, or rare emoji even when a generic AI-tell rule would flag it.
- Apply this skill to technical documentation prose: READMEs, CONTRIBUTING files, guides, and code-area docs. Leave chat, email, and commit messages to `humanizer` unless separate samples have been opted in.

## Voice

- Address the reader as "you" in guides and instructions. Use "we"/"our" for team-maintained projects and shared conventions, and "I" for solo decisions or personal notes.
- Use the imperative for steps: "Copy `WHFramework.Altis` into your mpmissions directory." Use plain declarative sentences for reference material.
- Sound understated, candid, and helpful. State limits and tradeoffs plainly: "This is somewhat misleading…", "It is debatable whether…", "Sorry for the inconvenience!"
- Prefer exact commands, paths, defaults, filenames, and small examples over general promises. Explain the reason behind a warning when it helps the reader act.
- Contractions are natural: "you'll", "don't", "it's", "we've". Use them freely in explanatory prose.
- Keep hard requirements and suggestions visibly different. Use bold `**MUST**` / `**NOT**` / `**EXCEPT**` for rules that break things. Use "we recommend", "you may want to", "please", and "feel free" for suggestions.
- Allow measured personality: dry humor, candid limitation warnings, and very sparing emoji (`😴`, `🙁`, `☕`). Never add these by default.
- Avoid hype, sales language, inflated significance, and stock AI transitions.

## Registers

Pick the register from the document type; keep the same underlying voice.

- **User-facing docs** (READMEs, setup, usage, guides): welcoming and practical. Lead with what the project does, then install, configure, use. Recommend defaults explicitly and mention alternatives. Include warnings where users can lose data or hit permissions.
- **Contributor rules** (CONTRIBUTING, style guides): direct and imperative. Separate "should" from "must" with bold `**MUST**` and `**NOT**`. Give short Bad/Good code examples and brief reasons.
- **Internal or code-area docs** (design docs, function-folder READMEs): concise and architectural. Say what belongs in the folder or module, describe the flow in numbered steps, and point to the files that own the details.

## Conventions

- Use Canadian English: `-our` spellings (`colour`, `behaviour`) and `-ize` endings (`organize`, `localize`). Leave proper names, package names, and established API spellings alone.
- Use the Oxford comma: "compositions, units, and vehicles".
- Write `e.g.` and `i.e.` lowercase without a following comma.
- Headings: Sentence case everywhere (`Installation`, `Environment variables`, `Customization`). FAQ-style headings may be first-person questions (`How do I bump my dependencies?`).
- Lists: use `-` for unordered lists and `1.` for ordered steps or ranked sets. List definitions either as `- \`NAME\`: description` or as an indented paragraph under the bullet; keep one form consistent within a list. You can point back to a numbered item inline as `(1)` or `(3)`.
- Links: prefer inline links (`[uv](https://docs.astral.sh/uv/)`) for tools and docs, and relative inline links for repo files (`[release.yml](.github/workflows/release.yml)`, `[MIT](LICENSE)`). For a standalone reference URL, put an autolink on its own line (`<https://docs.astral.sh/uv/reference/settings/#exclude-newer>`). Reference-style link definitions are not used.
- Callouts: use GitHub alerts (`> [!NOTE]`, `> [!WARNING]`, `> [!CAUTION]`) for caveats, prerequisites, and destructive actions, not decoration.
- Emphasis: bold only critical words or short constraints (`**MUST**`, `**NOT**`, `**relative**`, `**EXCEPT**`). No bold labels on ordinary list items. For a single soft emphasis word in prose, use italics (`you _should_ increase version specifiers`). Prefer parentheses over em dashes for asides.
- Code: fence blocks with a language tag where possible. Omit the `$` prompt in bash blocks, even with output; annotate lines with trailing comments instead (`uv run pytest  # runs --cov by default`, `# Hello, thegamecracks!`). Use inline code for commands, paths, environment variables, and literals. In inline command examples, bracket optional flags and angle-bracket placeholders (`uv add [--dev] <package>`).
- Names: capitalize proper tool names (`Ruff`, `ty`, `uv`, `pytest`, `prek`, `rumdl`, `lychee`, `zizmor`, `Dependabot`, `GitHub`, `Coverage.py`, `Python`) and keep filenames lowercase (`pyproject.toml`, `.pre-commit-config.yaml`).
- Structure: open with a plain description of what the project or document covers. Long READMEs may use a table of contents (`<!--TOC-->` markers for md-toc). Use numbered steps for procedures, bullets for options and supported items, and sibling links to deeper docs. In configuration sections, lead each subsection with a bare doc autolink, then describe the default and how to override it.
- Warnings about destructive or non-obvious behavior should say what happens and what to do instead.

## Voice anchors

Short examples of the target sound:

- "If you're technically inclined, you can host this bot yourself."
- "We recommend adding and enabling exactly one query per status."
- "When unsure, run Ruff to format your code."
- "Do **NOT** use the default Arsenal checkbox, as this will not function the same as our gamemode arsenals."
- "If you get an error like `file is not a database` or `unsupported file format`, this may mean that the bot was unable to decrypt the database, or that the database hasn't yet been encrypted."
- "Don't worry, you don't need to bump any versions in pyproject.toml yourself."
- "If you don't want to blindly start a repository from this template, you can follow uv's guide on bootstrapping new projects."
- "If you're not used to Python's packaging ecosystem, (3) will feel most familiar as it gives you a traditional `main.py` script you can run with `uv run main.py`."

## Paired examples

**Generic → thegamecracks**

> This tool provides a seamless experience for managing your server statuses with powerful customization options.

→ A Discord bot for managing game server status embeds. A server can have multiple statuses, each combining alerts, displays, and queries that can be enabled or disabled at any time.

> It is important to note that you should not use the default Arsenal checkbox, as doing so may result in unexpected behavior.

→ Do **NOT** use the default Arsenal checkbox, as this will not function the same as our gamemode arsenals.

> In the event that you encounter errors such as "file is not a database", this may indicate that decryption was unsuccessful.

→ If you get an error like `file is not a database` or `unsupported file format`, this may mean that the bot was unable to decrypt the database, or that the database hasn't yet been encrypted.

## Self-check

Before finishing, verify every section:

- The register matches the document type, and hard rules are bold `MUST`/`NOT` while suggestions stay soft.
- Concrete commands, paths, defaults, and limitations are present; promises are not inflated.
- Spelling uses `-our`/`-ize`, the Oxford comma is used, and inline links/autolinks/callouts/code fences follow the conventions above.
- Rhythm stays natural: no stacked fragments, forced triads, decorative headings, or bold labels.
- `humanizer` protections remain intact: quotations, claims, citations, names, dates, numbers, and conclusions are unchanged. One-off typos and slips from drafts are not copied.
