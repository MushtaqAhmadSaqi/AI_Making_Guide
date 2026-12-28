# ShortStudio V3 — Common Failures & Fixes

| Failure | Category | Root Cause | Verified Fix |
| --- | --- | --- | --- |
| Skills never auto-discovered | Verified Technical | Placed inside `ShortStudio/.agents/skills/` below workspace root | Move canonical skills to workspace-root `.agents/skills/` |
| Black Earth/Moon spheres on frame 0 | Verified Technical | `THREE.Texture()` created before image decoded | Load via `useStaticTexture` state + `delayRender`/`continueRender` |
| `EPERM` mkdir `Vedio%20Making` | Verified Technical | `new URL(import.meta.url).pathname` URL-encoded space | Use `fileURLToPath(import.meta.url)` |
| Double astronaut in `TextBehindSubject` | Verified Technical | Foreground cutout already contained matching Mars scene backdrop | Pair cutout with clean contrasting backdrop (ocean/sky) |
| Clipped left `DocumentaryLabel` | Verified Technical | `right:` CSS anchor pushed long string left past `x = 0` | Clamp `left` within `[90, 920 - estimatedWidth]` |
| Leading comma on wrapped line (`, darkness.`) | Verified Technical | Punctuation outside `*word*` parsed as separate token | Keep punctuation inside `*time,*` markup |
| `freezedetect` trigger on held number | Verified Technical | Completely static pixels after `AnimatedNumber` finished | Add subtle `VirtualCamera preset="slowDolly"` |
| Nano Banana HTTP 429 | Operational | Model image quota temporarily exhausted | Fall back to existing verified local plates & document honestly |
| YouTube `yt-dlp` HTTP 403 | Operational | Stream blocked without JS runtime/auth | Record `info.json` metadata only; never fabricate unviewed frames |
