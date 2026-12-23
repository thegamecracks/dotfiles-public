# Running programs

API clients that already know a terminal's pane size can pass `size: {cols, rows}`
to `terminal.run` (both positive). It applies before the program starts. Omit it
for the unchanged configured headless size (default 200×120); later viewers
still resize the terminal normally. `display: {fg, bg, cursor, cell}` (as in
`terminal.attach`) likewise answers the program's color and cell-size queries
from its start, before any viewer attaches.

```sh
hc run cargo test                  # wait, stream output, return its exit code
hc run "cd app && bun test"        # one quoted string is a shell command
hc run --bg --name web bun dev     # background server; exit comes as a note
hc wait web --output ready         # match output printed AFTER this wait starts
hc read web --lines 100
```

If `hc run` reports a registry save failure, the program may already have run. Check `hc ls --all` (it shows finished terminals too) before retrying; if its record is gone (`--rm`), check what the command did.

`run` times out after 180 seconds by default (`--timeout S`): it prints
`[hc] still running as t3` and exits 124, but the program keeps running.
Use the returned address to wait/read it; don't launch a duplicate.
`hc attach <t>` lets a person interact directly; Ctrl+\ detaches.
`hc put <t> <file>` sends a file beside a terminal and prints its destination.
A direct link with chunk support times out per piece. On a multi-hop route,
a core sending the whole file to a relay applies its machine timeout to that call.
`hc label <t> key=value` adds labels.

To stop the program, and to remove its terminal, see [stopping-and-cleanup.md](stopping-and-cleanup.md). To run something slow without blocking your own shell tool, see [slow-commands.md](slow-commands.md).
