# Excel (.xlsx) Conventions

Full element inventory and properties: `officecli help xlsx`. This file lists conventions and
gotchas `help` does not surface.

- sheet: cascade-aware rename, print margins, printTitleRows/Cols, rightToLeft sheetView.
- row: `c{N}=` cell-content shorthand; add accepts `--from /Sheet/col[L]`; formula-ref rewrite on
  insert.
- col: formula-ref rewrite, named-range follow on move.
- cell:
  - `--shift left|up` on remove, `shift=right|down` on add (Excel UI dialog parity).
  - formula auto-detect; OFFSET/INDIRECT in calc.
  - type=richtext + runs, merge=range/sweep, direction=rtl, phonetic.
- chart: per-axis RTL/title, anchor=x,y,w,h, pareto.
- namedrange: formula-body inlined at parse; volatile; `[@name=X]`.
- pivottable: cache CoW + cross-pivot sharing, `labelFilter=field:type:value` (add-time only),
  `topN=integer` (add-time only), `fillDownLabels` is an alias of `repeatLabels` not a separate
  feature, `calculatedField`.
- CF: databar/colorscale/iconset/formulacf/cellIs/topN/aboveAverage.
- Query supports `merge`/`mergedrange`.
- Workbook password.
- Shape selector enumerates leaves inside grpSp.
- CSV/TSV import is `officecli import <file> <parent-path> <source-file>`, not an element type.

### Pivot tables (xlsx)

```bash
officecli add data.xlsx /Sheet1 --type pivottable \
  --prop source="Sheet1!A1:E100" --prop rows=Region,Category \
  --prop cols=Year --prop values="Sales:sum,Qty:count" \
  --prop grandTotals=rows --prop subtotals=off --prop sort=asc
```

Key props: `rows`, `cols`, `values` (Field:func[:showDataAs]), `filters`, `source`, `position`,
`layout` (compact/outline/tabular), `repeatLabels`, `blankRows`, `aggregate`, `showDataAs`
(percent_of_total/row/col, running_total), `grandTotals`, `subtotals`, `sort`. Aggregators: sum,
count, average, max, min, product, stdDev, stdDevp, var, varp, countNums. Date columns auto-group.
Full pivot schema: `officecli help xlsx pivottable`.

### Sort (xlsx)

```bash
officecli set data.xlsx /Sheet1 --prop sort="C desc" --prop sortHeader=true
officecli set data.xlsx '/Sheet1/A1:D100' --prop sort="A asc" --prop sortHeader=true
```

Format: `COL DIR[, COL DIR ...]`. Rejects ranges with merged cells or formulas. Sidecar metadata
(hyperlinks, comments, conditional formatting, drawings) follows rows automatically.

Related: [`editing.md`](../editing.md) for add/set/find/batch mechanics,
[`reading.md`](../reading.md) for get/query/paths, [`pitfalls.md`](../pitfalls.md) for shell
gotchas.
