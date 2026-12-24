# PowerPoint (.pptx) Conventions

Full element inventory and properties: `officecli help pptx`. This file lists conventions and
gotchas `help` does not surface.

- align/distribute are **slide** props, not `help` elements:
  `officecli set deck.pptx '/slide[1]' --prop align=slide-left --prop targets=/slide[1]/shape[1]`
  (or `--prop distribute=horizontal --prop targets=...`). `targets=` accepts `shape[@id=N]` paths,
  not just positional.
- connector: from/to accept full-path `@name=`/`@id=` forms (bare `@name=Foo` is rejected; must be
  `/slide[N]/shape[@name=Foo]`), startshape/endshape SetByPath; edge-to-edge anchoring by default,
  fromSide/toSide to force an edge, fromIdx/toIdx for raw cxn index.
- group: `ungroup=true` dissolves back to slide-absolute; link/tooltip and deep walk by
  get/query/add/remove.
- shape: `effective.X` + `effective.X.src` readbacks; `arrow` alias for rightArrow;
  slideMaster/slideLayout typed add/set/remove.
- chart: pieOfPie, barOfPie, axisLine/gridline per-attr setters, `chartBuild=byCategory|bySeries`
  with animation, line dropLines/hiLowLines/upDownBars, anchor=x,y,w,h shorthand.
- table: built-in PowerPoint style catalogue, `/col[C]` get + swap/copyFrom, row/col Move/CopyFrom.
- comment: legacy + modern p188 threaded round-trip.
- animation: 15 emphasis + 16 exit presets, multi-effect chains, motion-path presets,
  repeat/restart/autoReverse.
- transition: 12 p15 presets + morph/p14.
- ole: preview=, full dump round-trip via add-part + raw-set.
- model3d: rotation=ax,ay,az; full dump round-trip.
- smartart: not a `help` element; round-trips via add-part/raw-set.
- diagram: add-only mermaid → native shapes or rendered image (`--type diagram`/`flowchart`).

Related: [`editing.md`](../editing.md) for add/set/find/batch mechanics,
[`reading.md`](../reading.md) for get/query/paths, [`pitfalls.md`](../pitfalls.md) for shell
gotchas.
