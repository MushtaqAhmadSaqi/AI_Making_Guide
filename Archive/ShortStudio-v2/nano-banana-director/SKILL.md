---
name: nano-banana-director
description: Art-direct, prompt, validate, and fallback-plan consistent original 9:16 visual assets using Antigravity's integrated Nano Banana image generator without wasting quota or embedding text/watermarks. Activate when creating visual assets for an episode.
---

# Nano Banana Director

## When to Activate
- Planning `image-prompts.md` and generating original scene backgrounds/plates for an episode.
- Inspecting generated assets for defects or handling quota limits (`HTTP 429`) cleanly.

## Required Inputs
- Episode storyboard, colour palette (`style-bible`), and aspect ratio (`9:16` vertical, suitable for `1080×1920`).
- Existing reference images for visual continuity (e.g., `city-before.png` → `city-after.png`).

## Step-by-Step Workflow
1. **Plan a Tight Asset Budget:** Limit each episode to 6–9 purposeful plates; prefer 3D/procedural renders for animated spheres, diagrams, and charts.
2. **Write Clean, Text-Free Prompts:** Specify vertical 9:16 framing, camera height/lens feel, key light direction, atmospheric mood, and negative space for typography. Always forbid text, numbers, borders, logos, watermarks, gore, and distorted geometry.
3. **Maintain Continuity via References:** Condition paired scenes (before/after city, day/night terrain) on the accepted base image so architecture, silhouettes, and framing match.
4. **Save & Inspect Every Asset:** Copy accepted images into `public/episodes/<slug>/generated/` at `1080×1920` PNG and visually inspect for duplicate planets/moons, accidental text, bad lighting, or cropping. Record origin in `asset-manifest.json`.
5. **Handle Quota Limits Gracefully:** If Nano Banana returns `HTTP 429` / exhausted quota, do NOT retry blindly; build clean local procedural/Three.js/graded-crop fallbacks and document them honestly in `asset-manifest.json` and `quality-report.md`.

## Expected Output
- Clean `1080×1920` PNG assets in `public/episodes/<slug>/generated/`, prompt log (`image-prompts.md`), and provenance ledger (`asset-manifest.json`).

## Quality Checklist
- [ ] Zero embedded text, labels, numbers, watermarks, or logos.
- [ ] Consistent lighting direction and colour grading across paired shots.
- [ ] Assets stored permanently in `public/episodes/<slug>/generated/` (not only scratch artifacts).
- [ ] Fallback assets clearly disclosed in `asset-manifest.json`.

## Common Mistakes to Avoid
- Asking the image generator to render headlines or scientific labels.
- Using a flat circular Moon/Earth photograph as an equirectangular 3D sphere texture.
- Spamming regenerations after a quota `429` error.
