---
name: storyboarding
description: Convert a Short script into a frame-accurate, time-coded 9:16 storyboard with one visual idea per scene, camera intent, and transition vectors.
---

# Storyboarding

## Required Inputs
- `episodes/<id>/script.md`
- Total frame count (`seconds * 30`)

## Workflow
1. Break the episode into distinct scenes (`3–6s` each; avoid static holds > 5s without visual progression).
2. For each scene specify: **start/end frame**, **single idea**, **hero visual**, **headline/caption text**, **camera move**, **color accent (`#C4FF41` vs `#FF775F`)**, and **exit/entry vector**.
3. Ensure frames `0–30` present a concrete moving visual — never a blank title fade.
4. Map every transition to a consistent dominant direction (default: push left or Z push-in) so edits feel continuous.
5. Confirm all key elements sit inside `SAFE_ZONE` (`x=100–920`, `y=220–1480`).

## Expected Output
- `episodes/<id>/storyboard.md` table covering frame `0` to `durationInFrames`.

## Quality Checklist
- [ ] No two consecutive scenes reuse the exact same layout.
- [ ] Visual changes occur roughly every `2–4s`.
- [ ] Scene transitions have matched direction/axis.

## Common Mistakes to Avoid
- Designing wide 16:9 layouts squeezed into 9:16.
- Cramming diagrams and long paragraphs into the same 3-second beat.
