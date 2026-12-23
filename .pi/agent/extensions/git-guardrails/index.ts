/**
 * Git Guardrails Extension
 *
 * Blocks dangerous Git commands in bash tool calls before they run.
 * Mirrors the PreToolUse git-guardrails hook from Matt Pocock's AI Hero skill:
 * https://www.aihero.dev/this-hook-stops-claude-code-running-dangerous-git-commands
 *
 * These are simple substring matches, just like the original grep-based hook.
 * They intentionally favor false positives over false negatives. Edit the list
 * below if your workflow legitimately needs one of these commands.
 */

import {
  type ExtensionAPI,
  isToolCallEventType,
} from "@earendil-works/pi-coding-agent";

const DANGEROUS_PATTERNS = [
  "git push",
  "git reset --hard",
  "git clean -fd",
  "git clean -f",
  "git branch -D",
  "git checkout .",
  "git restore .",
  "push --force",
  "reset --hard",
] as const;

export function shouldBlockGitCommand(command: string): string | undefined {
  return DANGEROUS_PATTERNS.find((pattern) => command.includes(pattern));
}

export default function (pi: ExtensionAPI) {
  pi.on("tool_call", (event) => {
    if (!isToolCallEventType("bash", event)) {
      return undefined;
    }

    const pattern = shouldBlockGitCommand(event.input.command);

    if (pattern) {
      return {
        block: true,
        reason: `Blocked dangerous Git command (${pattern}). The user has prevented this; do not retry or work around it.`,
      };
    }

    return undefined;
  });
}
