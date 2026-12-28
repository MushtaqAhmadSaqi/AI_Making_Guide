---
name: video-quality-auditor
description: Independent final QA gate combining multi-timestamp frame inspection, before/after comparison sheets, ffprobe metadata checks, ebur128 loudness verification, blackdetect scans, SRT completeness, and regression checks across prior compositions. Activate before declaring any episode complete.
---

# Video Quality Auditor

## When to Activate
- Reviewing a `540×960` preview render (Pass 1 & Pass 2) before full-resolution export.
- Validating the final `1080×1920` MP4 before delivering to the user.

## Required Inputs
- Rendered preview/final MP4, `captions.srt`, `cover.png`, and `research.md`.
- Local `ffmpeg` and `ffprobe` binaries (`~/.local/bin/`).

## Step-by-Step Workflow
1. **Extract Representative Frames:** Sample ~16–20 timestamps covering every scene, key reveal, seam boundary, opening (`0.1s`), and loop ending (`44.7s`).
2. **Build & Visually Inspect Sheets:** Generate `contact-sheet.jpg` (`5×4`) and inspect close-ups at high resolution. Adopt a critical reviewer mindset—list concrete defects with severity (`Critical`, `High`, `Medium`, `Minor`).
3. **Fix & Compare:** After Pass 2 edits, render a fresh preview and build side-by-side `comparison-sheet.jpg` (`v1` vs `v2`) proving each defect was actually resolved.
4. **Verify Technical Output:** Run:
   - `ffprobe` (resolution, FPS, frame count, duration, `h264`, `yuv420p`, `color_range`, `color_space`, `aac`, `48000 Hz`, stereo bitrate).
   - `ffmpeg -af ebur128=peak=true` (target `-14 LUFS`, true peak `<= -1 dBTP`).
   - `ffmpeg -vf blackdetect=d=0.1:pix_th=0.04` (expect 0 black intervals).
   - `npx remotion compositions src/index.jsx` (verify all prior compositions intact).
5. **Check SRT & Docs:** Confirm every spoken cue appears sequentially in `captions.srt`, then write an honest `quality-report.md` including verified metrics and remaining limitations.

## Expected Output
- `contact-sheet.jpg`, `comparison-sheet.jpg`, spot-checked full-res frames, and complete `quality-report.md`.

## Quality Checklist
- [ ] Zero uninspected renders reported as "verified".
- [ ] Every caption, annotation, and number checked for overlap and clipping.
- [ ] `captions.srt` contains all spoken cues in order.
- [ ] Remaining limitations documented honestly (no fabricated perfect scores).

## Common Mistakes to Avoid
- Shipping after Pass 1 without visually inspecting close-up frames.
- Trusting Remotion's CLI `--pixel-format=yuv420p` blindly without checking `ffprobe` (normalize with FFmpeg when Remotion emits `yuvj420p`).
- Omitting regression checks on earlier episodes.
