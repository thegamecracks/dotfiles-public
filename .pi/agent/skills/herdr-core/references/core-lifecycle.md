# Core lifecycle

## Recovery

- `hc keep <t>` (or `run --keep`) replaces a lost program with a shell,
  never reruns a task. `hc keep <t> --off` disables recovery. Signal death
  without an exit code is loss too. After a grace delay, recovery runs on
  every OS, including after a host shutdown. On Linux, systemd stops the core
  before its holders. Ordinary exits and explicit kills remain final. Streams
  end on loss; reattach after the restarted event. Pending input/attach may be
  unavailable: retry after recovery.

## Detached processes

- On Unix, exit, `hc kill`, pane close and server stop do not sweep detached
  processes. They hang up the terminal and end its own program and foreground
  job; deliberately detached programs can survive (background server ports may
  stay busy). Child terminals still end with their parent unless
  `--outlive-parent`. Unexpected holder loss still sweeps inherited cleanup
  tokens, including detached programs.

## Updates and the core server

- `hc update` also restarts an older running core when the installed binary
  is already current. JSON reports `restarted: true`; terminals keep running.
  Managed installs must be updated with their package manager instead, and
  one in a folder you can't write (Unix) the way it was installed.
- Startup never downloads updates.
- Never `hc server stop` or restart the user's core unless asked. It affects
  every terminal. Tests need their own `HC_SESSION` and scratch XDG paths.
