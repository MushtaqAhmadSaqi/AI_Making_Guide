# ShortStudio V2 — New Episode Prompt Template

Copy and fill this single prompt to produce a complete new episode autonomously:

```text
Produce a new ShortStudio V2 episode.

Episode Number / Slug: ep-003-<slug>
Composition ID: <PascalCaseId>
Title / Hook Question: <e.g., What If Gravity Doubled for 5 Seconds?>
Target Duration: 45 seconds (1350 frames @ 30 fps)
Format: 1080 × 1920 (9:16 vertical), MP4 H.264 + AAC

Audience & Tone:
Curious general audience. Cinematic, calm, awe-inspiring documentary tone.

Key Facts / Scientific Scope:
- <Fact or question 1>
- <Fact or question 2>
- Clarify clearly what is hypothetical vs. verified physics.

Visual Direction:
- Follow studio/brand/STYLE_BIBLE.md (Space Black #030710, Midnight Navy #071426, White #F7FAFB, Electric Lime #C6FC75, Cyan #9CE4FA).
- Use DM Sans Bold + Fraunces Italic emphasis + Inter ExtraBold animated numbers + IBM Plex Mono labels.
- Use reusable components from src/studio/v2/.
- Include a seamless ending question loop.

Audio:
- Voiceover: edge-tts (or provided WAV in public/episodes/<slug>/audio/).
- Target loudness: -14 LUFS, true peak <= -1.0 dBFS.
- Include at least one 0.35s silence beat before the biggest numerical reveal.

Deliverables:
1. Research & verified sources (episodes/<slug>/research.md)
2. Semantic JSON timeline & storyboard
3. Remotion composition registered in src/index.jsx
4. Preview render + contact sheet + 360px mobile preview
5. QA pass & defect fixes
6. Final MP4, cover PNG, SRT captions, and publishing metadata
```
