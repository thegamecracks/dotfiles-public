## Specialized Skills

`officecli load_skill <name>` — output is a SKILL.md, follow its rules.

**Loading rule**:

- Pick the most specific match in "When to use"; if none fits, load the format default (`word` /
  `pptx` / `excel`).
- Scenes already contain the format default's rules — load **one** skill per artifact, never stack.
- Independent skills (`word-form`) replace the format default rather than stacking on it.
- Loaded rules persist across turns; don't re-load each reply.
- Two distinct artifacts → two separate loads.

### Word (.docx)

- `word` — Reports, letters, memos, proposals, generic documents
- `academic-paper` — Journal / conference / thesis: APA / Chicago / IEEE / MLA citations, equations,
  SEQ + PAGEREF cross-refs, multi-column journal layout, bibliography. NOT for business reports or
  letters (route those to `word`)
- `word-form` — Fillable Word forms: content controls (SDT), form fields, mail-merge, document
  protection. Independent skill, not a scene layer — use instead of `word` when the artifact has
  editable fields

### PowerPoint (.pptx)

- `pptx` — Generic decks: board reviews, sales decks, all-hands, product launches
- `pitch-deck` — **Fundraising only** — seed / Series A-C / SAFE / convertible / strategic raise.
  NOT for sales / product / board decks (route those to `pptx`)
- `morph-ppt` — Cinematic Morph-animated presentations. NOT for static decks (route those to `pptx`)
- `morph-ppt-3d` — 3D Morph: GLB models, camera moves, depth. NOT for 2D-only Morph (route those to
  `morph-ppt`)

### Excel (.xlsx)

- `excel` — Generic workbooks, formulas, pivots, trackers
- `financial-model` — Financial models, scenarios, projections. NOT for general data analysis (route
  those to `excel`)
- `data-dashboard` — CSV/tabular data → KPI / analytics / executive dashboards with charts and
  sparklines. NOT for raw data tracking (route those to `excel`)

Example: a fundraising deck task → `officecli load_skill pitch-deck` → use the printed rules.

---

Related: main [`SKILL.md`](../SKILL.md) for CLI usage, [`editing.md`](editing.md) for document
operations.
