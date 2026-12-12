# L09 · How LLMs work: tokens, memory and reasoning
*AI Coder (Ed Donner) · Week 1 · Day 02 · Lecture 09 · Notes added 13 Dec 2026*

## What an LLM is
- A large language model (e.g. GPT) predicts what text comes next after an input: "autocomplete on steroids".
- Under the hood it's a huge statistical pattern-matcher, trained on massive amounts of text, that learned the patterns in it.
- It works on **tokens**, not words. A token is a chunk of a few characters: often a whole word, often part of one.
- Its output is not "the next token" but **a probability for every possible next token**. After "2 + 2 =", "4" gets a very high probability and "bananas" a tiny one.

## How it generates text: inference
- Output is produced **one token at a time**. Each new token is appended and the whole sequence is fed back in to predict the next one.
- Example: "What is the capital of France?" → "The" → "The capital" → … → "The capital of France is Paris".
- Running the model this way is called **inference**.

## LLM vs AI application
| | What it is | Example |
|---|---|---|
| LLM | The model: predicts the next token | GPT |
| AI application | Software built around LLM calls to reach a business goal, adding features like memory and web search | ChatGPT, the Cursor agent, Duolingo Max chat, Atlassian Rovo |

- Keep the two separate: **ChatGPT is a product; GPT is the model behind it.**
- The "intelligence" people see in these products comes partly from tricks in the software around the model. Ed covers four; the first two are here.

## Trick 1: the illusion of memory
- Every LLM call is **stateless**: the model has no knowledge of earlier calls.
- Call 1 "I'm Ed" → "Hi Ed". Call 2 "Who am I?" on its own → "I don't know".
- Chat products feel like they remember because **each call sends the entire conversation so far**: "I'm Ed / Hi Ed / Who am I?" → "You're Ed".
- Memory is a by-product of resending history, not something the model holds.

## Trick 2: reasoning / thinking
- Discovery: adding "think step by step" to the prompt gave better answers.
- Models are now **trained to write out their reasoning before the answer**. Generating those extra tokens improves the result.
- Example: "Two coins are tossed; one is heads. What's the chance the other is tails?" Without reasoning the model says ½. With reasoning it spots the trick and says **⅔**: given at least one head, the outcomes are HH, HT, TH, and 2 of those 3 have a tail.