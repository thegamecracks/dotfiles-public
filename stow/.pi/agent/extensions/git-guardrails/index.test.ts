import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { shouldBlockGitCommand } from ".";

function assertBlocked(command: string, expectedPattern: string) {
  assert.equal(
    shouldBlockGitCommand(command),
    expectedPattern,
    `wrong pattern for ${JSON.stringify(command)}`,
  );
}

function assertAllowed(command: string) {
  assert.equal(
    shouldBlockGitCommand(command),
    undefined,
    `expected ${JSON.stringify(command)} to be allowed`,
  );
}

describe("shouldBlockGitCommand", () => {
  describe("blocks the original dangerous patterns", () => {
    const cases: Array<[command: string, pattern: string]> = [
      ["git push", "git push"],
      ["git push origin main", "git push"],
      ["git push --force", "git push"],
      ["git push --force-with-lease origin main", "git push"],
      ["sudo git push", "git push"],
      ["env GIT_DIR=/tmp/repo git push", "git push"],
      ["git status && git push", "git push"],
      ["git status; git push", "git push"],
      ["git status || git push", "git push"],
      ["git status | git push", "git push"],
      ["git reset --hard", "git reset --hard"],
      ["git reset --hard HEAD~1", "git reset --hard"],
      ["git -C repo reset --hard HEAD", "reset --hard"],
      ["git clean -fd", "git clean -fd"],
      ["git clean -f", "git clean -f"],
      ["git branch -D feature", "git branch -D"],
      ["git checkout .", "git checkout ."],
      ["git checkout . -- file", "git checkout ."],
      ["git restore .", "git restore ."],
      ["push --force", "push --force"],
      ["reset --hard", "reset --hard"],
    ];

    for (const [command, pattern] of cases) {
      test(command, () => assertBlocked(command, pattern));
    }
  });

  describe("allows commands without a dangerous pattern", () => {
    const commands = [
      "git commit -m 'fix: docs'",
      "git status",
      "git log --grep push",
      "git diff",
      "git branch -d feature",
      "git branch feature-D",
      "git clean -n",
      "git clean -d",
      "git checkout main",
      "git restore file",
      "git -C repo status",
      "sudo git status",
      "git status && git commit -m 'safe'",
      "grep -r git .",
    ];

    for (const command of commands) {
      test(command, () => assertAllowed(command));
    }
  });

  describe("accepts false positives from pattern mentions", () => {
    const cases: Array<[command: string, pattern: string]> = [
      ['grep -r "git push" .', "git push"],
      ['grep "git reset --hard" README.md', "git reset --hard"],
      ['rg "git branch -D"', "git branch -D"],
      ['echo "git push"', "git push"],
      ["printf '%s\\n' \"git clean -fd\"", "git clean -fd"],
      ["sed -n '/git push/p' file", "git push"],
      ["npm run git push", "git push"],
      ["git commit -m 'docs: explain git push'", "git push"],
      ["git commit -m 'git reset --hard'", "git reset --hard"],
      ["git checkout ./file", "git checkout ."],
    ];

    for (const [command, pattern] of cases) {
      test(command, () => assertBlocked(command, pattern));
    }
  });

  describe("known gaps of the original substring patterns", () => {
    const commands = [
      "git -C repo push",
      'git -C "my repo" push',
      "git -c user.name=x --no-pager push origin main",
      "git reset HEAD --hard",
      "git clean -dfx",
      "git clean -d -f",
      "git clean --force",
      "git branch -aD feature",
      "git branch --delete -D feature",
      "git checkout -- .",
      "git checkout main -- .",
      "git restore -- .",
    ];

    for (const command of commands) {
      test(command, () => assertAllowed(command));
    }
  });
});
