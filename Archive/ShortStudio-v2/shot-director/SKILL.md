---
name: shot-director
description: Remotion-native shot direction, camera choreography, lens framing, lighting, continuity, and keyframe planning for vertical 9:16 documentaries without paid video services (no Kling/Higgsfield dependency). Activate when planning or reviewing scenes, camera moves, transitions, or shot lists in ShortStudio.
---

# Shot Director (Remotion-Native)

## When to Activate
- Planning a new episode's shot list, camera choreography, or lighting progression.
- Reviewing a preview render or contact sheet for static slides, repetitive framing, or continuity breaks.
- Converting a script/storyboard into deterministic frame-synced Remotion compositions (`1080×1920`, `30 FPS`).

## Required Inputs
1. Approved narration script and measured audio duration (if available).
2. Episode storyboard / scene list and scientific claims (`research.md`).
3. Brand palette, typography, and safe zone tokens (`theme.ts`: `X: 90–920`, `Y: 220–1480`).
4. Available local assets (3D spheres/models, generated plates, SVG/Canvas visuals).

## Step-by-Step Workflow
1. **Assign Shot Function:** Give every scene a single clear visual job (hook, scale reveal, invisible motion, physical demonstration, escalation, second hook, payoff, or loopable ending).
2. **Select Perspective & Lens Feel:** Alternate shot scales deliberately — never place three identical medium-wide centered frames back to back:
   - *Ultra-wide / Orbital (24–28mm feel):* Scale, planetary curvature, orbital geometry.
   - *Human eye-level (35mm feel):* Street scenes, grounded anticipation, relatable stakes.
   - *Close-up / Macro (50–85mm feel):* Physical details (inertia cup/vector, ocean foam, lunar craters).
   - *Aerial / Top-down:* Geography, coast shape, wind bands, tidal flow.
3. **Choreograph Camera Motion (Deterministic Only):**
   - Drive every transform from `useCurrentFrame()`, `interpolate()`, `spring()`, and named easing curves.
   - Specify `fromScale`/`toScale`, `fromX`/`toX`, `fromY`/`toY`, transform origin, and optional single impact frame.
   - Never rely on generic Ken Burns zooms across an entire episode; combine camera drift with moving environmental elements (clouds, streamlines, debris, dust, waves, terminator shadows).
4. **Design Lighting & Colour Arc:**
   - Map key light direction consistently across consecutive matched shots (e.g., sunlit limb, street sunrise, terminator sweep).
   - Plan a deliberate colour progression (cool curiosity → cyan/lime data → amber tension → coral impact → golden resolution).
5. **Lock Visual Continuity & Motivated Transitions:**
   - Preserve screen direction (e.g., eastward motion stays left-to-right across Earth, street, inertia vector, and wind shots).
   - Use motivated seams (match cuts on horizon/motion, atmospheric sweeps, terminator wipes, scale pullbacks) with explicit frame overlap (`SEAM = 8` frames) and no black dips.
6. **Plan Keyframes & Safe-Zone Composition:**
   - Keep focal subjects clear of `Y: 220–560` (headline zone) and `Y: 1240–1480` (caption/annotation zone).
   - Confirm hero numbers hold steady long enough to read (`>= 1.5s` settled).
   - Write down the exact keyframe timestamps to inspect during QA (opening frame `0.1s`, mid-scene beats, before/after seams, final replay-loop frame).

## Expected Output
- A concise shot-list table in `storyboard.md` specifying per scene:
  `Frame Range | Lens / Framing | Subject & Layer Motion | Camera Move | Key Light & Palette | Transition Out | Safe-Zone Layout`.
- Exact keyframe inspection list for `contact-sheet.jpg` review.

## Quality Checklist
- [ ] First frame (`0.1s`) is already visually compelling with no fade from black.
- [ ] Shot scale alternates across consecutive beats (no repetitive slide rhythm).
- [ ] Motion direction stays physically consistent across related scenes.
- [ ] Lighting direction matches between paired shots (e.g., before/after city, day/night ridges).
- [ ] Every scene has deterministic frame-based motion (zero `Math.random()`, `Date.now()`, or real-time CSS transitions).
- [ ] Essential typography and annotations sit cleanly inside `X: 90–920`, `Y: 220–1480` with zero overlap.
- [ ] Final frame echoes the opening framing/palette for a clean replay loop.

## Common Mistakes to Avoid
- Depending on paid external video generators (Kling, Higgsfield, Runway) for routine shots that Remotion + Three.js/Canvas/SVG + local assets can build deterministically.
- Shaking the camera continuously instead of reserving one controlled impact impulse.
- Letting captions collide with scientific annotations or bright subject highlights.
- Changing eastward/westward direction mid-sequence and breaking spatial intuition.
- Skipping contact-sheet inspection before final `1080×1920` rendering.
