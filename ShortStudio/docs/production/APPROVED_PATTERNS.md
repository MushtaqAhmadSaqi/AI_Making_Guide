# ShortStudio V3 — Approved Patterns

*(Strictly separated by evidence status.)*

## 1. User-Approved
- Primary vertical format: `1080 × 1920` (9:16), `30 fps`, 45–60 s documentary Shorts/Reels.
- Channel brand palette foundation (`Obsidian`, `Midnight`, `Warm Ivory`, `Electric Lime`, `Scientific Cyan`, `Warm Amber`, `Muted Coral`) and OFL fonts (`DM Sans Black`, `Fraunces Italic`, `Inter Black`, `IBM Plex Mono`).
- Automatic production from a single topic prompt, with explicit overrides always honored.
- Never auto-publish outputs.

## 2. Verified Technical Patterns
- **State-Gated 3D Texture Loading:** Mount Three.js planet meshes only after `TextureLoader` callback fires inside `delayRender`/`continueRender`.
- **Single-`ThreeStage` RAM Budget:** `<= 1` WebGL canvas per frame, `dpr={1}`, `<= 2k` textures, `--concurrency=2` preview / `--concurrency=1` final on 8 GB Intel Mac.
- **SHA-1 Cached Voice Pipeline:** Per-line hashing enables `--only <lineId>` regen with zero redundant TTS calls.
- **Hard 34 px Mono Floor:** `TrackingLabel` and `DocumentaryLabel` clamp `fontSize >= 34` so labels survive `360 px` mobile scaling.
- **Zero White Flashes:** `light-bloom` capped strictly at `<= 0.35` warm amber opacity over opaque `Obsidian` stage ground.

## 3. Experimental Patterns
- Architectural ghost glyphs (`MagazineComposition`) behind graded inset plates.
- `SeamlessLoopCrossfade` blending final 14 frames back into opening composition for replay energy.

## 4. Unverified
- Green-screen subject keying on real generated portraits (deferred while Nano Banana hit HTTP 429 quota).
