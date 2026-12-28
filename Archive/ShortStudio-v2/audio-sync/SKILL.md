---
name: audio-sync
description: Synchronize optional local voiceover, background music, and SFX tracks inside Remotion with clean mixing and silent-draft fallback.
---

# Audio Synchronization

## Required Inputs
- Local rights-cleared audio files in `public/voiceovers/`, `public/music/`, or `public/sounds/`
- Audio license/attribution entry in `episodes/<id>/brief.md`

## Workflow
1. Load audio strictly with `staticFile()` through `<AudioTrack />` (uses Remotion `<Audio>`). When no files are supplied, omit audio cleanly to produce a silent draft.
2. Measure exact voiceover duration with `ffprobe` and set `durationInFrames = Math.ceil(durationSec * 30)` + short tail (`15–30` frames).
3. Align scene cuts and `captions.json` millisecond timestamps to actual speech onset — never force speech to fit arbitrary cuts.
4. Duck background music under narration (`volume` ~`0.12–0.18` during speech, fade in/out smoothly using `interpolate()`).
5. Check peak/loudness levels with `ffmpeg`/`ffprobe` to prevent clipping or dead silence.

## Expected Output
- Synced `<AudioTrack />` config and verified audio stream report from `ffprobe`.

## Quality Checklist
- [ ] Audio files are local, rights-cleared, and documented in `brief.md`.
- [ ] Voice stays clearly above music bed.
- [ ] No abrupt start/end pops (fade-in/out applied).

## Common Mistakes to Avoid
- Referencing remote URLs or copyrighted music tracks.
- Leaving silent gaps > 2 seconds accidentally at the end of a render.
