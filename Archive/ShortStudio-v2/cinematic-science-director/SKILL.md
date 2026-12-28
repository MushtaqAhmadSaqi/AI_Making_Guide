---
name: cinematic-science-director
description: End-to-end production direction for ShortStudio cinematic science documentaries (9:16 vertical, 30–60s). Activate when starting a new episode, aligning script/visuals/sound/pacing, or coordinating the full pipeline from research through final 1080×1920 MP4 export.
---

# Cinematic Science Director

## When to Activate
- Starting a new ShortStudio episode from a topic or "What If" question.
- Coordinating research, narration, visual design, animation, audio, QA, and publishing into one cohesive documentary.

## Required Inputs
- Episode topic/question and target duration (default `45s`, `1350` frames @ `30 FPS`).
- Channel style bible (`style-bible`) and scientific sources.
- Available local tools (`remotion`, `ffmpeg`, `ffprobe`, `kokoro-js`/`edge-tts`, Nano Banana image generation).

## Step-by-Step Workflow
1. **Define the Arc:** Structure every episode as Curiosity → Scale/Surprise → Physical Mechanism → Escalation → Clarification/Nuance → Wonder/Looping Question.
2. **Gate Scientific Accuracy:** Verify every quantitative claim and caveat in `research.md` before locking narration or visuals.
3. **Lock Narration & Timing:** Generate narration first, measure real duration with `ffprobe`, and derive scene frame ranges from actual speech boundaries (`SEAM = 8` frames).
4. **Assign Specialized Skills:** Route shot planning (`shot-director`, `cinematic-camera`), typography (`editorial-typography`, `kinetic-typography`), graphics (`scientific-visualization`, `semantic-animation`), imagery (`nano-banana-director`), seams (`transition-director`), audio (`sound-design`), and export (`render-optimizer`, `video-quality-auditor`).
5. **Run Two-Pass QA:** Render `540×960` preview → build `contact-sheet.jpg` → fix concrete defects → re-render preview + `comparison-sheet.jpg` → export `1080×1920` final MP4.

## Expected Output
- Complete episode folder in `src/episodes/<slug>/`, `public/episodes/<slug>/`, `episodes/<slug>/`, and `out/<slug>/` (`final.mp4`, `preview.mp4`, `cover.png`, `captions.srt`, `contact-sheet.jpg`, `quality-report.md`, `publishing.md`).

## Quality Checklist
- [ ] First frame (`0.1s`) is immediately compelling with zero fade-from-black or logo intro.
- [ ] Every scene advances the argument (no filler slides).
- [ ] Scientific claims cite real sources and distinguish hypotheticals from facts.
- [ ] Final MP4 verified by `ffprobe`, `ebur128`, and `blackdetect`.
- [ ] All prior registered compositions remain intact.

## Common Mistakes to Avoid
- Locking scene timings before measuring real narration audio.
- Stopping at a plan/storyboard instead of rendering and verifying the actual MP4.
- Introducing paid external video APIs when local Remotion/Three.js/Canvas/SVG works.
