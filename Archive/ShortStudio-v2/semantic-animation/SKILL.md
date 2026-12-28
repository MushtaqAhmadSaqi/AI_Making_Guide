---
name: semantic-animation
description: Translate spoken narration concepts into literal, intuitive motion graphics and visual cause-and-effect so viewers understand every idea instantly—even with sound muted. Activate when designing scene choreography from a voiceover script.
---

# Semantic Animation

## When to Activate
- Turning abstract narration lines (speed, inertia, inverse-cube law, orbital frames, scale) into concrete animated visuals.
- Auditing whether a muted viewer can still follow the entire explanation.

## Required Inputs
- Exact narration lines with timestamps (`narration.ts`).
- Core physical concept and any misconceptions to avoid (`research.md`).

## Step-by-Step Workflow
1. **Map Every Sentence to One Verb:** e.g., *stops* → solid surface freezes while clouds glide; *already moving* → glowing equatorial marker tracks east; *keep moving* → reference block locks while unsecured cup keeps traveling.
2. **Separate Reference Frames Visually:** Use colour coding (cyan = baseline/science, amber = momentum/sunlight, coral = stop/impact, lime = hero takeaway).
3. **Sync Action to the Spoken Trigger:** Land state changes (`stopFrame`, counter finish, shadow sweep) on the exact syllable measured in the audio track.
4. **Ensure Mute Comprehension:** Pair the visual change with concise headlines or 1-line unboxed captions so meaning survives without audio.

## Expected Output
- Scene-by-scene motion mapping linking each spoken phrase to a deterministic visual action and exact frame trigger.

## Quality Checklist
- [ ] Each shot communicates one primary idea visually.
- [ ] Key physical reveals happen at the spoken cue, not arbitrarily early/late.
- [ ] Viewers can understand the entire Short with sound off.
- [ ] No decorative motion that contradicts the narration's physics.

## Common Mistakes to Avoid
- Animating unrelated floating particles instead of showing the actual concept.
- Putting two competing diagrams or large numbers on screen simultaneously.
- Showing misleading physics (e.g., Earth rotating to face the Sun in a non-rotating orbit model).
