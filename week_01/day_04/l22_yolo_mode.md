# L22 · YOLO mode: choosing the right LLM for agentic coding in IDEs
*AI Coder (Ed Donner) · Week 1 · Day 04 · Lecture 22 · Notes added 13 Dec 2026*

## Recap: the four tools from Day 03
| Tool | Maker | How we used it |
|---|---|---|
| Cursor | Anysphere (the company, not "Cursor") | Its own app: a **fork of VS Code** (Microsoft's open-source editor) |
| GitHub Copilot | GitHub / Microsoft | **Extension** inside the original VS Code |
| Codex | OpenAI | Extension inside VS Code (its most common form is the CLI, covered in Week 2) |
| Antigravity | Google | Its own app: also a fork of VS Code |

## Tool ≠ model
| Model | From | Type | Context window |
|---|---|---|---|
| Composer | Anysphere (Cursor only) | Fast frontier: quick, lower-end. Likely what Cursor's Auto mode used | 200K |
| Claude Haiku 4.5 | Anthropic | Fast frontier: smallest and fastest new Claude. Possibly what Copilot's Auto mode used (or Sonnet 4.5) | 200K |
| GPT-5.2-Codex | OpenAI | Top frontier: GPT-5.2 specially trained for coding in Codex | 272K |
| Gemini 3 Pro (and 3 Flash) | Google | Top frontier (Flash is the fast one) | 1M |

- Auto mode hides which model runs, so the vendor can switch models freely.
- Ed rates Gemini 3 Pro and GPT-5.2-Codex roughly level overall: Codex a bit stronger, Gemini with a much bigger context window.
- Context sizes are as of recording.

## Two separate decisions
1. **Which tool:** much of a muchness. All are agent platforms calling an LLM in a loop with tools; the differences are small (agents.md vs `.rules` files and so on).
2. **Which model:** the big decision. This is where to spend your time and money. Most tools can use most models (Composer excepted).

## Rules of thumb for picking a model
- **Smart over fast.** Waiting for a good answer beats fast output that breaks and needs several rounds of fixes. You usually finish sooner.
- **Set a budget, then pick the smartest model it allows.** Saving money with a cheaper model usually costs more in extra iterations and time.
- **Smaller or free open-source models need more from you:** detailed, spec-like prompts and much closer oversight.
- **Match the workflow to the model:**

| Model class | Workflow |
|---|---|
| Fast frontier or small open-source | Baby steps: approve each change, eyes on every diff. **Don't YOLOTerraform + GitHub Actions, Bedrock, Langfuse**: you'll come back to "a pile of nonsense" |
| Top frontier (GPT-5.2-Codex, Gemini 3 Pro, Claude Opus 4.5, Ed's favourite) | YOLO works and gives great results |

- Ed's main worry about YOLO with weak models isn't risk (though watch for that). It's wasted time and productivity.