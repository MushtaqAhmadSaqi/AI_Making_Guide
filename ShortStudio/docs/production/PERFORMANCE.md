# ShortStudio V3 — Hardware Performance & Credit Budgets

**Target Machine:** macOS `x86_64`, 8 cores, **8 GB RAM**

## Render Budgets
- **Previews:** `--scale=0.5 --concurrency=2 --gl=angle` (540×960; ~30–45 s for 750 frames incl. WebGL).
- **Finals (with 3D/WebGL):** `--concurrency=1 --crf=17 --color-space=bt709 --audio-bitrate=192k --gl=angle` (prevents Chromium OOM on 8 GB RAM).
- **Three.js Rule:** Maximum **1** `<ThreeStage>` mounted per frame, `dpr={1}`, textures `<= 2k` (`moon-color-1k.jpg` is 100 KB).
- **Motion Blur:** `MotionBlurWrap` is **opt-in** only on energetic sweeps.

## Credit & Token Optimization
1. **Progressive Disclosure:** Only `AGENTS.md` + `shortstudio-director` + needed specialist skills load per task.
2. **Asset Reuse:** Check `ShortStudio/public/episodes/` and `public/studio/textures/` before calling `image-generator`.
3. **SHA-1 Voice Cache:** `voice.mjs` caches every line; use `--only <lineId>` to tweak single lines without regenerating others.
4. **Procedural SFX:** `sfx-library.mjs` generates 17 local WAVs once at zero cost.
5. **Preview-First Gate:** Always validate and inspect `540×960` previews before spending time on `1080×1920` finals.
