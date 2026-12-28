---
name: style-bible
description: Maintain and enforce the ShortStudio channel visual identity across episodes (colour tokens, font pairings, safe zones, lighting mood, cover framing, and series continuity). Activate when theming a new episode, designing cover thumbnails, or auditing brand consistency.
---

# Style Bible (ShortStudio Series Identity)

## When to Activate
- Creating `theme.ts` for a new episode or building a `Cover.tsx` thumbnail.
- Reviewing whether an episode visually belongs to the same documentary series as Episodes 001 & 002.

## Canonical Tokens
- **Canvas:** `1080 × 1920` (9:16), `30 FPS`, full bleed.
- **Safe Text Area:** `X: 90–920`, `Y: 220–1480` (reserves space for Reels/Shorts UI).
- **Palette:**
  - Space Black: `#030710` | Midnight Navy: `#071426`
  - Lunar White: `#F7FAFB` | Secondary Grey: `#BAD1DC`
  - Electric Lime (series signature): `#C6FC75`
  - Atmospheric Cyan (science/data): `#9CE4FA`
  - Solar Amber (sunlight/tension): `#FFAD66`
  - Emergency Coral (impact): `#FF725E`
- **Typography (Self-Hosted OFL):**
  - Primary Headlines: **DM Sans Bold** (700/800, sentence case, white)
  - Editorial Emphasis: **Fraunces Italic** (400/500, electric lime/amber/cyan)
  - Big Numbers: **Inter ExtraBold** (800/900)
  - Supporting Captions: **DM Sans Medium/SemiBold** (`48px`, max 2 lines, unboxed)
  - Scientific Annotations: **IBM Plex Mono Medium** (`23–28px`, subtle uppercase tracking)

## Step-by-Step Workflow
1. Import or mirror canonical tokens in `src/episodes/<slug>/theme.ts`.
2. Pair every hero headline with bold white sans-serif + italicized emotional/signature accent word(s).
3. Keep Earth/space/environment imagery naturally graded; reserve accent colours strictly for emphasis, data, and captions.
4. Compose `Cover.tsx` with the same font pairing and centered safe-crop layout as `Moon-50-Closer` / `EarthStopsSpinningCover`.

## Expected Output
- Consistent `theme.ts`, loaded local `.woff2` fonts, and matching `cover.png`.

## Quality Checklist
- [ ] Signature white DM Sans Bold + lime Fraunces Italic lockup present on hero/cover.
- [ ] No opaque SaaS caption boxes, glassmorphism cards, or random neon glows.
- [ ] Colour progression reflects narrative arc (cool curiosity → data → tension → resolution).
- [ ] Fonts verified loaded locally before rendering.

## Common Mistakes to Avoid
- Silently falling back to system fonts (Arial/Helvetica/Times).
- Converting every headline to ALL CAPS (breaks editorial documentary feel).
- Using neon accent colours on entire backgrounds instead of focal highlights.
