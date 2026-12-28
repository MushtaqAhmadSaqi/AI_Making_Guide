---
name: caption-design
description: Author and style mobile-first animated captions and word highlights supporting both silent and narrated 9:16 videos.
---

# Caption Design

## Required Inputs
- Spoken transcript timestamps (for narrated videos) or beat timings (for silent drafts)
- `episodes/<id>/captions.json` (`startMs`, `endMs`, `text`, optional `highlightWords`)

## Workflow
1. Store all caption cues as structured JSON in `episodes/<id>/captions.json`.
2. Split lines into **3–6 words** max per cue so viewers read each beat in one eye fixation on a phone.
3. Highlight **1–2 key semantic words** per cue using `#C4FF41` (or `#FF775F` for tension/contrast) — never highlight every word.
4. Place captions inside `x=100–920`, `y=1180–1460` (well above the Shorts/Reels UI overlay band).
5. Use `Inter` `600–700`, `42–48px`, tight `1.22` line height, with a clean subtle scrim only when placed over busy visuals.

## Expected Output
- Valid `episodes/<id>/captions.json` consumed by `<AnimatedCaptions />`.

## Quality Checklist
- [ ] No orphan single-word wrap across lines.
- [ ] Every cue stays visible long enough to read (~`0.3s` per word minimum).
- [ ] Captions never collide with hero diagrams or ending CTA.

## Common Mistakes to Avoid
- Putting captions below `y=1520` where TikTok/Reels/Shorts descriptions cover them.
- Rapid word flashing that causes eye fatigue.
