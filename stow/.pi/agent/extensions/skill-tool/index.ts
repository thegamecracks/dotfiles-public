/**
 * Skill Tool Extension
 *
 * Adds a `skill` tool that loads a skill's instructions by its declared name.
 * Names resolve only against the skills Pi actually loaded for the session, so
 * settings filters, trust, packages, collisions, and reloads all apply.
 */

import { readFile } from "node:fs/promises";
import {
  type ExtensionAPI,
  type Skill,
  stripFrontmatter,
} from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

const SkillParams = Type.Object({
  name: Type.String({
    description: "Exact skill name from the available skills list",
  }),
});

const SKILL_PROMPT_GUIDELINES = [
  "Use skill to load a skill's instructions and base directory when the user names a skill or a task matches a skill description.",
  "Use skill before running a CLI or using another tool that shares a skill's name or is described by a skill, for example load mq-crawl with skill before running mq-crawl.",
];

interface SkillToolDetails {
  name: string;
  filePath?: string;
  baseDir?: string;
  error?: "unknown-skill" | "read-failed";
}

type SkillReader = (path: string) => Promise<string>;

const readUtf8: SkillReader = (path) => readFile(path, "utf8");

export function visibleSkills(skills: readonly Skill[]): Skill[] {
  return skills.filter((skill) => !skill.disableModelInvocation);
}

export function findSkill(
  skills: readonly Skill[],
  name: string,
): Skill | undefined {
  return visibleSkills(skills).find((skill) => skill.name === name);
}

/** Strip YAML frontmatter and wrap the skill body in Pi's skill block. */
export function formatSkill(skill: Skill, rawContent: string): string {
  const body = stripFrontmatter(rawContent).trim();
  const header = [
    `<skill name="${skill.name}" location="${skill.filePath}">`,
    `References are relative to ${skill.baseDir}.`,
  ].join("\n");
  return body ? `${header}\n\n${body}\n</skill>` : `${header}\n</skill>`;
}

function editDistance(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  const current = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    current[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const substitution = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + substitution,
      );
    }
    for (let j = 0; j <= b.length; j++) {
      previous[j] = current[j];
    }
  }

  return previous[b.length];
}

export function suggestSkillNames(
  skills: readonly Skill[],
  name: string,
): string[] {
  const query = name.toLowerCase();

  return visibleSkills(skills)
    .map((skill) => {
      const candidate = skill.name.toLowerCase();
      const includes = candidate.includes(query) || query.includes(candidate);
      const distance = editDistance(query, candidate);
      return { name: skill.name, includes, distance };
    })
    .filter(({ name: candidate, includes, distance }) => {
      const threshold = Math.max(
        2,
        Math.floor(Math.max(query.length, candidate.length) / 3),
      );
      return includes || distance <= threshold;
    })
    .sort(
      (a, b) =>
        Number(b.includes) - Number(a.includes) ||
        a.distance - b.distance ||
        a.name.localeCompare(b.name),
    )
    .slice(0, 3)
    .map(({ name }) => name);
}

export function formatUnknownSkillError(
  skills: readonly Skill[],
  name: string,
): string {
  const available = visibleSkills(skills)
    .map((skill) => skill.name)
    .sort((a, b) => a.localeCompare(b));
  const suggestions = suggestSkillNames(skills, name);

  const lines = [`Unknown skill "${name}".`];
  if (available.length === 0) {
    lines.push("No skills are currently loaded.");
  } else {
    lines.push(`Available skills: ${available.join(", ")}`);
  }
  if (suggestions.length > 0) {
    lines.push(`Did you mean: ${suggestions.join(", ")}?`);
  }
  return lines.join("\n");
}

export type SkillLoadResult =
  | { ok: true; skill: Skill; text: string }
  | { ok: false; text: string; skill?: Skill };

export async function loadSkill(
  skills: readonly Skill[],
  name: string,
  read: SkillReader = readUtf8,
): Promise<SkillLoadResult> {
  const skill = findSkill(skills, name);
  if (!skill) {
    return { ok: false, text: formatUnknownSkillError(skills, name) };
  }

  try {
    const rawContent = await read(skill.filePath);
    return { ok: true, skill, text: formatSkill(skill, rawContent) };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      skill,
      text: `Failed to read skill "${skill.name}" at ${skill.filePath}: ${reason}`,
    };
  }
}

export default function (pi: ExtensionAPI) {
  let skills: readonly Skill[] = [];

  pi.on("before_agent_start", (event) => {
    skills = [...event.systemPromptOptions.skills];
  });

  pi.registerTool({
    name: "skill",
    label: "Skill",
    description:
      "Load a skill's full instructions and base directory by exact skill name. Use when the user names a skill, a task matches its description, or before using a tool that a skill documents.",
    promptSnippet: "Load a skill's instructions and base directory by name",
    promptGuidelines: SKILL_PROMPT_GUIDELINES,
    parameters: SkillParams,
    exposure: "direct",
    annotations: { readOnlyHint: true },

    async execute(_toolCallId, params) {
      const result = await loadSkill(skills, params.name);
      if (!result.ok) {
        const details: SkillToolDetails = {
          name: params.name,
          filePath: result.skill?.filePath,
          error: result.skill ? "read-failed" : "unknown-skill",
        };
        return {
          content: [{ type: "text", text: result.text }],
          details,
          isError: true,
        };
      }

      const details: SkillToolDetails = {
        name: result.skill.name,
        filePath: result.skill.filePath,
        baseDir: result.skill.baseDir,
      };
      return {
        content: [{ type: "text", text: result.text }],
        details,
      };
    },
  });
}
