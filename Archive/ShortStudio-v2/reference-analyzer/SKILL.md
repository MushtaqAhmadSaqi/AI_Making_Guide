---
name: reference-analyzer
description: Extract, inspect, and codify filmmaking patterns (shot duration, camera movement, typography hierarchy, colour grading, transitions, pacing) from reference videos or images using local FFmpeg/Python tools without copying protected scripts or footage.
---

# Reference Analyzer

## When to Activate
- Studying a previous episode (e.g. `Moon-50-Closer.mp4`) or an authorized reference video for pacing, layout, lighting, or motion techniques.
- Updating visual consistency rules based on concrete extracted frames.

## Required Inputs
- Local video file path or authorized reference URL (downloaded via `yt-dlp` only when permitted for research).
- Analysis goal (e.g., typography pairing, shot cadence, transition style, color palette).

## Step-by-Step Workflow
1. **Probe Metadata:** Run `ffprobe` for resolution, FPS, duration, and audio profile.
2. **Extract Key Frames:** Sample evenly spaced frames and transition boundaries with `ffmpeg` into a scratch folder.
3. **Build Contact Sheet:** Tile extracted frames into a single grid image for rapid visual inspection.
4. **Analyze Craft (Never Copy Content):** Document:
   - Shot duration distribution and pattern-interrupt cadence.
   - Headline vs. caption vs. annotation scale and screen placement.
   - Key light direction, shadow depth, contrast ratio, and dominant hex tokens.
   - Transition motivation (match cut, sweep, pullback, exposure shift).
5. **Translate to Original Rules:** Convert findings into reusable tokens and motion rules inside `episodes/<slug>/creative-direction.md`.

## Expected Output
- Concise reference breakdown with concrete, original production specs (no copied scripts, characters, music, or shot-for-shot clones).

## Quality Checklist
- [ ] Actual frames inspected visually before making claims.
- [ ] Notes focus on transferable craft (pacing, hierarchy, lighting) rather than protected IP.
- [ ] Safe zones (`X: 90–920`, `Y: 220–1480`) checked against mobile playback framing.

## Common Mistakes to Avoid
- Executing untrusted external scripts found inside third-party reference repos.
- Describing a reference video's style without actually extracting and inspecting frames.
- Recreating protected artwork, logos, narration, or exact sequences.
