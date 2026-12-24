---
description: Simplify AGENTS.md files
---

I want you to refactor my AGENTS.md file(s) to follow progressive disclosure principles.

Follow these steps:

1. **Learn (optional)**: If available, read the `writing-for-agents` skill for best practices on writing AGENTS.md files.

2. **Find contradictions**: Identify any instructions that conflict with each other. For each contradiction, ask me which version I want to keep.

3. **Identify the essentials**: Extract only what belongs in the root AGENTS.md:
   - One-sentence project description
   - Package manager (if not npm)
   - Non-standard build/typecheck commands
   - Anything truly relevant to every single task

4. **Group the rest**: Organize remaining instructions into logical categories (e.g., TypeScript conventions, testing patterns, API design, Git workflow). For each group, create a separate markdown file.

5. **Create the file structure**: Output:
   - A minimal root AGENTS.md with markdown links to the separate files
   - Each separate file with its relevant instructions
   - A suggested docs/ folder structure

6. **Flag for deletion**: Identify any instructions that are:
   - Redundant (the agent already knows this)
   - Too vague to be actionable
   - Overly obvious (like "write clean code")
