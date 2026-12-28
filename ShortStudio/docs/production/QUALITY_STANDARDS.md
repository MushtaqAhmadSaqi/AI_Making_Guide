# ShortStudio V3 — Quality Standards & Editorial Rubric

## 1. Automated Technical Thresholds (`npm run v3:qa`)
| Check | Target | Fail Condition |
| --- | --- | --- |
| Resolution | `1080×1920` (final) / `540×960` (preview) | Mismatch |
| Frame Rate | `30.00 fps` | Drift `> 0.05 fps` |
| Duration | Expected `± 0.25 s` | Exceeds tolerance |
| Decode Integrity | `DECODE_OK` | Any FFmpeg decode error |
| Black Frames | `0` unexpected `>= 0.25 s` | Any unapproved black segment |
| Freeze Frames | `0` accidental `> 3.0 s` | Unintended static frame |
| Integrated Loudness | **`-14.0 LUFS`** (`-15.5` to `-12.5`) | Outside range |
| True Peak | **`<= -1.0 dBTP`** (`-1.5` target) | Above `-0.9 dBFS` |
| Captions | `0` validation issues | Overlap, missing speaker, >2 lines, >20 CPS, headline dup |

## 2. Editorial Scoring Rubric (100 Points)
List concrete defects **before** assigning scores. Cap improvement iterations at **3 focused passes**.
- Storytelling: `15`
- Opening hook: `10`
- Typography: `15`
- Visual design: `10`
- Animation: `10`
- Transitions: `10`
- Voice performance: `10`
- Sound design: `5`
- Scientific accuracy: `10`
- Technical quality: `5`
- **Total:** `100`
