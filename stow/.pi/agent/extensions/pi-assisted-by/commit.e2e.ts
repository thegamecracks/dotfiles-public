/**
 * End-to-end tests that run real `git commit` commands in a temp repo.
 *
 * Opt-in: `bun test` only discovers `.test`/`.spec` files, so this file is
 * skipped by the default suite. Run it with `bun run test:e2e`.
 */

import assert from "node:assert/strict";
import { execFileSync, execSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { appendTrailers } from "./commit.ts";

function withRepo(run: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), "assisted-by-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    execFileSync("git", ["config", "user.email", "t@t.co"], { cwd: dir });
    execFileSync("git", ["config", "user.name", "T"], { cwd: dir });
    writeFileSync(join(dir, "a.txt"), "a\n");
    run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function commitBody(dir: string): string {
  return execFileSync("git", ["log", "-1", "--format=%B"], {
    cwd: dir,
    encoding: "utf8",
  });
}

describe("end to end", () => {
  test("a chained commit gets the trailer in its own message", () => {
    withRepo((dir) => {
      const cmd = appendTrailers(
        `git add a.txt && git commit -q -m "fix: one" && git status --short`,
        "Assisted-by: Test Model",
      );
      execSync(cmd, { cwd: dir, shell: "/bin/bash" });

      const body = commitBody(dir);
      assert.match(body, /^fix: one$/m);
      assert.match(body, /^Assisted-by: Test Model$/m);
    });
  });

  test("a -F - heredoc commit gets the trailer", () => {
    withRepo((dir) => {
      const cmd = appendTrailers(
        `git add a.txt && git commit -q -F - <<'EOF'\nfix: heredoc\n\nbody\nEOF`,
        "Assisted-by: Test Model",
      );
      execSync(cmd, { cwd: dir, shell: "/bin/bash" });

      const body = commitBody(dir);
      assert.match(body, /^fix: heredoc$/m);
      assert.match(body, /^Assisted-by: Test Model$/m);
    });
  });
});
