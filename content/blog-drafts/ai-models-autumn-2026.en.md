---
slug: ai-models-autumn-2026
title: The autumn 2026 model wave: what's new, and what it changes for people who build with AI
excerpt: Gemini 4, GPT-6.2, Claude Fable 5.2 and a flood of huge open-weight models all landed in a few weeks. Here's my engineer's map of what actually changed, and how I'd pick a model today.
tags: llm, ai-models, open-weight
---

Every few months the leaderboard reshuffles, but this autumn felt different: in roughly eight weeks, **every major lab shipped a new flagship**, and the open-weight world caught up faster than ever. I spend most of my time building RAG assistants and agents, so instead of a hype list, here's what I think actually matters if you build with these models.

*Snapshot as of 30 November 2026. Benchmark numbers below are the labs' own unless stated otherwise, so treat them as claims, not verdicts.*

## The big three, in one paragraph each

**Google: Gemini 4.** Google rolled out a whole family: **Gemini 4 Argon** (generally available 13 October), **Gemini 4 Carbon** (10 November, its most capable reasoning model, first released to cyber-defence partners), then **Hydrogen** (12 Nov) and **Neon** (18 Nov), two lighter models adapted from Carbon. The headline: on Artificial Analysis' *Omniscience* test, which rewards models for saying "I don't know" instead of guessing, Carbon scored the best result of any model tested. Still, the best score is 54 on a scale from −100 to +100. Hallucination is improving, not solved.

**OpenAI: GPT-6.2 Astra and GPT-6.2 Sol.** Astra is the frontier model for the hardest projects; Sol is the efficient everyday one. OpenAI cut Astra's input/output price by 20% versus GPT-6 Astra ($8 / $40 per million tokens) and says Sol stays within half a point of Astra on its coding benchmark at about a fifth of the cost. Notably, OpenAI rates both models at its *Critical* level for cybersecurity and shipped them with tighter cyber safeguards.

**Anthropic: Claude Fable 5.2 and Mythos 5.2** (9 November). They're the same underlying model: Fable is available to everyone, while Mythos is reserved for verified cybersecurity and life-sciences organisations. Anthropic reports 69.9% on FrontierSWE v2 and 89.3% on OSWorld 2.1 (computer use), with outputs up to 30% faster than the 5.1 versions. Interestingly, Anthropic still recommends **Claude Opus 5.5** (September) as the best everyday model for most work.

## Open-weight models are now *huge* (and smartly sparse)

This is the part I find most exciting. Open-weight releases are now frontier-scale **mixture-of-experts** models: massive in total size, but only a small slice of the network is active for each token, which keeps them affordable to run.

| Model | Released | Total / active parameters | Context |
|---|---|---|---|
| Kimi K3.1 Pro (Moonshot) | weights 4 Nov | 2.8T / 104B | 1M |
| Qwen3.8 open weights (Alibaba) | 12 Aug | 2.4T / 95B | n/a |
| Mistral Large 4 | weights 29 Oct | 1T / 49B | 1M |
| Muse Spark Open (Meta) | 15 Oct | 816B / 42B | 1M |
| DeepSeek V4.1-Flash | 10 Sep | 552B / 8–16B | 1M |

Two things to watch: **licences** and **size**. Many of these are "open" with conditions. Kimi K3.1 Pro and Muse Spark Open require a separate agreement for hosted services above $20M revenue, and Qwen3.8's big model requires one above $50M. And you won't run 1T parameters on a laptop. For local work, the smaller siblings matter more: **Qwen3.8-27B** (Apache 2.0) or **Muse Glimmer 30B** (Apache 2.0) are the kind of models I'd plug into Ollama for an on-premise RAG system, like the one I built for my final-year project.

## Four trends I'm taking away

1. **Agents and computer use are the new headline benchmark.** Every launch now leads with "it can operate software": OSWorld, Terminal-Bench, long multi-step tasks. Chat quality is no longer the selling point; *finishing the job* is.
2. **Cyber capabilities are getting gated.** Mythos 5.2 is limited to verified organisations, Gemini 4 Carbon went to cyber defenders first, and OpenAI added stricter safeguards. Powerful models are increasingly released in stages.
3. **Prices keep falling at the top.** Opus 5.5 and GPT-6.2 Astra each cut prices by about 20% versus their predecessors, and "fast" and "efficient" tiers keep getting closer to the flagships.
4. **Honesty is becoming measurable.** Benchmarks that punish confident wrong answers are now part of launch announcements. That's good news for anyone building RAG, where *grounded* beats *eloquent*.

## How I'd choose a model today

- **Prototype fast:** start with an efficient tier (GPT-6.2 Sol, Gemini 4 Hydrogen or Neon, Claude Sonnet 5.5). Move up only when your evaluation set says you must.
- **Long agentic tasks or hard code:** compare the flagships (GPT-6.2 Astra, Claude Fable 5.2 or Opus 5.5, Gemini 4 Carbon) *on your own tasks*. Vendor tables disagree with each other.
- **Private or on-premise data:** pick an open-weight model with a licence you've actually read, size it to your hardware, and pair it with retrieval and a faithfulness evaluation.
- **Always:** build a small evaluation set first. Fifty well-chosen questions taught me more about my RAG assistant than any leaderboard.

The pace isn't slowing down, so the most useful skill isn't knowing *which* model is best this week. It's having a quick, honest way to test the next one.

---

**Sources:** [Anthropic: Claude Fable 5.2 & Mythos 5.2](https://www.anthropic.com/claude-fable-and-mythos-5-2) · [Anthropic: Claude Opus 5.5](https://www.anthropic.com/claude-opus-5-5) · [OpenAI: Introducing GPT-6.2 Astra and Sol](https://openai.com/index/introducing-gpt-6-2-astra-sol) · [Gemini (Wikipedia)](https://en.wikipedia.org/wiki/Gemini_(language_model)) · [Tom's Hardware on Gemini 4 Carbon](https://www.tomshardware.com/tech-industry/artificial-intelligence/google-reveals-new-gemini-4-carbon-ai-model-narrowly-beating-claude-opus-5-5-frontier-ai-model-is-also-the-least-likely-to-hallucinate-benchmarks-claim) · [Qwen (Wikipedia)](https://en.wikipedia.org/wiki/Qwen) · [Thunder Compute: best open-source LLMs, Nov 2026](https://www.thundercompute.com/blog/best-open-source-llms)
