---
name: transition-director
description: Design motivated, continuous scene-to-scene transitions (match cuts, terminator wipes, scale pullbacks, atmospheric sweeps, and 8-frame seam overlaps) with zero black flashes or repetitive presets. Activate when sequencing scenes in the episode timeline.
---

# Transition Director

## When to Activate
- Connecting scenes inside `<Episode>.tsx` and `timeline.ts`.
- Fixing jarring hard cuts, fading ghosts, white/black flashes, or repetitive transition presets.

## Required Inputs
- Consecutive scene pairs (subject, screen position, motion direction, lighting).
- Timeline slot definition (`SEAM = 8` frames overlap convention).

## Step-by-Step Workflow
1. **Pick a Motivated Mechanism per Seam:**
   - *Match cut:* Same horizon/circle/mountain silhouette carries the eye across environments.
   - *Directional sweep:* Cloud/wind/terminator wipe inherits the screen direction of the previous shot.
   - *Scale pullback / push-in:* Smooth camera shift bridging human scale and orbital space.
   - *Clean crossfade with full exit:* Always fade outgoing SVG/diagram layers to `0` *before* the incoming photo reaches full presence (prevents ghosting!).
2. **Protect Stage Ground:** Keep the root container background opaque (`#030710`) so overlapping transitions never flash white.
3. **Inspect Boundary Frames:** Check frames immediately before, during, and after key transitions on the preview render.

## Expected Output
- Clean `SEAM = 8` overlapping `Sequence` assembly in `<Episode>.tsx` with distinct, story-motivated transitions.

## Quality Checklist
- [ ] Zero accidental black or white flash frames across any seam.
- [ ] Outgoing diagrams/vectors fade cleanly to `0` (no residual ghost lines over photos).
- [ ] Motion direction carries continuously through matched cuts.
- [ ] No repetitive spin, glitch, or identical preset on every cut.

## Common Mistakes to Avoid
- Leaving an outgoing layer at `1 - photoOp * 0.9` (creates a visible 10% ghost!).
- Using flash-bang white wipes between dark space scenes.
- Inserting dead black gaps between scenes.
