---
name: editorial-typography
description: Design magazine-grade documentary typography in Remotion (hierarchy, pairing, kerning, line breaks, contrast scrims, and orphan prevention) tailored for 1080×1920 mobile viewing. Activate when building EditorialTitle, AnimatedNumber, ScientificAnnotation, DynamicCaptions, or Cover layouts.
---

# Editorial Typography

## When to Activate
- Creating or revising headlines, numerical reveals, captions, scientific labels, or cover thumbnails.
- Fixing awkward wrapping, cramped spacing, orphan words, or poor contrast on mobile screens.

## Required Inputs
- Exact headline/caption copy and target font tokens (`style-bible`).
- Background frame composition (where bright clouds, horizons, or subjects sit).

## Step-by-Step Workflow
1. **Establish 4-Tier Hierarchy:**
   - Tier 1 (Hero): DM Sans Bold `88–118px` (`-0.035em` tracking, `1.02` line-height) + Fraunces Italic `96–135px`.
   - Tier 2 (Numeric Peak): Inter ExtraBold `160–240px` (`fontVariantNumeric: 'tabular-nums'`).
   - Tier 3 (Supporting Caption): DM Sans SemiBold `48–56px`, max 2 lines, unboxed.
   - Tier 4 (Annotation): IBM Plex Mono Medium `23–28px`, `+0.10–0.12em` tracking.
2. **Prevent Collisions & Orphans:** Keep captions at `Y ~1245` and annotations at `Y ~1450` (minimum `~80px` visual gap). Trim/balance lines so no single short word dangles alone.
3. **Ensure Contrast Without Ugly Boxes:** Use subtle dark linear gradient scrims (`rgba(3,7,16,0.5–0.85)`) and crisp multi-layer text shadows instead of solid rectangles.
4. **Verify Self-Hosted Fonts:** Load `.woff2` files via `@font-face` + `staticFile()` and `delayRender`/`continueRender` so fonts never pop in mid-render.

## Expected Output
- Balanced, mobile-legible typography components with zero clipping, overlap, or font substitution.

## Quality Checklist
- [ ] All text stays inside `X: 90–920`, `Y: 220–1480`.
- [ ] Zero collisions between headlines, focal subjects, captions, and annotations.
- [ ] No single-word orphan lines in 2-line captions or titles.
- [ ] `tabular-nums` enabled on animated counters to stop horizontal jitter.

## Common Mistakes to Avoid
- Repeating the exact same headline text in the bottom caption simultaneously.
- Hardcoding uppercase on editorial headlines.
- Leaving thin white text directly over bright sunlit clouds or horizon glow.
