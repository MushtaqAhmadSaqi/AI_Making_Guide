---
name: short-script-writer
description: Write high-retention 30-60 second scripts for YouTube Shorts, Instagram Reels, and Facebook Reels with strong opening hooks and readable caption beats.
---

# Short-Form Script Writing

## Required Inputs
- Verified `episodes/<id>/brief.md`
- Audio mode (`silent` or `narrated`)
- Target length (`30–60s`)

## Workflow
1. Draft **3–5 opening hooks** (<= 12 words). Pair each with its first-second visual.
2. Select the sharpest curiosity gap that does not mislead or spoil the payoff.
3. Structure beats: **Hook (0–2s) → Setup / Example → Mechanism / Twist → Counter-intuitive Detail → Clear Payoff → Ending Question**.
4. Budget ~**2 words/sec** for narration (`~60 words` for 30s, `~115 words` for 60s). For silent episodes, trim headlines to <= 7 words per beat.
5. Tag every factual line back to its source ID from `brief.md`.

## Expected Output
- `episodes/<id>/script.md` with hook options, final timed script, word count, and source tags.

## Quality Checklist
- [ ] Opens directly on the tension — zero "Hey guys" or throat-clearing.
- [ ] Every beat advances one new idea.
- [ ] Works muted (on-screen text stands on its own).
- [ ] Ends with a genuine question tied to the payoff.

## Common Mistakes to Avoid
- Writing dense paragraphs that exceed 2.5 words/sec.
- Repeating identical copy across headline, caption, and voiceover.
