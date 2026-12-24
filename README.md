# dotfiles-public

## Prerequisites

- [GNU stow](https://www.gnu.org/software/stow/manual/stow.html)

## Cheatsheet

```bash
cd dotfiles-public
stow stow  	        # stow the "stow" directory in this repo (aptly named)
stow --adopt stow   # migrate files to this repository
```

Run above commands from repo root. If in subdirectory, you need to manually set
the stow dir and target (output) dir with `-d/--dir` and `-t/--target`. Kind of
a hassle.

## Folding

What's folding? Symlinking an entire directory instead of the individual files
within it. It helps keep external modifications in sync with this repo instead
of accidentally leaving it untracked.

Not everything should be folded. Symlinking an entire `node_modules` for example
would be annoying!

If I end up unfolding a stowed directory that I shouldn't have unfolded,
`stow --restow .` won't refold it.

To help with this, I vibe coded a `./stow-status.py` script to determine which
directories can be refolded:

```bash
$ ./stow-status.py
folded (58)
  .agents
  .agents/skills
  .agents/skills/agent-browser
  ...
  .pi/agent/extensions
  .pi/agent/extensions/git-guardrails
  .pi/agent/extensions/pi-assisted-by
foldable (17)
  .config/herdr-core
  .config/herdr-core/templates
  .pi/agent/skills
  .pi/agent/skills/chief-of-staff
  .pi/agent/skills/code-review
  ...
rm -r -- /home/thegamecracks/.config/herdr-core && ln -s -- ../dotfiles-public/.config/herdr-core /home/thegamecracks/.config/herdr-core
rm -r -- /home/thegamecracks/.config/herdr-core/templates && ln -s -- ../../dotfiles-public/.config/herdr-core/templates /home/thegamecracks/.config/herdr-core/templates
rm -r -- /home/thegamecracks/.pi/agent/skills && ln -s -- ../../dotfiles-public/.pi/agent/skills /home/thegamecracks/.pi/agent/skills
rm -r -- /home/thegamecracks/.pi/agent/skills/chief-of-staff && ln -s -- ../../../dotfiles-public/.pi/agent/skills/chief-of-staff /home/thegamecracks/.pi/agent/skills/chief-of-staff
...
unfolded (11)
  .config
  .config/herdr-app
  .config/micro
  .config/ruff
  .config/shell
  .config/zed
  .pi
  .pi/.pi
  .pi/agent
  .pi/agent/git
  .pi/agent/prompts
missing (0)
```

`folded` prints existing folded directories, `unfolded` prints directories that
have external/untracked files, and `foldable` prints directories I could fold.

Every foldable directory is accompanied with the necessary `rm` + `ln -s`
command to fold it. Looks scary!

Don't blindly run every `rm` command. Decide exactly which directories you
want to fold, like `.agents`, and run that command. Run `./stow-status.py`
afterward to make sure it worked.

Conveniently the `unfolded` section also gives me hints on which directories are
mismatched. `.pi/agent/prompts` had an extra prompt template I wanted to
discard, and `.pi/agent/git` was a leftover directory I had in my repo.

There's also a `conflict` status that can be printed if this repo conflicts with
another stow package.

`./stow-status.py` should be purely read-only, but run at your own risk!
