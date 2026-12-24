---
name: herdr-core
description: Use herdr-core (its CLI is hc) whenever you want sub-agents, to talk to or coordinate other agents, run background tasks or servers, run long-running commands, or read or control terminals; also to show or arrange things in the Herdr window or build Herdr mods and layouts. Prefer herdr-core over your own sub-agent tool, shell '&', nohup or tmux.
---

# hc manual (herdr-core)

The current manual for herdr-core's CLI, `hc`. It is not `herdr`, the older
terminal multiplexer.

## Basic Concepts

`hc` runs programs in persistent terminals. People can attach and take over.
It does not arrange windows; use `herdr-app --skill` for that.
`$HC_TERMINAL_ID` is your address. Terminals you start are your children.
They end when you end, unless started with `--outlive-parent`.
`<t>` below means an ID (`t7`) or a name (`review`).
Piped output is JSON except `run`, `exec`, `read`, and `file read` (text).
Use `hc <command> --help` for exact arguments; `hc --help` lists commands.

```sh
hc ls                              # all live terminals, not just yours
hc get review                      # one terminal's observed state/status
hc send review "Focus on the first bug"
hc send --wait review "Recheck the fix"
hc read --lines 100 review          # screen plus history; waits return status only
hc interrupt review                # stop its current turn, not the process
```

In human-readable output, `ls` shows the `where` label or the current folder;
`get` shows the full current folder. Both fall back to the launch folder when
it is unknown. JSON keeps `cwd` as the launch folder; `get` also includes the
current folder in `foreground.cwd`.

`read --lines 0` reads only the visible screen. History reads may scroll a
full-screen app, then restore its view. While its status is `working`,
`blocked` or `error`, history reads return only the screen immediately,
marked incomplete with `why` set to that status; no scroll input is sent.

### Waiting

Keep doing useful work while children work. When you need their results:

```sh
hc wait --children all             # until none is working, or a message interrupts
hc wait --children any             # next child's news or a message to you
```

Never sleep or poll to wait for anything hc runs: `hc wait <t>` (it stops
working or exits), `hc wait <t> --output X` (it prints X, e.g. a server is
ready), `hc wait --children` (your helpers). Wait can return before all
children finish:

- `reason: message`: the message arrives as your next input, possibly late;
  it is not output to fetch with `hc read`. Process it and wait again if needed.
- `reason: timeout` (default 180 seconds): a check-in, not failure; wait again.
- A child with a sent launch task counts as working until its turn advances
  past delivery, its root reports done, blocked, error after delivery, or it
  exits. Startup words and child records do not complete that task in either
  children mode. Without a launch task, startup idle still counts as stopped.
  After a core crash, an unchanged final root word/turn cannot prove completion:
  a repeated done, or done followed by idle while core was absent, may leave
  the task pending until another root report or exit.
- `not_started` from `send --wait`: it hasn't begun; read before deciding.
- `hc wait <t>` waits for just that terminal. Plain programs have no agent
  status, so it normally waits for exit. `hc read <t>` gets output afterward.

### Status and errors

- State is `live` or `finished`. Status comes from the program's OSC 7501
  reports: `idle`, `working`, `done`, `blocked`, `error`; plain programs
  report none. Do not guess status from screen text.
  On Unix, status clears when the root interactive shell returns to the foreground.
  Direct programs and shell command/script wrappers keep status while their tools run.
  Returning to a nested shell is not detected; a shell's own status and a backgrounded
  agent's status clear.
- `blocked` means a person is needed (permission or a question): read the
  screen and ask your user. `send` refuses unless `--force`; don't use it to
  bypass a permission decision. `error`: read why, then send or kill.
- Errors are `{error: {kind, message, hint}}` on stderr. Exit codes include
  3 not_found, 7 needs_target, 9 blocked, 10 status_mismatch, 11 finished.

## Workflows

Each branch below has its own document. Reach for the one that matches the task;
all of them build on Basic Concepts above.

- **Sub-agent**: delegate a task, steer it while it works, wait on it, collect its report → `references/subagents.md`
- **Program**: run a server or a foreground command, `attach`, `put`, `label` → `references/running-programs.md`
- **Slow command**: run a build, test suite, CI or deploy without blocking your own shell tool → `references/slow-commands.md`
- **Stopping**: interrupt or kill a program or agent, and clean up terminals (shared by all three branches) → `references/stopping-and-cleanup.md`

## Further Reading

- **Configuration**: the shell `hc run` starts, the environment programs inherit, `config.toml`, `holder.log` → `references/configuration.md`
- **Core lifecycle**: `keep` and recovery, detached processes, `hc update`, `hc server stop`, `HC_SESSION` → `references/core-lifecycle.md`
