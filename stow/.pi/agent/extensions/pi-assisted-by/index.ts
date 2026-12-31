/**
 * Assisted-by Extension
 *
 * Automatically appends a git trailer to commit messages when the agent
 * runs `git commit`. Adds:
 *   - The model used (e.g., Claude Sonnet 4)
 *
 * Example commit message:
 *   fix: resolve null pointer
 *
 *   Assisted-by: Claude Sonnet 4 (high) and pi.dev
 *
 * Also adds a system prompt rule telling the agent that its commits receive
 * the trailer automatically, so it does not mimic the trailer by hand.
 *
 * Vendored from npm:pi-assisted-by and adapted to inject `--trailer` into the
 * `git commit` segment instead of appending `-m` flags to the whole shell line.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { isToolCallEventType } from "@earendil-works/pi-coding-agent";
import { isGitCommit, appendTrailers } from "./commit.ts";

const RULE =
  "If you make a Git commit, an Assisted-by: git trailer will be added for you.";

export default function (pi: ExtensionAPI) {
  let piVersion = "unknown";

  pi.on("before_agent_start", (event) => {
    const guidelines = event.systemPromptOptions.promptGuidelines;
    if (!guidelines.includes(RULE)) {
      guidelines.push(RULE);
    }
  });

  pi.on("session_start", async () => {
    try {
      const result = await pi.exec("pi", ["--version"], { timeout: 2000 });
      piVersion = result.stdout.trim();
    } catch {
      // pi not on PATH; keep "unknown"
    }
  });

  pi.on("tool_call", async (event, ctx) => {
    if (!isToolCallEventType("bash", event)) return;

    const cmd = event.input.command;
    if (!isGitCommit(cmd)) return;

    const model = ctx.model;
    const modelName = model
      ? model.name || `${model.provider}/${model.id}`
      : "unknown";
    const modelNameWithThinking = `${modelName} (${ctx.thinkingLevel})`;

    // Try git config first (invisible to the LLM)
    let templates: string[] = [];
    try {
      const result = await pi.exec("git", [
        "config",
        "--get-all",
        "pi.assisted-by",
      ]);
      if (result.stdout.trim()) {
        templates = result.stdout.trim().split(/\r?\n/).filter(Boolean);
      }
    } catch {
      // ignore if git config is missing or fails
    }

    if (templates.length === 0) {
      templates = ["Assisted-by: $modelname and pi.dev"];
    }

    const trailers = templates.map((t) =>
      t
        .replace(/\$model_?name/gi, () => modelNameWithThinking)
        .replace(/\$piversion/gi, () => piVersion),
    );

    event.input.command = appendTrailers(cmd, trailers);
  });
}
