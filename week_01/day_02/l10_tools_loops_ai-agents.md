# L10 · Tools, loops and the definition of an AI agent
*AI Coder (Ed Donner) · Week 1 · Day 02 · Lecture 10 · Notes added 13 Dec 2026*

## Trick 3: tools
- The prompt tells the LLM it may reply with special text meaning "I want to take an action": search the web, use a calculator, run Python.
- If it replies that way, **our code** runs the action and calls the LLM again with the result.
- Stay grounded: the LLM never searches or runs code itself. It only generates tokens that say what it wants done. Software reads those tokens and runs the tool.
- Ed's ChatGPT demo: "To use Python for the next question, reply `Python:` plus an expression. What is the square root of pi?" ChatGPT replied with a one-line Python expression instead of the number. That is tool calling in its simplest form: a clever input, then interpreting the output.

## Trick 4: the loop
- Instead of calling the LLM once, call it repeatedly: after each output, check if the goal is met; if not, call again.
- This simple idea lets LLMs reach much bigger goals than a single input → output.

## The big four, together
| Trick | What it adds |
|---|---|
| 1. Illusion of memory | Resend the whole conversation each call |
| 2. Reasoning | Model writes its thinking before answering |
| 3. Tools | Model asks for actions; our code runs them |
| 4. Loop | Call repeatedly until the goal is met |

- These take us from the ChatGPT of 2022 to today's Cursor agent and Claude Code.

## What is an AI agent? Three definitions over time
| When | Source | Definition |
|---|---|---|
| Early | OpenAI and others | AI systems that do work for you independently (e.g. ChatGPT agent, formerly Operator, booking a restaurant in a browser while you watch); "an LLM that can act" |
| Early 2025 | Hugging Face, then Anthropic's "Building Effective Agents" | AI systems where **an LLM controls the workflow**: its output decides what happens next |
| Late 2025 (current) | Simon Willison | **An LLM that runs tools in a loop to achieve a goal** |

- The current definition ties directly to tricks 3 and 4.
- Day 01's Cursor demo fits it exactly: goal = "a first-person shooter in a web page"; loop = repeated LLM calls you could watch; tools = write files, run code.