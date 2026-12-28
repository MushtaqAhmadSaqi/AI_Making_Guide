> Portable edition. Status and hardware below describe the original studio. Discover local tools again. Historical episodes, optional tools, and their media are excluded. Use npm run smoke for setup verification.

# ShortStudio V3 — Video & 3D Tools Reference

Hardware: **Intel `x86_64` Mac, `8 GB RAM`, `139 GiB` free disk, Node `v26.15.0`, Python `3.15.3`, FFmpeg `9.1-tessus`, no Blender, no CUDA/ROCm, no Apple Silicon Metal.**

---

## 1. Core Installed & Verified Tools

| # | Project | Status | Version / Pin | Location | License | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `remotion-dev/skills` | `INSTALLED` | `4.0.551` (`2d814248b820`) | `.agents/skills/remotion-best-practices/` | Notice recorded | Complete folder w/ relative companion modules |
| 2 | `remotion-dev/remotion` | `VERIFIED` | `4.0.551` | `ShortStudio/node_modules/remotion` | Remotion License | All 5 `@remotion/*` packages aligned identically |
| 3 | `FFmpeg/FFmpeg` | `VERIFIED` | `9.1-tessus` | `~/.local/bin/ffmpeg` & `ffprobe` | LGPL/GPL static | Encode/decode, `ebur128`, `loudnorm`, `sidechaincompress`, SSIM |
| 4 | `mrdoob/three.js` | `VERIFIED` | `0.187.0` | `ShortStudio/node_modules/three` | MIT | Pinned `< 0.188.0` for `postprocessing` peer range |
| 5 | `pmndrs/react-three-fiber` | `VERIFIED` | `9.8.2` | `ShortStudio/node_modules/@react-three/fiber` | MIT | Compatible with React `19.2.4` |
| 6 | `pmndrs/drei` | `INSTALLED` | `10.7.9` | `ShortStudio/node_modules/@react-three/drei` | MIT | Use selectively to stay within 8 GB RAM |
| 7 | `dimforge/rapier` | `VERIFIED` | `@dimforge/rapier3d-compat@0.21.0` | `ShortStudio/node_modules/@dimforge/rapier3d-compat` | Apache-2.0 | Cached fixed-`dt` `240 Hz` rigid body (`0.7 ms` vs analytic!) |
| 8 | `pmndrs/postprocessing` | `INTEGRATED` | `6.39.6` + `@react-three/postprocessing@3.2.2` | `ShortStudio/node_modules/@react-three/postprocessing` | Zlib / MIT | Inside `<ThreeStage>` only; captions remain razor-sharp outside |
| 9 | `greensock/GSAP` | `VERIFIED` | `3.15.1` | `ShortStudio/node_modules/gsap` | Standard No-Charge | Paused timeline sought via `frame / fps`; `ctx.revert()` cleanup |
| 10 | `anthropics/skills` | `INSTALLED` | `719bc4d77075` | `.agents/skills/canvas-design/` & `algorithmic-art/` | Apache-2.0 | Selected design/art skills only; `LICENSE.txt` preserved |

## 2. Evaluated & Deferred / Skipped Guide Projects

| # | Project | Status | Reason & Fallback |
| --- | --- | --- | --- |
| 11 | `ManimCommunity/manim` | `DEFERRED` | No native LaTeX/Cairo/Pango prereqs; SVG/D3/Three cover current diagrams without multi-GB TeX install |
| 12 | `airbnb/lottie-web` | `DEFERRED` | No licensed Lottie JSON assets required today; add `@remotion/lottie@4.0.551` when needed |
| 13 | `Tonejs/Tone.js` | `DEFERRED` | Procedural FFmpeg `lavfi` library (18 WAVs incl. `cricket-impact.wav`) handles offline SFX cleanly |
| 14 | `theatre-js/theatre` | `DEFERRED` | `@theatre/r3f@0.7.2` requires R3F `^8.13.6` (peer conflict with React 19 / R3F `9.8.2`); use `VirtualCamera` + `OrbitRig` |
| 15 | `motiondivision/motion` | `DEFERRED` | Avoid multiple animation clocks alongside Remotion & paused GSAP |
| 16 | `Zulko/moviepy` | `SKIPPED` | Alternate Python renderer; Remotion + FFmpeg remain primary |
| 17 | `heygen-com/hyperframes` | `SKIPPED` | Alternate renderer; do not mix render engines (global HyperFrames skills exist separately) |
| 18 | `ahujasid/mcp-for-blender` | `DEFERRED` | Blender not installed; code-executing MCP bridge disabled for security |
| 19 | `patriciogonzalezvivo/lygia` | `SKIPPED` | `NOASSERTION` / non-MIT license ambiguity for monetized work; original GLSL shaders used instead |
| 20 | `anthropics/claude-code` | `SKIPPED` | Antigravity remains the sole active agent; no Claude subscription required |

## 3. Isolated Companion App — `Open-Generative-AI` (#21)
- **Source:** https://github.com/Anil-matcha/Open-Generative-AI (`v2.1.0`, MIT, commit `365eeb82bc68`)
- **Isolated Path:** `tools/open-generative-ai/` (gitignored; excluded from ShortStudio compiler, `node_modules`, and backups)
- **Submodules Checked Out:** `packages/Vibe-Workflow`, `packages/Open-Poe-AI`, `packages/Open-AI-Design-Agent`
- **Hardware / Inference Reality:**
  - **Wan2GP (video):** CUDA/ROCm only — **not supported** on this Mac.
  - **sd.cpp (desktop stills):** CPU-only on Intel `x86_64` Mac (no Metal); README warns Z-Image hangs 8 GB Macs.
  - **Web UI:** Uses cloud APIs (MuAPI) — **disabled**, zero credentials copied, zero model weights downloaded.
- **Verified Install & Launch (2026-12-27):** `npm ci --ignore-scripts` installed `1,045` packages cleanly; Vite loopback server launched on `http://127.0.0.1:3199`, returned **`HTTP 200`** (`846 B` HTML root), and stopped cleanly. **App launch verified; model inference disabled (no weights/keys).**
- **Start / Stop (local loopback preview only, zero cloud keys):**
  ```bash
  # Start loopback web preview only (no cloud keys, no model downloads):
  cd tools/open-generative-ai && npx vite --host 127.0.0.1 --port 3199
  # Stop: Ctrl+C (or pkill -f "vite --host 127.0.0.1 --port 3199")
  ```
- **Local File Import Into ShortStudio** *(file import — NOT automatic generation)*:
  ```bash
  node ShortStudio/scripts/studio/media-import.mjs ShortStudio/media-intake/staging/<file> \
    --episode <slug> --origin "Open Generative AI export" --license original --credit "Local"
  ```