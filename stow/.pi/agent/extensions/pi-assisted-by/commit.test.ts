import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { appendTrailers, isGitCommit, shellQuote } from "./commit.ts";

describe("isGitCommit", () => {
  const commits = [
    `git commit -m "fix: x"`,
    `git commit -q -m "fix: x"`,
    `git commit --message="fix: x"`,
    `git commit -F - <<'EOF'\nfix: x\nEOF`,
    `git commit --amend --no-edit`,
    `cd repo && git commit -m "fix: x"`,
    `git add . && git commit -m "fix: x" && git show --stat`,
  ];
  for (const cmd of commits) {
    test(cmd.split("\n")[0], () => assert.equal(isGitCommit(cmd), true));
  }

  const others = [
    "git status",
    "git log --oneline",
    "git commit-tree HEAD^{tree}",
    "git commit-graph write",
    "git push",
  ];
  for (const cmd of others) {
    test(`not: ${cmd}`, () => assert.equal(isGitCommit(cmd), false));
  }
});

describe("appendTrailers", () => {
  test("injects --trailer right after git commit", () => {
    assert.equal(
      appendTrailers(`git commit -m "fix: x"`, "Assisted-by: M"),
      `git commit --trailer 'Assisted-by: M' -m "fix: x"`,
    );
  });

  test("stays inside the commit segment when commands are chained", () => {
    assert.equal(
      appendTrailers(
        `git add a && git commit -q -m "fix: x" && git show --stat`,
        "Assisted-by: M",
      ),
      `git add a && git commit --trailer 'Assisted-by: M' -q -m "fix: x" && git show --stat`,
    );
  });

  test("handles -F - heredocs", () => {
    assert.equal(
      appendTrailers(
        `git commit -q -F - <<'EOF'\nfix: x\n\nbody\nEOF`,
        "Assisted-by: M",
      ),
      `git commit --trailer 'Assisted-by: M' -q -F - <<'EOF'\nfix: x\n\nbody\nEOF`,
    );
  });

  test("only rewrites the first occurrence", () => {
    assert.equal(
      appendTrailers(
        `git commit -m "docs: explain git commit"`,
        "Assisted-by: M",
      ),
      `git commit --trailer 'Assisted-by: M' -m "docs: explain git commit"`,
    );
  });

  test("adds one flag per trailer", () => {
    assert.equal(
      appendTrailers(`git commit -m x`, [
        "Assisted-by: A",
        "Co-authored-by: B",
      ]),
      `git commit --trailer 'Assisted-by: A' --trailer 'Co-authored-by: B' -m x`,
    );
  });
});

describe("shellQuote", () => {
  test("escapes embedded single quotes", () => {
    assert.equal(shellQuote(`Claude's Sonnet`), `'Claude'\\''s Sonnet'`);
  });
});
