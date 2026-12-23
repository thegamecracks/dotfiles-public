# Stopping and cleanup

- Stop a long-lived program with `hc interrupt <t>`: it presses ctrl+c into
  the terminal and reports what happened (`{"key":"ctrl+c","outcome":"exited"}`).
  SIGINT reaches the program's own shutdown hooks, so it flushes and cleans up
  after itself and `hc get <t>` shows `reason: exited` with an exit code. That
  is the right stop for dev servers, watchers, and `mvnw`/`gradle`-run JVMs;
  the sidecars they started (a Docker Compose database, a spawned worker) go
  down with them. `hc kill` hangs up and escalates to SIGKILL, which skips
  shutdown hooks and leaves those sidecars behind; keep it for a program that
  ignores ctrl+c, and for agents, where ctrl+c stops the turn, not the process.
- Once work is accepted: `hc interrupt <t>` (above), then `hc rm <t>`. Only
  clean up terminals you started; `hc ls` includes your user's other live work.
