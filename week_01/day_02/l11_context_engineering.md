# L11 · Context engineering: system prompts, context windows and agents.md
*AI Coder (Ed Donner) · Week 1 · Day 02 · Lecture 11 · Notes added 13 Dec 2026*

## Why context is everything
- An LLM is stateless: its output depends only on its input. That input is called the **context**.
- So getting the context right is the whole game.
- **Prompt engineering** (a hot job title a couple of years ago) has grown into **context engineering**: not only the prompt, but everything around it (tools, memory, history) so the output is most likely to meet your goal.

## What goes into the context (one single input, sent every call)
| Part | What it holds |
|---|---|
| System prompt | The overall framing: the LLM's role and job (coding agent, airline support), tone and approach. Usually comes first |
| Tool descriptions | What tools it can call. More tools = more space used. Some count these as part of the system prompt; the label doesn't matter |
| Memory | Information that persists across conversations (long or medium-term), e.g. general resources you keep coming back to |
| agents.md | Coding agents only: a special file with project details, coding standards and goals, injected into the context (treat it as "every time" for now; the real rules come later). Claude Code calls it `CLAUDE.md`, Antigravity calls it `GEMINI.md` |
| Conversation so far | Every message and reply, the model's reasoning, code it generated, tools it called and their outputs. All of it, because the model is stateless |

## Context window
- The maximum number of tokens a model can take as input. Go over it and the call fails.
- Sizes quoted in the course (check current specs, they change): GPT-5.2 about 400K tokens; Claude Sonnet 4.5 / Opus 4.5 about 200K; Gemini (in Antigravity) about 1M.
- **Less is more:** quality (accuracy, coherence) starts to drop as the context fills, well before the limit. Results are best early in a conversation, when the context is nearly empty.
- Ed's view: don't obsess over the maximum size; watch how quality changes as you add more.

## Compacting
- Tools like Claude Code don't let the window overflow. Near the limit they **compact**: summarise the whole history and replace it with the summary, freeing space.
- The risk: the summary may drop something important, so the agent seems to forget it or repeats a mistake.
- The old-school workaround (still Ed's habit): stop the agent, update agents.md with everything it must know, and restart fresh. You can also force compacting at a good moment rather than mid-task.
- As of 2026 compacting has improved a lot. Ed's advice: **start by trusting the compactor**, and step in only if it lets you down.