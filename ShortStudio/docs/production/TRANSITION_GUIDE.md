# ShortStudio V3 — Transition Selection Guide

A transition must **strengthen narrative continuity** — never decorate randomly. Hard cuts on spoken rhythm remain the workhorse of documentary filmmaking.

## 1. Relationship → Transition Table

| Relationship Between Scenes | Primary Transition | Default Frames | Notes |
| --- | --- | --- | --- |
| Shared circular/geometric shape | `shape-match` | 14 f | Anchor `{x, y, r}` on outgoing object center |
| Scale/geographic zoom entry | `push-through` | 16 f | Anchored zoom with mirrored `power4` ease |
| Shared motion direction & speed | `motion-match` | 10 f | ~12% partial travel, directional blur |
| Shared dominant color hue | `color-match` | 14 f | Subtle hue bridge (`<= 0.14` opacity) |
| Moving foreground object/pillar | `foreground-wipe` | 12 f | Motivated wipe behind dark silhouette |
| Keyed subject contour reveal | `subject-mask` | 14 f | Reveal incoming world inside mask |
| Foreground quote → background world | `focus-rack` | 12 f | Optical blur handoff (`0 -> 20 -> 0 px`) |
| Warm emotional payoff / turn | `light-bloom` | 16 f | Warm amber glow capped **`<= 0.35` opacity** |
| Day-to-night / crisis / eclipse | `shadow-sweep` | 16 f | Soft dark terminator wipe |
| Zoom through hero word counter | `typography-through` | 18 f | Max **once per episode** |
| Elapsed clock / freeze-time jump | `time-jump` | 12 f | Brief hold + hairline pulse + crisp cut |
| Diagram / cross-section evolution | `diagram-morph` | 14 f | Scale + opacity morph on shared grid |
| Continuous 3D orbital fly-through | `three-d-camera` | 24 f | Inside a **single** `ThreeStage` context |
| Quiet reflective mood shift | `atmospheric-dissolve` | 18 f | Gentle scale cross-dissolve |
| Audio leads picture by 6–15 f | `j-cut` | Audio offset | Implemented via `voice-timeline.json` `overlapMs` |
| Outgoing audio lingers over cut | `l-cut` | Audio offset | Implemented via `mix.mjs` stem fade |
| Narrative punchline / consonant hit | `hard-cut` | 0 f | Default workhorse |
| Ending echoes opening frame | `seamless-loop` | 12–14 f | `SeamlessLoopCrossfade` using `loopMatch` |

## 2. Iconic Match Pairs

- **Human eye → Camera lens:** `shape-match` (anchor on iris center)
- **Moon → Coffee cup:** `shape-match` (anchor on circular rim)
- **Cricket ball → Planet Earth:** `shape-match` (match sphere scale & sunlight angle)
- **Clock → Orbital diagram:** `shape-match` (match dial ring to orbit ellipse)
- **Water droplet → Ocean:** `push-through` (zoom into droplet specular highlight)
- **Neural signal → Digital data:** `color-match` (bridge cyan pulse hue)
- **Printed photograph → Childhood scene:** `push-through` (enter photo frame)

## 3. Avoid List (Strictly Banned Unless Explicitly Requested)
- Random 3D spinning wipes or tumbling frames
- Overused digital glitch effects
- Repeated bright white flashes (hurts mobile viewers & looks amateur)
- Gratuitous camera shake on scientific diagrams
- Accidental duplicate objects or overlapping double planets during dissolves
- Using a different flashy transition between every consecutive shot
