# L28 · Karpathy on vibe coding & rules for building a commercial MVP
*AI Coder (Ed Donner) · Week 1 · Day 05 · Lecture 28 · Notes added 16 Dec 2026*

## Today's goal
- Day 5 is a project day: build a **commercial MVP**, a product you could monetise, by vibe coding.
- Day 4 laid out the rules, then broke them by YOLO-ing without watching. Today the rules are followed, to show how that leads to success.

## Karpathy's tweets, in order
| When | What he said | Why it matters |
|---|---|---|
| Feb 2025 | Coined **vibe coding**: give in to the vibes, forget the code exists; possible because LLMs got so good (mentions Cursor Composer + Sonnet) | Where the term comes from |
| Dec 2025 | Never felt this far behind as a programmer; could be 10x more powerful by stringing together agents, sub-agents, prompts, context, memory, modes, permissions, tools, plugins, skills, hooks, MCP, LSP*, slash commands, workflows, IDE integrations; needs an all-encompassing mental model | The tweet that inspired this course: all of these are covered by the end of the 3 weeks |
| End Jan 2026 | A long train of thought on how agentic coding is shaping up | Broken down in the next section |

*\*Transcript says "LSB"; almost certainly LSP (Language Server Protocol).*

## Karpathy's Jan 2026 thread
| Theme | Karpathy's point | Ed's take |
|---|---|---|
| Coding workflow | From 80% manual/autocomplete + 20% agents to **80% agents + 20% edits and touch-ups** | |
| Agent swarms | The "no need for an IDE" and agent-swarm hype is too much for now; models make mistakes, so for code you care about, **watch them like a hawk** | Fully agrees: the 2026 swarm movement may be ahead of its time; even when YOLO-ing, keep watching |
| Tenacity | Agents never get tired or demoralised; they just keep going | |
| Speed-ups | Hard to measure (2x? 10x?). Feels net faster, but the main effect is doing **more** than he'd have done: less a speed-up, more an **expansion** | |
| Leverage | Lets you take on bigger goals; the power of putting agents **in a loop** | |
| Fun | Unexpectedly more fun: agents take the drudgery and the head-banging. LLM coding **splits engineers**: those who love *coding* vs those who love *building* (he's a builder) | Whether you enjoy vibe coding may depend on which kind you are |
| Atrophy | He's losing his ability to write code by hand from lack of practice | Ed feels it too: once used to running with Claude Code, reading the code feels like friction |
| Slop apocalypse | Bracing for the year LLM slop goes everywhere | Expect a backlash (cf. the Jellyfin write-up): contributions must be concise, no emoji-filled long READMEs, clearly not slop. A big theme of 2026 |

- Ed spends most of his time in **Claude Code**; so will the course for the next two weeks.

## Recap: rules for vibe coding success
- Headline: **be the boss.**
- **Invest in AGENTS.md** (or equivalent), kept concise: the spec (what you want), the style (how it's built), and what success looks like.
- **Start simple, work incrementally**: test constantly and validate against the success criteria.
- **Don't get lazy**: challenge, demand evidence, watch it like a hawk, stay on top of what's happening.
- **Handle frustration**: hitting the same problem again and again? Step back and do it differently. LLMs messing up is part of the journey.

## Same rules, different emphasis
| | Junior engineer | Senior engineer |
|---|---|---|
| Aim | Use it as a chance to **learn** | Learn to work in the new way: **less coding, more building** |
| Stance | **Sceptical**: treat output as unproven, even though it knows more than you | Treat it as the new craft; find your groove and deliver more in the same time while agents take the mundane work |
| How | Be the **probing manager** of eager, enthusiastic juniors who jump to conclusions and trip over each other: "Give me the evidence." "Have you thought about X?" "Explain this to me." ("This might be a silly question, but…" followed by a pointed one) | Use your expertise to challenge and make sure everything is thought through; never just let it run |

## The attitude to bring
- **Healthy and balanced**: expect mixed results; ignore the hype and the 10x claims.
- "Sit back and YOLO your way to a complete product" is **not true**. Believing it leads to frustration and hitting a wall.
- There's real upside and real downside. Expect both, and build **incrementally and slowly** in a realistic way.