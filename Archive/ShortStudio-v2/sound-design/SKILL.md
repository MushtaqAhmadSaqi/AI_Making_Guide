---
name: sound-design
description: Plan, generate, mix, and verify documentary narration and original procedural/royalty-free soundscapes (ambience, sub-bass impacts, sweeps, wind, ocean surf) targeting -14 LUFS integrated and <= -1 dBTP true peak. Activate when producing episode audio.
---

# Sound Design

## When to Activate
- Generating narration (`kokoro-js` `bm_george` Apache-2.0 or `edge-tts` where permitted), designing scene-specific SFX/ambience, or mastering `master-mix.wav`.
- Auditing final MP4 loudness, clipping, pacing, or speech intelligibility.

## Required Inputs
- Final narration script (`narration.txt`), measured clip durations, and scene boundary frames (`timeline.ts`).
- Authorized local TTS engine (`kokoro-js` `bm_george` preferred for series voice continuity; avoid macOS `say` EULA).

## Step-by-Step Workflow
1. **Generate Narration First:** Render one clip per beat/scene, trim dead air carefully, preserve natural cadence (~145–155 WPM), and avoid unnatural speedup.
2. **Build Original Soundscape:** Layer restrained, scene-matched procedural cues (sub-bass impact on the twist, subtle rising sweep on speed reveal, brief quiet hush for "you feel nothing", stereo wind/ocean beds, warm resolve chord).
3. **Duck & Mix Clearly:** Narration always leads; duck ambience/SFX cleanly beneath speech. Use smooth crossfades across scene changes.
4. **Master to Streaming Targets:** Export `48 kHz` stereo WAV normalized around **`-14 LUFS` integrated** with true peak **`<= -1 dBTP`**, verified after final AAC encoding using `ffmpeg -af ebur128=peak=true`.

## Expected Output
- Local `public/episodes/<slug>/audio/master-mix.wav` (`48000 Hz`, stereo, exact episode duration) + measured `ebur128` verification stats.

## Quality Checklist
- [ ] Narration is intelligible on small mobile speakers.
- [ ] Integrated loudness is within `±0.5 LU` of `-14 LUFS` and true peak `<= -1 dBTP`.
- [ ] Zero copyrighted music, celebrity voice clones, clipping, or abrupt cuts.
- [ ] Every audio cue lands tightly on its matching visual event.

## Common Mistakes to Avoid
- Adding loud background music that fights the narrator.
- Using unverified/copyrighted soundtracks or macOS built-in `say` for commercial uploads.
- Skipping post-AAC `ebur128` verification on the final MP4.
