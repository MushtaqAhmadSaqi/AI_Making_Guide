---
name: visual-consistency
description: Enforce ShortStudio's color palette, typography hierarchy, spacing rhythm, icon stroke weights, and originality rules across scenes and episodes.
---

# Visual Consistency

## Required Inputs
- `brand/design-system.ts`
- `src/studio/fonts.ts`
- Scene components under review

## Workflow
1. Import all colors, font stacks, type sizes, and safe-zone constants from `brand/design-system.ts` — never hardcode stray hex colors.
2. Verify palette discipline: `#090B10` ground, `#F5F5F5` primary text, `#C4FF41` primary accent, `#FF775F` warning/contrast accent only.
3. Verify typography: **Space Grotesk** for display/headlines/counters, **Inter** for labels/body/captions, tabular numerals (`fontVariantNumeric: 'tabular-nums'`) on counters.
4. Standardize corner radii, stroke widths (`2–4px` on icons/diagrams), and visual spacing rhythm across scenes.
5. Load `Space Grotesk` and `Inter` locally from `public/fonts/` via `loadStudioFonts()` so offline renders match previews identically.

## Expected Output
- Audit notes confirming design-token alignment or fixes applied.

## Quality Checklist
- [ ] Zero off-brand colors or unapproved fonts.
- [ ] Consistent visual grammar from frame 0 to final frame.
- [ ] High contrast (`>= 4.5:1` for body/captions, `>= 3:1` for large headlines).

## Common Mistakes to Avoid
- Using `accent` (`#C4FF41`) and `warning` (`#FF775F`) equally everywhere so neither carries meaning.
- Switching font styles arbitrarily between scenes.
