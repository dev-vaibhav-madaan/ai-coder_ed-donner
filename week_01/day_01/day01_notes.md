# AI Coder — Week 1 · Day 01: Why, what, and how far
*AI Coder (Ed Donner) · Week 1 · Day 01 · Lectures 03, 06, 07 · Notes added 13 Dec 2026*

## L03 — Why this course: the "missing manual"

### The trigger: Karpathy's post (late 2025)
- Andrej Karpathy (OpenAI founding member, ex-Tesla; coined "vibe coding") wrote that he had never felt so far behind as a programmer.
- His point: the profession is being refactored. The programmer writes less and less of the code, there may be a 10x boost from properly stringing together what arrived in the last year, and missing that boost is a "skill issue".
- A new abstraction layer now sits on top of normal engineering: agents, sub-agents, prompts, context, memory, modes, permissions, tools, plugins, skills, hooks, MCP, LSP, slash commands, workflows, IDE integrations.
- On top of that you need a mental model of the strengths and pitfalls of tools that are stochastic, fallible, hard to interpret and constantly changing.
- His image: a powerful alien tool handed out with no manual, in the middle of a magnitude-9 earthquake in the profession.

### What the course promises
- To be the missing manual for that list. By the end, every term in the post should make sense: what it is, how the pieces fit, where each works and where it doesn't, and what's hype vs fact.

### Who it's for
- **Aspiring engineers** (new, or not yet expert): build complete, large products with confidence, with AI agents.
- **Senior/staff engineers** new to agentic coding, or overwhelmed by the options: combine the tools to accelerate the most.
- With a mixed audience, beginners take the gist of the advanced parts and move on. Experts can watch the basics at 2x.
- Enjoyment: AI changes which parts of the work are fun. Some old ones go and new ones appear; it doesn't have to remove the joy of solving problems.

### Outcomes after 3 weeks
1. Build, debug, troubleshoot and extend software at any scale, from a small game to a large team repo, with AI agents.
2. Navigate the whole current landscape of tools.
3. Meet what job descriptions now ask for: agentic coding with MCP, skills, hooks, Ralph loops and so on, delivering quality software fast.

### Stance: enthusiastic, not hype
- The tools are very powerful but have real drawbacks, and the course flags both. Success = maximise the strengths, manage the weaknesses.

## L06 — The landscape: vibe coding, the terms, and the three surfaces

### Where "vibe coding" came from
- Coined by Karpathy in a post more than a year ago: give in to the vibes, let the LLM generate, stop reading the code, and judge the result by what it does.
- 2025 was an emotional roller coaster: surprise → denial → astonishment (on trying it) → frustration → anger (repeated mistakes) → acceptance (learning where it's strong and weak).
- **Inflection point, late 2025:** Claude Opus 4.5 (then Gemini 3, GPT-5.2). Agents got much better, the repeated-mistake frustration dropped sharply, and Dec–Jan brought a big wave of progress.

### The terms are still a muddle
| Term | Usually means |
|---|---|
| Vibe coder | Karpathy's term. Often the amateur style (let it run, throw it away if it fails); some use it for the whole field |
| Vibe engineer | Simon Willison's term for the professional side: building real software with AI agents |
| Agentic coder | Coding with agents as collaborators (one or many). **In this course, that's the meaning.** But it can also mean someone who *builds* AI agents |
| Coding agent | The platform itself (Claude Code, Cursor): an agent that writes code |

- Rule: if in doubt, ask the person what they mean.

### Three surfaces for working with coding agents
| Surface | What it is | Examples |
|---|---|---|
| IDE | Full development environment with windows, menus and panes | Cursor, Codex (OpenAI), Antigravity (Google), Windsurf |
| Plugin / extension | Bolted onto an editor, usually VS Code | GitHub Copilot |
| CLI | Working in a terminal: retro text interface, very productive | Claude Code (started the trend), Cursor CLI, Codex CLI, Gemini CLI, OpenCode, AMP |

- The CLI style began almost by accident: Claude Code was a side project that blew up, and everyone copied it.
- The lines blur. Claude Code also has a VS Code/Cursor extension, but it is primarily a CLI.

### Signal vs noise
- New tools appear every day. The real skill is telling true shifts (like Claude Code's release) from this week's buzz that will fade, and staying focused on what has lasting value.

## L07 — The 8 stages of an AI coder, and AI costs

### Steve Yegge's 8 stages (author of Gas Town)
| Stage | Where | What it looks like |
|---|---|---|
| 1 | Chat + autocomplete | ChatGPT and AI autocomplete as a side reference |
| 2 | IDE sidebar agent | Asks permission for every change; you check each step |
| 3 | IDE sidebar, YOLO mode | You accept everything: "do whatever, I trust you" |
| 4 | IDE, agent in the main window | Your attention is on the agent, not the code; diffs fly by, you glance at them |
| 5 | CLI, one agent | Claude Code or similar, YOLO; diffs scroll by unchecked; you may walk away |
| 6 | CLI, several agents | 3–5 agents working concurrently, like a small team |
| 7 | CLI, 10+ agents | You kick them off and coordinate them all yourself |
| 8 | Agents orchestrating agents | A hierarchy: manager agents over worker agents, with roles (testing, design…) |

- **Course map:** Week 1 = stages 2–4 (stage 1 is assumed). Week 2 = stage 5. Week 3 = stages 6–8.
- **Ed's view:** a higher stage isn't automatically better. For quality enterprise software, the sweet spot is **stages 5–6**. Stages 7–8 are shown for exposure; whether they're used in enterprise practice today is an open question.

### AI costs
- The whole course can be done at **zero API cost** using free models. Some paid tools will be shown for reference only.
- Ed's recommendation: Cursor's free trial for the experience, then **Claude Code at $20/month** for Weeks 2–3. Go beyond that only if you want more intensity.
- Heavy use (e.g. 20 agents building something big) can burn a lot of money quickly.
- **Golden rule:** you own your costs. Pricing varies by region, offers and trials, so decide what you're comfortable with and monitor spend on each platform.
- Why it costs money: each call is enormous compute that someone has to pay for. $20–30/month subscriptions feel new, unlike buying a $1,000 laptop, but it's the new cost of working with this technology.