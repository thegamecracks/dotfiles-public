import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ExtensionAPI, Skill } from "@earendil-works/pi-coding-agent";
import registerSkillTool, {
  findSkill,
  formatSkill,
  formatUnknownSkillError,
  loadSkill,
  suggestSkillNames,
  visibleSkills,
} from ".";

function makeSkill(overrides: Partial<Skill> & Pick<Skill, "name">): Skill {
  return {
    description: `${overrides.name} skill`,
    filePath: `/skills/${overrides.name}/SKILL.md`,
    baseDir: `/skills/${overrides.name}`,
    sourceInfo: {
      path: `/skills/${overrides.name}/SKILL.md`,
      source: "user",
      scope: "user",
      origin: "top-level",
    },
    disableModelInvocation: false,
    ...overrides,
  };
}

const skills = [
  makeSkill({ name: "grilling" }),
  makeSkill({ name: "commit" }),
  makeSkill({ name: "hidden", disableModelInvocation: true }),
];

describe("visibleSkills", () => {
  test("excludes disable-model-invocation skills", () => {
    assert.deepEqual(
      visibleSkills(skills).map((skill) => skill.name),
      ["grilling", "commit"],
    );
  });
});

describe("findSkill", () => {
  test("matches exact names only", () => {
    assert.equal(findSkill(skills, "grilling")?.name, "grilling");
    assert.equal(findSkill(skills, "Grilling"), undefined);
    assert.equal(findSkill(skills, "grill"), undefined);
    assert.equal(findSkill(skills, "skills/grilling/SKILL.md"), undefined);
  });

  test("cannot resolve hidden skills", () => {
    assert.equal(findSkill(skills, "hidden"), undefined);
  });
});

describe("formatSkill", () => {
  test("strips frontmatter and includes the base directory", () => {
    const raw = `---\nname: grilling\ndescription: Grill the plan\n---\n\n# Grilling\n\nAsk hard questions.\n`;
    assert.equal(
      formatSkill(makeSkill({ name: "grilling" }), raw),
      '<skill name="grilling" location="/skills/grilling/SKILL.md">\nReferences are relative to /skills/grilling.\n\n# Grilling\n\nAsk hard questions.\n</skill>',
    );
  });

  test("keeps a body without frontmatter", () => {
    const skill = makeSkill({ name: "grilling" });
    assert.equal(
      formatSkill(skill, "# Grilling\n"),
      '<skill name="grilling" location="/skills/grilling/SKILL.md">\nReferences are relative to /skills/grilling.\n\n# Grilling\n</skill>',
    );
  });

  test("omits the body separator when the body is empty", () => {
    const skill = makeSkill({ name: "grilling" });
    assert.equal(
      formatSkill(skill, "---\nname: grilling\n---\n"),
      '<skill name="grilling" location="/skills/grilling/SKILL.md">\nReferences are relative to /skills/grilling.\n</skill>',
    );
  });
});

describe("suggestSkillNames", () => {
  test("suggests close and prefix matches", () => {
    assert.deepEqual(suggestSkillNames(skills, "gril"), ["grilling"]);
    assert.deepEqual(suggestSkillNames(skills, "Grilling"), ["grilling"]);
    assert.deepEqual(suggestSkillNames(skills, "comit"), ["commit"]);
  });

  test("does not suggest unrelated or hidden skills", () => {
    assert.deepEqual(suggestSkillNames(skills, "hiddn"), []);
    assert.deepEqual(suggestSkillNames(skills, "zzzzzz"), []);
  });
});

describe("formatUnknownSkillError", () => {
  test("lists available skills and suggestions", () => {
    assert.equal(
      formatUnknownSkillError(skills, "gril"),
      'Unknown skill "gril".\nAvailable skills: commit, grilling\nDid you mean: grilling?',
    );
  });

  test("handles an empty skill set", () => {
    assert.equal(
      formatUnknownSkillError([], "grilling"),
      'Unknown skill "grilling".\nNo skills are currently loaded.',
    );
  });
});

describe("loadSkill", () => {
  test("reads the resolved skill file fresh", async () => {
    const result = await loadSkill(skills, "grilling", async (path) => {
      assert.equal(path, "/skills/grilling/SKILL.md");
      return "---\nname: grilling\n---\n\nBody\n";
    });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(
        result.text,
        '<skill name="grilling" location="/skills/grilling/SKILL.md">\nReferences are relative to /skills/grilling.\n\nBody\n</skill>',
      );
    }
  });

  test("returns the unknown-skill error without reading", async () => {
    const result = await loadSkill(skills, "missing", async () => {
      throw new Error("should not read");
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.text, /^Unknown skill "missing"\./);
      assert.equal(result.skill, undefined);
    }
  });

  test("reports read failures with the skill path", async () => {
    const result = await loadSkill(skills, "grilling", async () => {
      throw new Error("ENOENT");
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(
        result.text,
        'Failed to read skill "grilling" at /skills/grilling/SKILL.md: ENOENT',
      );
      assert.equal(result.skill?.name, "grilling");
    }
  });
});

describe("skill tool registration", () => {
  test("advertises the skill and CLI usage branches", () => {
    let registered: unknown;
    const pi = {
      on() {},
      registerTool(definition: unknown) {
        registered = definition;
      },
    } as unknown as ExtensionAPI;

    registerSkillTool(pi);

    const tool = registered as {
      description: string;
      promptGuidelines?: string[];
      parameters: {
        properties?: {
          name?: { description?: string };
        };
      };
    };
    assert.match(
      tool.description,
      /Load a skill's full instructions and base directory/,
    );
    assert.ok(tool.promptGuidelines);
    assert.equal(tool.promptGuidelines.length, 2);
    assert.match(tool.promptGuidelines[0], /user names a skill/);
    assert.match(tool.promptGuidelines[1], /before running a CLI/);
    assert.match(tool.promptGuidelines[1], /mq-crawl/);
    assert.equal(
      tool.parameters.properties?.name?.description,
      "Exact skill name from the available skills list",
    );
  });
});
