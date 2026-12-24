/**
 * Recursively list a directory without hidden files, respecting .gitignore,
 * excluding common build artifacts, and truncating directories with >100 files.
 *
 * Output is truncated to DEFAULT_MAX_LINES lines or DEFAULT_MAX_BYTES bytes
 * (whichever is hit first) via the built-in truncateHead utility.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import {
  DEFAULT_MAX_BYTES,
  DEFAULT_MAX_LINES,
  type ExecOptions,
  formatSize,
  truncateHead,
} from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

const TREE_TIMEOUT_MS = 2000;
const TREE_MAX_BUFFER = 50 * 1024; // 50KB

const EXCLUDE_PATTERN =
  "node_modules|__pycache__|.venv|venv|dist|build|*.egg-info|.pytest_cache|.mypy_cache|.ruff_cache|coverage|.next";

const TreeParams = Type.Object({
  path: Type.String({
    description: "Directory to list (relative or absolute)",
  }),
});

export default function (pi: ExtensionAPI) {
  pi.registerTool({
    name: "tree",
    label: "Tree",
    description: `List directory contents recursively, without hidden files, respecting .gitignore files, excluding common artifacts (node_modules, __pycache__, .venv, dist, build, ...), and truncating directories with >100 files. Output is truncated to ${DEFAULT_MAX_LINES} lines or ${formatSize(DEFAULT_MAX_BYTES)} (whichever is hit first). For single-directory listings use ls; for file search use find or grep.`,
    promptSnippet: "Recursively list directory contents",
    promptGuidelines: [
      "Use tree when an overall project structure is needed. For precise searching, prefer other tools like `ls`, `find`, and `grep`.",
    ],
    parameters: TreeParams,

    async execute(_toolCallId, params, signal, _onUpdate, ctx) {
      const args = [
        "--dirsfirst",
        "--gitignore",
        "-I",
        EXCLUDE_PATTERN,
        "--filelimit=100",
        "--prune",
        "-F",
        params.path,
      ];

      const result = await pi.exec("tree", args, {
        timeout: TREE_TIMEOUT_MS,
        maxBuffer: TREE_MAX_BUFFER,
        signal,
        cwd: ctx.cwd,
      } as ExecOptions);

      // Compose model-facing output: stdout plus diagnostics on failure.
      let output = result.stdout;
      if (result.code !== 0) {
        const errorText = result.stderr.trim();
        const cause = result.killed
          ? "timed out or was cancelled"
          : errorText || `exited with code ${result.code}`;
        output = output.trim()
          ? `${output.trim()}\n\ntree ${cause}.`
          : `tree failed: ${cause}. Is the 'tree' command installed?`;
      } else if (!output.trim()) {
        output = "(empty directory)";
      }

      const truncation = truncateHead(output, {
        maxLines: DEFAULT_MAX_LINES,
        maxBytes: DEFAULT_MAX_BYTES,
      });

      return {
        content: [
          {
            type: "text",
            text: truncation.truncated
              ? `${truncation.content}\n\n[Truncated: showing first ${DEFAULT_MAX_LINES} lines / ${formatSize(DEFAULT_MAX_BYTES)}]`
              : truncation.content,
          },
        ],
        details: {
          path: params.path,
          exitCode: result.code,
          truncation: truncation.truncated ? truncation : undefined,
        },
      };
    },
  });
}
