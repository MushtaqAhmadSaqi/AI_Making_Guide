# ShortStudio V3 — Lessons Learned

## User-Approved Preferences
- *(Record explicit recurring creative preferences approved by the user here. Never assume approval solely from a clean render.)*

## Verified Technical Lessons
- **Skill Discovery Root:** Antigravity walks **up** from the workspace CWD (`repository root`). Placing skills inside `ShortStudio/.agents/skills/` prevented automatic discovery; all canonical V3 skills and `AGENTS.md` live at the workspace root.
- **Global Skill Shadowing:** Rename project motion skill to `motion-design-system` so it never shadows the global HyperFrames `motion-graphics` skill.
- **Three.js Texture Race on Frame 0:** Initializing `new THREE.Texture()` synchronously before `img.onload` renders solid black spheres inside `@remotion/three`. Wrapping `TextureLoader.load()` in React state + `delayRender`/`continueRender` fixes it cleanly (`V3ThreeTest` renders Earth + NASA Moon + Fresnel rim in `1.79 s`).
- **Node `URL.pathname` Spaces:** `new URL(import.meta.url).pathname` encodes spaces as `%20` (`My%20Project`). Always use `fileURLToPath(import.meta.url)`.
- **Remotion Headless Browser in Sandbox:** Remotion rendering/still commands require `BypassSandbox: true` due to Chromium localhost port binding.
- **Exact Audio Target:** Two-pass FFmpeg `loudnorm` + `sidechaincompress` ducking hit `-13.9 LUFS` / `-1.5 dBFS` true peak on the showcase mix (`48 kHz` stereo).
- **Editorial Headline Settled Previews:** For short 1-second style-guide panels, pass `startFrame={-30}` so staggered reveals settle before screenshot capture.
- **Transition State Continuity:** When transitioning into `FrozenRainScene` via `time-jump`, pass `alreadyFrozen` so rain doesn't briefly resume falling for 8 frames after the cut.

## Experimental Ideas
- `shape-match` eye-pupil zoom straight into real 3D `TexturedPlanet` works powerfully (`transition-sheet.jpg` `12.6–13.0s`).
- `ImageInsideText` with architectural plates (`MEMORIES`) adds magazine texture with zero extra AI quota.

## Unverified / Pending
- Fresh-session automatic skill activation check.
- Licensed commercial TTS replacement for `edge-tts` if channel is monetized.

## 2026-12-28 • demo-lunar
- **Verified technical** • Switch a formula to its result on one frame. Dissolving the two made them overlap at 9.37 s. Frames 278–284 of the revised proof show one at a time.
- **Verified technical** • Key fallback speech by the actual provider and voice. A second offline Daniel/Samantha run reused both clips. Changing only a caption break kept the mix untouched.
- **Verified technical** • Compare lunar surface features when an outline changes the bright rim. The encoded master matched at 2.00×. The force graphic had eight distinct sectors.
- **Verified technical** • Review both ends of every freeze. The caption-free opening held from 0 to 3.367 s as directed. Use a bounded --intentional-still window only after inspecting it.

## 2026-12-29 · distance-dial
- The first proof retained the Rec.709 matrix but lost transfer and primaries. FFmpeg setparams plus explicit libx264 colorprim, transfer and colormatrix values preserved all three in the revised preview and final MP4. Check the encoded file with FFprobe.
- At 30.7 seconds the camera pullback crossed the tower labels in proof-1. Compositing type on a separate RGBA layer and completing the label exit before the pullback kept the measurement clear in the revised sequence.
