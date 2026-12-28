---
name: cinematic-camera
description: Direct deterministic virtual camera moves, lens feel, depth staging, parallax, and single-impulse impact recoils inside Remotion and Three.js/Canvas scenes. Activate when designing camera choreography or replacing static zoomed images.
---

# Cinematic Camera

## When to Activate
- Wrapping scenes with `CinematicCamera`, configuring Three.js virtual cameras, or adding controlled parallax/dolly depth.
- Fixing repetitive Ken Burns zooms or lifeless static frames.

## Required Inputs
- Scene duration, focal point (`origin`), and emotional beat (calm, reveal, impact, scale pullback, wonder).

## Step-by-Step Workflow
1. **Choose Camera Intent:**
   - *Slow Push-In (`1.00 → 1.06`):* Builds focus and curiosity (openings, endings).
   - *Lateral Track (`fromX → toX`):* Conveys continuity and physical direction (street, wind).
   - *Controlled Pullback (`radius: 380 → 195`):* Creates scale shift and second-hook wonder.
   - *Single Impact Recoil:* Brief damped 4–8 frame scale/offset impulse locked strictly to a physical event (e.g., Earth abruptly stops).
2. **Match Transform Origin to Subject:** Anchor zoom origin on the planet/horizon/object (`50% 62%`), never blindly on `50% 50%` if the subject sits low.
3. **Layer Motion Beyond Scale:** Combine camera drift with independent moving elements (rotating spheres, clouds, dust, waves, light bloom) so shots feel alive.
4. **Prevent Edge Gaps:** Always keep scale `>= 1.0` (or `>= 1.04` when panning) so dark frame borders never appear.

## Expected Output
- Clean, deterministic camera wrappers/keyframes with motivated direction and smooth eased motion.

## Quality Checklist
- [ ] No empty borders/letterbox edges revealed during pans or recoils.
- [ ] Consecutive scenes vary framing scale or perspective.
- [ ] Zero continuous camera shaking.
- [ ] Every transform derives deterministically from `useCurrentFrame()`.

## Common Mistakes to Avoid
- Relying on the exact same zoom-in on every scene.
- Using excessive scale jumps (`> 1.25×`) on raster images that soften sharpness.
- Putting dizzying spin or wobble transitions on planetary shots.
