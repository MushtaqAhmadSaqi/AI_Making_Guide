---
name: render-optimizer
description: Optimize Remotion, Canvas/Three.js, asset sizing, and FFmpeg encoding pipelines specifically for memory-constrained MacBooks (e.g. 8 GB RAM Intel/Apple Silicon) without sacrificing final 1080×1920 quality. Activate when rendering previews/finals or diagnosing slow/OOM renders.
---

# Render Optimizer (MacBook-Tuned)

## When to Activate
- Setting up render commands, preprocessing oversized images/textures, or tuning concurrency for an 8 GB RAM MacBook.
- Fixing Remotion memory spikes, slow per-frame renders, or `yuvj420p` / missing `+faststart` export quirks.

## Required Inputs
- Machine constraints (`8 GB RAM`, CPU cores, free disk space).
- Episode target specs (`1080×1920`, `30 FPS`, `H.264`, `yuv420p`, `bt709`, `CRF 16–18`, `AAC 48 kHz 192 kbps`, `+faststart`).

## Step-by-Step Workflow
1. **Cache & Right-Size Assets:** Keep background plates at `1080×1920` and equirectangular planetary textures at `1024×512` (sampled into an internal `512×256` typed-array cache once via `delayRender`). Never re-decode textures per frame.
2. **Draft Fast First:** Always render `--scale=0.5` (`540×960`) preview passes before committing to full `1080×1920`.
3. **Tune Concurrency Safely:** Use `--concurrency=2` on 8 GB RAM MacBooks (drop to `--concurrency=1` if Chromium hits memory pressure).
4. **Post-Normalize with FFmpeg (Strict Delivery Spec):** Remotion can emit full-range `yuvj420p`. Re-encode/normalize final MP4 cleanly:
   ```bash
   ffmpeg -y -i final-raw.mp4 \
     -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
     -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
     -c:a aac -b:a 192k -ar 48000 -ac 2 \
     -movflags +faststart -t 45.0 final.mp4
   ```
5. **Clean Scratch Files:** Delete intermediate `final-raw.mp4` once normalized `final.mp4` passes `ffprobe`.

## Expected Output
- Reliable, reproducible preview & final render scripts inside `package.json` with fast turnaround and clean output metadata.

## Quality Checklist
- [ ] Previews run at `--scale=0.5` and `--concurrency=2` before full export.
- [ ] Textures and fonts cached locally (no remote network fetches during final render).
- [ ] Final MP4 normalized to TV-range `yuv420p`, `bt709`, `CRF 17`, `48 kHz` AAC, `+faststart`.
- [ ] No oversized raw temp files left behind.

## Common Mistakes to Avoid
- Passing `--concurrency=8` on an 8 GB RAM laptop (triggers OOM crashes).
- Computing expensive pixel ray-casts at `1080×1080` per frame when `440×440` with bilinear filtering + high-quality canvas upscale looks crisp and renders 6× faster.
- Fetching uncached Google Fonts or remote images over the internet during render time.
