# L12 · Mastering agents.md: context window strategy for coding agents
*AI Coder (Ed Donner) · Week 1 · Day 02 · Lecture 12 · Notes added 13 Dec 2026*

## What agents.md is
- A **Markdown** file that preps a coding agent with information it should always have.
- Markdown = plain text with light styling: `#` = H1, `##` = H2, `###` = H3, `-` for bullets, `1.` for numbered lists. A simpler, human-readable alternative to HTML.
- LLMs love Markdown: they were trained on lots of it, generate lots of it, and read it well.
- Write it like a prompt: concise, crisp, assertive, unambiguous. It sits in the context window, so **every word costs space**.

## Where it lives and when it's read
- **Project root:** always read into the context.
- **Any subdirectory (any depth):** read only when the agent works on files there. The agent then walks up through the parent folders and loads every agents.md on the way.
- The **innermost file wins**: put a more specific rule deeper down to override a general one.
- Names by tool: `AGENTS.md` (Cursor, Codex, GitHub Copilot), `CLAUDE.md` (Claude Code), `GEMINI.md` (Antigravity).
- Some tools have extras (e.g. Cursor rules), but the trend is converging on agents.md as the de facto standard.

## What Ed puts in his
- Overall project goals and success criteria, with a **checklist** the agent must tick off.
- Links to other documents the agent can load if needed.
- Project coding standards: concise, specific, and aimed at problems he's had with agents before.

Example of the style:
```markdown
## Coding standards
- Keep it simple; simpler is better
- Comments only when necessary
- Short READMEs, no emojis
- IMPORTANT: avoid over-defensive programming; no isinstance checks;
  handle exceptions only when needed
- Always `uv run ...`, never `python3 ...`
```
- `IMPORTANT` in capitals works surprisingly well.
- Use single backticks for inline code and triple backticks for code blocks.
- **Prefer positives:** LLMs follow "do X" better than "don't do Y". Use a few negatives at most.

## Two schools of thought
| | 2025 mindset | 2026 mindset |
|---|---|---|
| Core idea | Success comes from a great agents.md | Focus on the end goal and let the agent run |
| How | Root + subdirectory files, supporting planning, success-criteria and test files; keep pruning and rewriting (an LLM can help, with tight instructions); often stop, prune, restart with fresh context | Skills, more loops, sub-agents, swarms; let it self-correct |

- **Ed's stance:** still mostly 2025 for real projects. Effort on agents.md and the context makes a big difference to output. He lets toy projects (like the Day 01 shooter game) run free, and expects more people to let go as 2026 goes on.
- It depends on the project; next lecture covers which strategy suits which situation.