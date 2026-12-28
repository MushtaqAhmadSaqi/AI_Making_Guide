---
name: quality-reviewer
description: Review rendered AI-Video-Studio drafts and final exports for visual quality, safe-zone compliance, readability, pacing, audio/duration accuracy, factual verification, and asset rights.
---

1. **Render & probe:** Verify the preview renders cleanly to `out/previews/` and check metadata with `ffprobe` (resolution `1080×1920` or `540×960` at `--scale=0.5`, `30 fps`, expected duration, video/audio streams).
2. **Frame sampling:** Extract and inspect still frames from every scene (including frame `0–15`, scene midpoints, transitions, and the closing frame).
3. **Visual QA checklist:**
   - No clipped, overlapping, or unreadable text.
   - All key text and hero graphics inside `x=100–920`, `y=220–1480`.
   - High contrast and consistent brand palette/typography.
   - First second has a concrete visual hook; every scene communicates one clear idea.
   - No blank frames, black/white flashes at seams, or broken asset paths.
4. **Audio QA (when voiced):** Confirm captions align with recorded speech, music stays well below voice, and no clipping occurs.
5. **Compliance QA:** Check verified source URLs in `references/brief.md`, individual asset licenses (e.g., Mixkit music bans, NASA trademark rules), attribution entries, and platform AI-disclosure requirements.
6. **Final report:** Summarize actual output paths, duration/audio status, unresolved issues, and the exact full-resolution render command to `out/final/`.
