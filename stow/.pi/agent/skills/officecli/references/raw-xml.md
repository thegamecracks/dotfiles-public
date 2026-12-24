# Raw XML & Round-Trip

## L3: Raw XML

Use when L2 cannot express what you need. No xmlns declarations needed — prefixes auto-registered.

```bash
officecli raw <file> <part>                          # view raw XML
officecli raw-set <file> <part> --xpath "..." --action replace --xml '<w:p>...</w:p>'
officecli add-part <file> <parent>                   # create new document part (returns rId)
```

`raw-set` actions: `append`, `prepend`, `insertbefore`, `insertafter`, `replace`, `remove`,
`setattr`. Run `officecli help <format> raw` for available parts.

---

## dump, refresh, and plugins

`officecli dump <file> [<path>]` emits a replayable batch JSON for round-trip — `.docx` (full
coverage), `.pptx` (text/tables/pictures/charts/notes/theme + OLE/3D/video/audio/SmartArt/morph/p15
transitions via raw-set passthrough), and `.xlsx` (cells/formulas/styles + tables, conditional
formatting, validations, comments, charts, sparklines, pictures, shapes, pivot tables;
slicers/chartEx/OLE via verbatim carrier). Path defaults to `/` (whole document); pass a subtree
path (docx: `/body`, `/body/p[N]`, `/body/tbl[N]`, `/theme`, `/settings`, `/numbering`, `/styles`;
pptx: `/presentation`, `/slide[N]`, `/theme`, `/notesMaster`, `/slideMaster[N]`, `/slideLayout[N]`,
`/noteSlide[N]`; xlsx: `/SheetName`, `/sheet[N]`) to scope the dump. `officecli refresh <file.docx>`
recalculates TOC page numbers / PAGE / cross-references after replay (requires Word + Windows for
`.docx`). `officecli plugins list` extends support to `.doc`, `.hwpx`, `.pdf` export.

Related: [`editing.md`](editing.md) for `batch` replay semantics, [`reading.md`](reading.md) for
paths.
