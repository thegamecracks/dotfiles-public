/**
 * Pi prompt spec that trims documentation and trims skill listings for regular
 * coding sessions while leaving the rest of Pi's system prompt untouched.
 */

interface PromptSnapshot {
  readonly basePrompt: string;
  readonly options?: {
    readonly cwd?: string;
  };
}

function hasPiDirectory(path: string): boolean {
  return path.split(/[\\/]+/).includes(".pi");
}

/**
 * Remove every `<tag>...</tag>` block from `prompt`, along with the newlines
 * immediately after it so the neighboring sections keep their separation.
 *
 * @param prompt Prompt text to edit.
 * @param tag Tag name without angle brackets.
 * @returns The prompt without blocks for `tag`.
 */
function removeTag(prompt: string, tag: string): string {
  const pattern = new RegExp(`<${tag}>[\\s\\S]*?<\\/${tag}>(?:\\r?\\n)*`, "g");
  return prompt.replace(pattern, "");
}

const SKILLS_INSTRUCTIONS = [
  "The following skills provide specialized instructions for specific tasks.",
  "Use the skill tool to load a skill's instructions and base directory when the user names a skill, a task matches its description, or before using a CLI or tool that a skill documents.",
  "Resolve relative paths against the skill's directory (parent of SKILL.md). Use the read tool with absolute paths in tool calls.",
].join("\n");

const ORIGINAL_SKILLS_INSTRUCTIONS = [
  "The following skills provide specialized instructions for specific tasks.",
  "Use the read tool to load a skill's file when the task matches its description.",
  "Resolve relative paths against the skill's directory (parent of SKILL.md). Use absolute paths in tool calls.",
].join("\n");

/**
 * Rewrite the base prompt: drop the `<docs>` section unless the working
 * directory has a `.pi` ancestor directory, omit `<location>` tags from skills,
 * and point agents at the `skill` tool before falling back to the `read` tool
 * for relative paths.
 *
 * @param snapshot Prompt snapshot with Pi's base prompt.
 * @returns The rewritten system prompt.
 */
export default function (snapshot: PromptSnapshot): string {
  const cwd = snapshot.options?.cwd ?? process.cwd();
  let prompt = hasPiDirectory(cwd)
    ? snapshot.basePrompt
    : removeTag(snapshot.basePrompt, "docs");
  prompt = prompt.replace(
    /^[ \t]*<location>[^\n]*<\/location>[ \t]*\r?\n?/gm,
    "",
  );
  prompt = prompt.replace(ORIGINAL_SKILLS_INSTRUCTIONS, SKILLS_INSTRUCTIONS);
  return prompt;
}
