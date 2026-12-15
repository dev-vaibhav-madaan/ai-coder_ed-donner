# L23 · Five principles for successful vibe coding: be the boss
*AI Coder (Ed Donner) · Week 1 · Day 04 · Lecture 23 · Notes added 14 Dec 2026*

## The five principles
| # | Principle | What it means |
|---|---|---|
| 1 | **Invest in agents.md** | Concise, covering three things: the **spec** (what to build), the **style** (how to build it) and the **success criteria** (how to judge it's done) |
| 2 | **Start simple** | The *whole first* agents.md describes a basic MVP, not just an easy first section. Build it, test every step, confirm it works, then add complexity. Trying to "boil the ocean" sends the agent off the rails |
| 3 | **Work incrementally** | Test and validate against the success criteria at every step. Each milestone is proven, and you can always roll back |
| 4 | **Don't get lazy** | Early wins (a game, a Kanban) tempt you to trust and push ahead. Then you find a wrong assumption made several steps back. When it says "found the root cause, fixed it", **demand evidence**: show the root cause, show the test results |
| 5 | **Expect the fiascos** | It will repeat mistakes, even ones banned in agents.md. That's you hitting the model's limits. Detect it, manage it, work around it, calmly. It's part of the process |

- These principles cut against YOLO. Ed isn't a fan: even if you YOLO, check everything afterwards. **Trust but verify.** Even with the strongest models, be the boss.

## Advice by experience level
**Junior or new to programming**
- Use the agent as a **learning opportunity**: question it until you understand what it did, or you'll never build the skills of a senior engineer.
- Mental model: a **super-eager assistant** that researches and acts fast, but is sometimes misguided, overconfident, guesses, or applies band-aids instead of real fixes. Bring healthy scepticism, and double-check even when it sounds confident.

**Senior**
- The tooling suits you best: you can tell when it's making things up.
- Keep enjoying the work. It's a trade: less joy from writing each line, more from building whole systems quickly, including the parts you were weak at (front end, Terraform, DevOps).

## A balanced view of productivity
| Situation | Effect | Ed's example |
|---|---|---|
| Small greenfield MVP | Up to 10x | A Kanban view in a Next.js app: minutes instead of days or a week |
| Larger or legacy projects, complex backend changes | Incremental gain | |
| Very new tech not in training data | **Can subtract value** | A streamable-HTTP MCP server: Claude kept getting it wrong; writing it himself would have been faster |

- Overall it's always a net positive with top agents, but how much depends on the task, your skills and the project size. You learn the likely boost once you're a little way into a project.
- Danger: early success → cutting your estimates to a tenth → hitting a stumbling block → everything slips.