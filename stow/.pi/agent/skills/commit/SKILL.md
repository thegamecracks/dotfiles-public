---
name: commit
description: Commit working changes as small, reviewable conventional commits. Use when asked to commit, and at the end of any task before opening a PR.
---

Commit the relevant working changes as small, modular commits: one logical change each. Concerns a reviewer reads differently (behavior, refactors, tests, docs, config) get their own commits when separable. Each commit contains only what belongs to it; unrelated leftovers stay out of the series entirely (mention them instead).

Give each commit a self-contained working state that passes the repository's hook checks. Repo-wide hooks such as typecheckers and tests still see files left untracked in the working tree, while unstaged changes to tracked files may be temporarily stashed. If an intermediate commit cannot pass without the files of a later commit, commit those changes together instead.

Messages follow conventional commits (CI enforces the format). The title says **what** changed; the body says **why**: the intent or the problem being solved, never a summary of the diff. Write messages using heredocs, and wrap body lines at 72 characters:

```sh
git commit -F - <<'EOF'
feat(auth): add session timeout

Users stayed logged in indefinitely, a security risk on shared
devices. Sessions now expire after 24h of inactivity.
EOF
```

Bad: a body that restates what the diff already shows ("added a timeout and updated the hooks"), or says nothing ("fix: fix bug").

Before committing, check whether the change resolves a tracked issue; if so, the commit body must end with a closing keyword such as `Closes #N`.
