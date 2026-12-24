# Editing (L2: DOM Operations)

Addressing rules (1-based paths, 0-based `--index`, stable IDs, quoting):
[`reading.md#addressing`](reading.md#addressing).

### set — modify properties

```bash
officecli set <file> <path> --prop key=value [--prop ...]
```

**Any XML attribute is settable** via element path (found via `get --depth N`) — even attributes not
currently present. Without `find=`, `set` applies format to the entire element.

**Value formats:**

| Type       | Format                                    | Examples                                                         |
| ---------- | ----------------------------------------- | ---------------------------------------------------------------- |
| Colors     | Hex (with/without `#`), named, RGB, theme | `FF0000`, `#FF0000`, `red`, `rgb(255,0,0)`, `accent1`..`accent6` |
| Spacing    | Unit-qualified                            | `12pt`, `0.5cm`, `1.5x`, `150%`                                  |
| Dimensions | EMU or suffixed                           | `914400`, `2.54cm`, `1in`, `72pt`, `96px`                        |

**Dotted-attr aliases** — `font.<attr>` forms accepted on
shape/run/paragraph/table/row/cell/section/styles, e.g.
`--prop font.color=red --prop font.bold=true --prop font.size=14pt`. Run
`officecli help <fmt> <element>` for the full list.

### find — format or replace matched text

Use top-level `--find` / `--replace` on `set` (and `--find` on `query`). Legacy `--prop find=X`
still works but emits a hint.

```bash
# Format matched text (auto-splits runs)
officecli set doc.docx '/body/p[1]' --find weather --prop bold=true --prop color=red

# Regex matching (regex= still a prop flag)
officecli set doc.docx '/body/p[1]' --find '\d+%' --prop regex=true --prop color=red

# Replace text (use `/` for whole-document scope)
officecli set doc.docx / --find draft --replace final

# docx: tracked Find&Replace
officecli set doc.docx / --find draft --replace final --prop revision.author=Alice

# PPT — same syntax, different paths
officecli set slides.pptx / --find draft --replace final
```

**Path controls search scope:** `/` = whole document, `/body/p[1]` or `/slide[N]/shape[M]` =
specific element, `/header[1]` / `/footer[1]` = headers/footers.

**Notes:**

- Case-sensitive by default. Case-insensitive: `--prop 'find=(?i)error' --prop regex=true`
- Matches work across run boundaries
- No match = silent success. `--json` includes `"matched": N`
- **Excel:** only `find` + `replace` supported (no find + format props)

### add — add elements or clone

```bash
officecli add <file> <parent> --type <type> [--prop ...]
officecli add <file> <parent> --type <type> --after <path> [--prop ...]   # insert after anchor
officecli add <file> <parent> --type <type> --before <path> [--prop ...]  # insert before anchor
officecli add <file> <parent> --type <type> --index N [--prop ...]        # 0-based position (legacy)
officecli add <file> <parent> --from <path>                               # clone existing element
```

`--after`, `--before`, `--index` are mutually exclusive. No position flag = append to end.

**Element types (with aliases):**

- [`formats/docx.md`](formats/docx.md)
- [`formats/pptx.md`](formats/pptx.md)
- [`formats/xlsx.md`](formats/xlsx.md)

### Document-level properties (all formats)

```bash
officecli set doc.docx / --prop docDefaults.font=Arial --prop docDefaults.fontSize=11pt
officecli set doc.docx / --prop protection=forms --prop evenAndOddHeaders=true
officecli set data.xlsx / --prop calc.mode=manual --prop calc.refMode=r1c1
officecli set slides.pptx / --prop defaultFont=Arial --prop show.loop=true --prop print.what=handouts
```

Run `officecli help <format> /` for all document-level properties (docDefaults, docGrid, CJK
spacing, calc, print, show, theme, extended).

### Text-anchored insert (`--after find:X` / `--before find:X`)

Locate an insertion point by text match within a paragraph. Inline types (run, picture, hyperlink)
insert within the paragraph; block types (table, paragraph) auto-split it. PPT only supports inline.

```bash
# Word: inline run after matched text
officecli add doc.docx '/body/p[1]' --type run --after find:weather --prop text=" (sunny)"

# Word: block table after matched text (auto-splits paragraph)
officecli add doc.docx '/body/p[1]' --type table --after "find:First sentence." --prop rows=2 --prop cols=2
```

### Clone

`officecli add <file> / --from '/slide[1]'` — copies with all cross-part relationships.

### move, swap, remove

```bash
officecli move <file> <path> [--to <parent>] [--index N] [--after <path>] [--before <path>]
officecli swap <file> <path1> <path2>
officecli remove <file> '/body/p[4]'
```

When using `--after` or `--before`, `--to` can be omitted — the target container is inferred from
the anchor.

### batch — multiple operations in one save cycle

**Atomic by default:** every item still runs and is reported (so `N succeeded, M failed` stays
meaningful and every failure surfaces), but if _any_ item fails the whole batch rolls back — the
file on disk is left byte-identical to before the batch ran. Use `--best-effort` to restore the old
apply-what-succeeds behavior (useful for lossy `dump→batch` replays where losing the whole thing
over one unsupported item is worse than a partial result). `--stop-on-error` only changes how early
the run stops (remaining items are `skipped`), not whether what ran gets kept — combine it with
`--best-effort` if you want "stop at first failure but keep what already succeeded." `--force` on
`batch` is a deprecated alias for the default continue-on-error mode; the protection-bypass
`--force` belongs to `set`/`add`. Failed items carry a machine-readable `code` field (same list as
`error.code`); a rolled-back batch's JSON summary carries `"atomicRolledBack": true`.

For round-trip `dump`, `refresh`, and `plugins`, see [`raw-xml.md`](raw-xml.md).

```bash
echo '[
  {"command":"set","path":"/Sheet1/A1","props":{"value":"Name","bold":"true"}},
  {"command":"set","path":"/Sheet1/B1","props":{"value":"Score","bold":"true"}}
]' | officecli batch data.xlsx --json

officecli batch data.xlsx --commands '[{"op":"set","path":"/Sheet1/A1","props":{"value":"Done"}}]' --json
officecli batch data.xlsx --input updates.json --best-effort --json   # keep whatever succeeds even if some items fail
```

Supports: `add`, `set`, `get`, `query`, `remove`, `move`, `swap`, `view`, `raw`, `raw-set`,
`validate`, `meta`. Fields: `command` (or `op`), `path`, `path2` (swap's second path), `parent`,
`type`, `from`, `to`, `index`, `after`, `before`, `props`, `selector`, `mode`, `depth`, `part`,
`xpath`, `action`, `xml`. Query items also take `compact` and `fields`; read items ignore `props`.

---

Related: [`raw-xml.md`](raw-xml.md) when L2 cannot express what you need; [`watch.md`](watch.md) for
interactive selection and marks; [`pitfalls.md`](pitfalls.md) for conventions.
