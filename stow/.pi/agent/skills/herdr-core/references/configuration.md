# Configuration

- `hc run` without a command starts this machine's own shell. Explicit
  commands are unchanged. Recovery shells use the same rule.
- `shell = ["nu"]` in `~/.config/herdr-core/config.toml`
  overrides the shell for new terminals
  and recovery. Each list item is one argument. Changes apply on the next
  launch; running programs stay running. A missing executable reports
  `spawn_failed`; recovery retries and logs launch errors in `holder.log`.
- Programs get the login session's environment with the core's terminal identity:
  TERM=xterm-256color, COLORTERM=truecolor and TERM_PROGRAM=ghostty, with no
  TERM_PROGRAM_VERSION. The caller's identity is not forwarded. Explicit API
  `env` overrides still apply; kept replacement shells retain that identity.
  A local `DISPLAY` or `WAYLAND_DISPLAY` is left out only when its socket is
  missing or refuses connections.
  A missing `XAUTHORITY` file does not remove a display.
