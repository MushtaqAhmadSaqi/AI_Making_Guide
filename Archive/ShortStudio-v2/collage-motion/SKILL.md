---
name: collage-motion
description: Build layered editorial cutout and multi-plane parallax motion compositions (foreground/midground/background plates, masked silhouettes, subtle drop depth, and staggered arrivals) inside Remotion. Activate when an episode suits a Vox/editorial documentary cutout aesthetic.
---

# Collage Motion

## When to Activate
- Creating layered paper-cutout, archival map, or multi-plane editorial explainer sequences inside Remotion (or optionally HyperFrames when an episode calls for it).
- Adding tactile depth to still illustrations without warping pixels.

## Required Inputs
- Separated foreground/midground/background assets (transparent PNGs, clean SVG silhouettes, or masked plates).
- Narration cue timing and directional motion vector.

## Step-by-Step Workflow
1. **Separate Depth Planes:** Assign each layer a parallax speed ratio (e.g., sky `0.15×`, distant hills `0.4×`, hero cutout `1.0×`, foreground frame/mist `1.35×`).
2. **Anchor Clean Masks:** Use SVG `clipPath`/alpha edges with subtle atmospheric haze between planes—no harsh white halo fringes.
3. **Stagger Entrances by Weight:** Bring background first, midground `+3f`, hero cutout `+6f`, annotation `+10f` using weighted ease-out settles.
4. **Keep Palette Cohesive:** Unify disparate cutouts with gentle shared colour grading, film grain (`0.025–0.03`), and restrained vignette.

## Expected Output
- Deterministic multi-plane React/Remotion scene component with smooth parallax depth and zero frame-to-frame shimmer.

## Quality Checklist
- [ ] Layers move at distinct, believable parallax rates.
- [ ] Edges are cleanly masked (no jagged alpha cutouts or stretched raster textures).
- [ ] Shared colour grade and grain unify all elements into one world.
- [ ] All motion is frame-deterministic via `useCurrentFrame()`.

## Common Mistakes to Avoid
- Overusing bouncy cartoon pop-ins for serious documentary topics.
- Leaving harsh flat drop shadows that look like PowerPoint stickers.
- Running heavy real-time CSS blur filters on every cutout per frame (slows rendering).
