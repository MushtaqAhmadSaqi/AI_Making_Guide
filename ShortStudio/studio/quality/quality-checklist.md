# ShortStudio V2 — Automated & Creative Quality Checklist

Every completed episode or studio test **must** pass both technical checks and visual inspection of actual rendered frames before export. Code compilation alone is insufficient.

## Technical Checks (Automated via `npm run validate`)

- [ ] Resolution exactly `1080 × 1920` (final) or `540 × 960` (preview)
- [ ] Frame rate exactly `30 fps`
- [ ] Duration matches composition timeline within `±0.1 s`
- [ ] Audio stream present (when voiced/scored) at `48000 Hz`
- [ ] Integrated loudness within `-14.0 LUFS ± 1.5 LU`
- [ ] True peak `<= -1.0 dBFS` (no clipping)
- [ ] Zero unexpected black frames (`blackdetect`)
- [ ] Zero missing local assets or fonts
- [ ] Zero TypeScript errors (when `tsc` available)

## Visual & Creative Checks (Inspect Contact Sheet + 360px Mobile Preview)

- [ ] **First Frame (`0.1 s`):** Immediately captivating, crisp headline, zero fade-from-black
- [ ] **Mobile Legibility (`360 px` width):** All primary headings, numbers, and captions easily readable
- [ ] **Safe Margins:** Vital text stays within `x = 96–940`, `y = 220–1480`
- [ ] **Typography Pairing:** Bold white `DM Sans` + lime `#C6FC75` `Fraunces Italic` emphasis used cleanly
- [ ] **No Duplication:** Headline does not repeat identical bottom caption copy
- [ ] **No Text Overlap / Clipping:** Check all transition midpoints and numerical peaks
- [ ] **Transitions:** Seamless velocity/shape/atmospheric continuity; zero white/black seam flashes
- [ ] **Scientific Accuracy:** Every number, label, and visual metaphor matches cited sources
- [ ] **Audio-Visual Sync:** Visual events trigger cleanly on spoken keywords; silence beat lands before hero stats
- [ ] **Preservation:** Prior episodes (`Offline`, `StudioDemo`, `MoonHalfDistance`, `EarthStopsSpinning`) remain registered and intact

## Visual Review Report Template

```markdown
# QA Review — <Episode Slug>
- Date:
- File: out/<slug>/final.mp4
- FFprobe: <resolution>, <fps>, <duration>, <codec>, <size>
- Loudness: <I LUFS>, Peak: <dBFS>
- Black Frames: <none / timestamps>
- 360px Mobile Readability: PASS / NEEDS FIX
- Defects Found:
  1. ...
- Fixes Applied:
  1. ...
- Final Verdict: APPROVED / REVISE
```
