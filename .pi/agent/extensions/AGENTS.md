# Extensions workspace

Pi extension sources. Docs and API types live in the Pi install:
`~/.bun/install/global/node_modules/@earendil-works/pi-coding-agent/`

- **Docs**: `docs/` — `extensions.md` is 3,300 lines, so grep it for a section
  anchor and `sed -n` that range.
- **API types**: `dist/core/*.d.ts` is authoritative (`system-prompt.d.ts` holds
  `BuildSystemPromptOptions`). `dist/bundle/` is minified: one 50KB line per
  file, useless to grep.
- **System prompt customization**: `docs/extensions.md` §before_agent_start;
  working example `examples/extensions/prompt-customizer.ts`.
- **Skills**: `~/.agents/skills/*/SKILL.md`.

Check: `bun check`, `bun fmt`, `bun lint`, and `bun test`.
The `.githooks/pre-commit` hook runs `bun check`; a fresh clone needs
`git config core.hooksPath .githooks`.
