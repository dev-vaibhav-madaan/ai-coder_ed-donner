# L13 · The evolution of AI coding workflows: from YOLO to Ralph loops
*AI Coder (Ed Donner) · Week 1 · Day 02 · Lecture 13 · Notes added 13 Dec 2026*

## What a workflow is
- How you organise your work around a coding agent. It's what Karpathy's post was really about, and the best workflow has shifted along with the 2025 → 2026 mindset (L12).
- Ed's six workflows, in order of rising trust (a rough parallel to Yegge's 8 stages from Day 01):

## 2025 mindset: you stay in control
| # | Workflow | How it works |
|---|---|---|
| 1 | Micromanagement | Very specific agents.md, approve every change, stop often, rewrite agents.md, restart. Ed's main mode for most of 2025 |
| 2 | Plan → execute → review → test | Use the agent's **plan mode** to agree a plan (to-do lists, docs), then switch to execution, phase by phase. After each phase: code review (stop it over-building), tests, your own checks, mark done, next phase |
| 3 | Spec-driven development (SDD) | Write a precise spec (there are even spec languages), let it build, **trust but verify**: detailed review and testing only at the end |

## 2026 mindset: you let it run
| # | Workflow | How it works |
|---|---|---|
| 4 | YOLO | No permissions needed; the agent never stops to ask. Around since 2025, but only now used beyond hobby projects. Runs about an hour: leave it over dinner |
| 5 | Ralph loops | Geoffrey Huntley's idea, named after Ralph Wiggum (The Simpsons: naive, optimistic). Wrap the agent's own loop in a **bigger loop**: run the agent → test "is this as good as it can be?" → turn the gaps into feedback added to the goal → run again, up to e.g. 10 times. Runs for hours: leave it overnight. Ed's second, better shooter game was one prompt in a Ralph loop, "one-shot" with no human feedback |
| 6 | Multi-agent | Many agents with roles (builders, testers, reviewers, managers) in a hierarchy: swarms, orchestration (Yegge's stage 8). The current frontier |

- "Ralph loops" here means the whole category of long-running, self-correcting tasks measured in hours, not one specific tool.

## Which workflow when?
| Task | Suits |
|---|---|
| Mission-critical, enterprise or commercial SaaS, large codebase, or highly innovative code (e.g. MCP servers, where LLMs lack training data and write non-idiomatic code) | Workflows 1 to 3 |
| MVP, prototype or pilot, new project from an empty folder, some risk appetite, lots of boilerplate (HTML, React app, CRUD backend) | Workflows 4 to 6 |

- Ed works mostly in the first category, and uses the second for pilots and simple sites (the shooter game: YOLO, then a Ralph loop).
- The course leans towards mission-critical, real enterprise patterns, with a good nod to 2026 techniques.

## The one rule above all
- Your job is to **deliver code that is proven to work**. "The LLM wrote it" is no excuse.
- Use LLMs, but check their work, validate it, and pick the workflow that fits the task. You are accountable for what you ship.