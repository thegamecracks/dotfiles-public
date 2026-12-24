# Word (.docx) Conventions

Full element inventory and properties: `officecli help docx`. This file lists conventions and
gotchas `help` does not surface.

- `create --minimal` for raw OOXML scaffolding.
- `get /` exposes locale + `/comments` `/footnotes` `/endnotes`.
- `add` uses `--type row`/`tr` and `--type cell`/`td`; `help` names them `table-row`/`table-cell`.
- run:
  - `revision`: `revision.type=ins|del|format|moveFrom|moveTo`, `revision.action=accept|reject`,
    `.author`, `.date`. On `set /revision[...]`, bare `@author=`/`@type=` selectors filter
    accept/reject; `query 'revision[...]'` needs the dotted `revision.author=`/`revision.type=`
    form. Move + revision is run-level paths only, not paragraph-level.
  - `range=START:END`: format a char span by explicit 0-based half-open offset on a paragraph/shape
    path instead of addressing a run (the offset sibling of `find=`).
- table: virtual column ops (add/remove/move/copyfrom on `/body/tbl[N]/col`); `cantSplit` on row and
  `nowrap` on cell work on both add and set.
- style: `direction`, `indents`, `pbdr`, `lineSpacing` work on Add/Set.
- textbox/shape: add-mostly. Get returns raw XML preview only (no structured readback); Set is
  limited to width/height/geometry/fill/line.*. Position uses `anchor.x`/`anchor.y`, not bare x/y.
  `textDirection`/rotation/gradient/shadow are textbox-only — docx shape itself has neither rotation
  nor gradient.
- diagram: add-only mermaid → native shapes or rendered image (`--type diagram`/`flowchart`); no x/y
  at add-time, reposition via `set /body/group[N]`.
- ole: embedded round-trip on dump→batch.
- `docDefaults.rtl` and `autoHyphenation` are document-level props.

Related: [`editing.md`](../editing.md) for add/set/find/batch mechanics,
[`reading.md`](../reading.md) for get/query/paths, [`pitfalls.md`](../pitfalls.md) for shell
gotchas.
