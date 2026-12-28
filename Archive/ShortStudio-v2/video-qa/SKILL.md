---
name: video-qa
description: Audit rendered Remotion previews and final MP4 files for playability, frame readability, safe-zone compliance, timing, overlaps, and rights before delivery.
---

# Video Quality Review

## Required Inputs
- Rendered MP4 path (draft or final)
- `episodes/<id>/storyboard.md` and `episodes/<id>/brief.md`

## Workflow
1. Probe the MP4 with `ffprobe`: verify `h264`, `1080x1920` (or `540x960` draft), `30 fps`, expected duration, and audio stream status.
2. Extract representative PNG frames from **every scene** (including frame `0`, first-second hook, every scene midpoint, transition frames, and the final frame) using `ffmpeg`.
3. Inspect each extracted frame visually for clipped text, overlaps, contrast, font loading, alignment, and `SAFE_ZONE` (`x=100–920`, `y=220–1480`).
4. Fix any visual, timing, or TypeScript issue, re-render, and re-verify changed scenes.
5. Check `brief.md` for source URLs, asset licenses, and AI-content disclosure notes.

## Expected Output
- Pass/fail QA summary listing actual file paths, `ffprobe` stats, inspected frames, fixes made, remaining limits, and the exact full-res render command.

## Quality Checklist
- [ ] MP4 plays cleanly and matches target duration/FPS.
- [ ] Zero blank frames, white/black flashes, or unreadable mobile copy.
- [ ] All claims/assets verified or explicitly flagged.

## Common Mistakes to Avoid
- Reporting success based only on exit code `0` without inspecting actual rendered frames.
- Shipping a draft (`--scale=0.5`) labeled as a final 1080×1920 export.
