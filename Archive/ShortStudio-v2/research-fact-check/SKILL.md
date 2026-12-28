---
name: research-fact-check
description: Research educational Short topics, verify factual claims against primary sources, and separate verified facts from hypothetical scenarios. Use before scripting any episode.
---

# Research & Fact Checking

## Required Inputs
- Topic or working question
- Target audience (default: curious students, simple English)
- Target duration (`30–60s`)

## Workflow
1. Frame **one single question** worth answering in under 60 seconds.
2. Verify every factual claim, date, or number against primary/official sources (docs, standards, universities, NASA, government agencies).
3. Clearly tag claims as `[FACT]`, `[SIMPLIFIED]`, `[HYPOTHETICAL]`, or `[UNVERIFIED]`.
4. Record source URLs, access date, and brief excerpt note in `episodes/<id>/brief.md`.
5. Identify 2–3 concrete visual analogies suitable for original diagrams.

## Expected Output
- Populated `episodes/<id>/brief.md` with verified claims list, source URLs, assumptions, and open gaps.

## Quality Checklist
- [ ] Every numeric/technical claim has a primary source URL or `[UNVERIFIED]` tag.
- [ ] Hypothetical scenarios are explicitly labeled as hypothetical.
- [ ] Zero fabricated stats, quotes, studies, or URLs.

## Common Mistakes to Avoid
- Treating blog summaries or AI guesses as primary sources.
- Mixing real-world mechanisms with "what if" assumptions without signaling the shift.
