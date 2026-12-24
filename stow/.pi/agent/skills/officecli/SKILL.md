---
name: officecli
description: Create, analyze, proofread, and modify Office documents (.docx, .xlsx, .pptx) using the officecli CLI tool. Use when the user wants to create, inspect, check formatting, find issues, add charts, or modify Office documents.
---

# officecli

AI-friendly CLI for .docx, .xlsx, .pptx. Single binary, no dependencies, no Office installation
needed.

---

## Strategy

**L1 (read) → L2 (DOM edit) → L3 (raw XML).** Work at the highest abstraction that can express the
change; drop to raw XML only when L2 can't. Add `--json` for structured output.

**Before doc work, check Specialized Skills**
([`references/specialized-skills.md`](references/specialized-skills.md)). Fundraising decks,
academic papers, fillable Word forms, financial models, dashboards, and Morph animations need
their own skill loaded first — `officecli load_skill <name>` once, then proceed.

---

## Working Loop

1. **Inspect.** `view outline` / `view stats` / `get` / `query` to locate targets; prefer stable
   `@id=` paths over positional indices. Done when every target path is captured and resolves via
   `get`.
2. **Edit.** `set` / `add` / `remove` / `batch`. Done when each mutation returns `--json`
   `success: true` (or its failure is read and corrected). Addressing rules (1-based paths,
   0-based `--index`, quoting, stable IDs): [`references/reading.md#addressing`](references/reading.md#addressing).
3. **Verify (done).** `validate` passes and `view issues` shows no unintended issues. `save` or
   `close` before any non-officecli program reads the file.

---

## Help System (IMPORTANT)

**When unsure about property names, value formats, or command syntax, ALWAYS run help instead of
guessing.** One help query beats guess-fail-retry loops.

`officecli help` ≡ `officecli --help`, and `officecli <cmd> --help` ≡ `officecli help <cmd>` — same
content.

```bash
officecli help                                  # All commands + global options + schema entry points
officecli help docx                             # List all docx elements
officecli help docx paragraph                   # Full schema: properties, aliases, examples, readbacks
officecli help docx set paragraph               # Verb-filtered: only props usable with `set`
officecli help docx paragraph --json            # Structured schema (machine-readable)
officecli help all                              # Flat dump of every (format, element, property) — grep it
```

Format aliases: `word`→`docx`, `excel`→`xlsx`, `ppt`/`powerpoint`→`pptx`. Verbs: `add`, `set`,
`get`, `query`, `remove`.

---

## Performance: Resident Mode

**Every command auto-starts a resident on first access** (60s idle timeout) — file-lock conflicts
are automatically avoided. Explicit `open`/`close` is still recommended for longer sessions (12min
idle timeout):

```bash
officecli open report.docx       # explicitly keep in memory
officecli set report.docx ...    # no file I/O overhead
officecli close report.docx      # save and release
```

Opt out of auto-start: `OFFICECLI_NO_AUTO_RESIDENT=1`.

**Flush only at the non-officecli boundary.** officecli's own reads (`get`/`query`/`view`/`dump`)
always see your latest edits, so you never need to save mid-workflow. Run `save` (keeps the
resident) or `close` (flush + release) only **before a non-officecli program reads the file** —
python-docx/openpyxl, Word, a renderer, delivery/upload. Idle sessions auto-flush within seconds;
`OFFICECLI_RESIDENT_FLUSH=each` makes every mutation flush before returning.

---

## Quick Start

**PPT:**

```bash
officecli create slides.pptx
officecli add slides.pptx / --type slide --prop title="Q4 Report" --prop background=1A1A2E
officecli add slides.pptx '/slide[1]' --type shape --prop text="Revenue grew 25%" --prop x=2cm --prop y=5cm --prop font=Arial --prop size=24 --prop color=FFFFFF
```

**Word:**

```bash
officecli create report.docx
officecli add report.docx /body --type paragraph --prop text="Executive Summary" --prop style=Heading1
officecli add report.docx /body --type paragraph --prop text="Revenue increased by 25% year-over-year."
```

**Excel:**

```bash
officecli create data.xlsx
officecli set data.xlsx /Sheet1/A1 --prop value="Name" --prop bold=true
officecli set data.xlsx /Sheet1/A2 --prop value="Alice"
```

---

## References

Load only the document(s) for the task at hand:

- Read, inspect, query, validate, or address elements —
  [`references/reading.md`](references/reading.md)
- Edit properties, text, structure, batch changes — [`references/editing.md`](references/editing.md)
- Work with a specific format's elements —
  [`references/formats/docx.md`](references/formats/docx.md) ·
  [`references/formats/pptx.md`](references/formats/pptx.md) ·
  [`references/formats/xlsx.md`](references/formats/xlsx.md) (includes pivots, sort)
- Raw OOXML, dump/refresh/plugins, round-trip — [`references/raw-xml.md`](references/raw-xml.md)
- Live preview, browser selection, marks — [`references/watch.md`](references/watch.md)
- Common pitfalls and shell escaping — [`references/pitfalls.md`](references/pitfalls.md)
- Choose and load a specialized `load_skill` —
  [`references/specialized-skills.md`](references/specialized-skills.md)

---

## MCP

The MCP tool takes a single `command` string, passed through to the CLI verbatim
(`{"command":"help docx paragraph"}`), not a structured `{"format":...,"type":...}` object.
