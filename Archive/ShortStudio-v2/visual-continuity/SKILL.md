---
name: visual-continuity
description: Enforce cross-scene consistency in architecture, silhouettes, screen direction, lighting angle, colour temperature, subject scale, and series branding. Activate when auditing paired shots, regenerating assets, or reviewing a preview contact sheet.
---

# Visual Continuity

## When to Activate
- Reviewing paired scenes (peaceful vs. windy city, daylight vs. night mountains, opening vs. ending horizon).
- Auditing an episode before rendering the final master.

## Required Inputs
- Accepted generated assets, `timeline.ts`, `theme.ts`, and extracted preview frames (`contact-sheet.jpg`).

## Step-by-Step Workflow
1. **Lock Environmental Pairs:** Condition `after`/night variants on the exact geometry, lens, and camera angle of their `before`/day counterpart (or generate both from one shared heightfield).
2. **Verify Directional Logic:** Keep motion vectors consistent (e.g., eastward = left-to-right across globe rotation, street vectors, inertia cup, wind streams, and clouds).
3. **Check Typographic Anchors:** When comparing two states (`6 months of daylight.` → `6 months of darkness.`), lock numeral coordinates (`top`, `fontSize`, alignment) identically so the eye sees only the lighting/word change.
4. **Match Loop Endpoints:** Mirror lighting, framing, and headline rhythm between the opening hook and closing frame so replays feel seamless.

## Expected Output
- Continuity check results logged in `quality-report.md` (with concrete fixes for any mismatch).

## Quality Checklist
- [ ] Paired environments share matching geometry and camera framing.
- [ ] Key light direction and atmospheric mood transition logically.
- [ ] Repeated comparison numbers/labels stay pixel-locked across scenes.
- [ ] Opening and closing frames echo each other for replayability.

## Common Mistakes to Avoid
- Flipping motion direction between adjacent scenes.
- Shifting comparison headlines vertically by 40–80px between paired beats.
- Mixing mismatched colour temperatures or cartoon icons inside photorealistic scenes.
