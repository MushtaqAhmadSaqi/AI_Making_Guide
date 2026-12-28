# ShortStudio V3 — Permanent Style Bible

This document is the permanent visual, typographic, kinetic, lighting, and audio identity for all ShortStudio vertical documentaries (`1080 × 1920`, `9:16`, `30 fps`, MP4 H.264 + AAC). Explicit instructions in an episode prompt always override defaults here.

---

## 1. Brand Essence
Cinematic · Intelligent · Editorial · Original · Scientifically credible · Emotionally resonant · Restrained.  
**Core Rule:** Every frame should look like a curated documentary magazine cover or cinema still — never a PowerPoint slide, dashboard HUD, or sticker collage on a black void.

---

## 2. Core Brand Palette

| Token | Hex | Role |
| --- | --- | --- |
| **Obsidian** | `#050709` | Deep filmic ground & shadow anchor |
| **Midnight** | `#08111E` | Secondary atmospheric navy depth |
| **Warm Ivory** | `#F7F4ED` | Primary headline & editorial body ink (warmer, richer than sterile `#FFFFFF`) |
| **Electric Lime** | `#C6FC75` | Signature channel accent — expressive italic words & hero numerals |
| **Scientific Cyan** | `#9CE4FA` | Orbits, measurement lines, physics vectors, calm annotations |
| **Warm Amber** | `#FFB36B` | Sunlit rims, golden-hour warmth, turning-point energy |
| **Muted Coral** | `#FF735F` | Caution, tension, extreme forces, contrast callouts |

**Discipline:** Use Obsidian/Midnight/Warm Ivory as the canvas + **at most one dominant accent per scene**.

---

## 3. Permanent Typography System (`ShortStudio/public/fonts/`, OFL)

### Core Channel Pairing
| Role | Font | Weight / Style | Size @ `1080×1920` |
| --- | --- | --- | --- |
| **Primary Display** | `DM Sans` | Black (`900`) / ExtraBold (`800`) | `90–140 px` (line-height `0.98–1.05`, tracking `-0.03em`) |
| **Expressive Display** | `Fraunces` | Italic (`400` / `500`) | `95–150 px` (paired in `#C6FC75` or scene accent) |
| **Numerical Hero** | `Inter` | Black (`900`, `tabular-nums`) | `160–300 px` (tracking `-0.04em`) |
| **Secondary Headlines** | `DM Sans` | Bold (`700`) | `72–100 px` |
| **Subtitles / Captions** | `DM Sans` | Medium (`500`–`600`) | `52–68 px` |
| **Scientific / Technical** | `IBM Plex Mono` | Medium (`500`) | **`34–44 px` HARD MINIMUM `34 px`** |

### Three Optional Episode Pairings (Special Episodes)
1. **Archival / History:** `Instrument Serif` Italic + `DM Sans` Bold (`Warm Ivory` + `Warm Amber`)
2. **AI / Futuristic:** `Space Grotesk` Bold + `JetBrains Mono` Medium (`Midnight` + `Scientific Cyan`)
3. **Emotional / Memoir:** `Newsreader` Italic + `Inter` ExtraBold (`Obsidian` + `Warm Ivory` + subtle `Warm Amber`)

### Typography Rules
- **Sentence case** for headlines. Reserve `UPPERCASE` strictly for short `IBM Plex Mono` eyebrows (max 3–4 words).
- **Balanced breaks, zero orphans:** Always use `balanceLines` + `fitFontSize`. Never leave a single orphan word on the last line when ≥3 words exist.
- **Max 2 lines** per primary headline (3 max only for deliberate stacked poster frames).
- **No duplicate messaging:** Never render the exact same sentence simultaneously in the headline and bottom caption.
- **No opaque caption boxes:** Use soft bottom/top gradient scrims over footage (`>= 4.5:1` local contrast).

---

## 4. Layout Grammar — 8 Rotating Layouts

**Rule:** Never repeat the same layout in two consecutive scenes.

1. **`FullBleedTitle`** — Edge-to-edge photographic/3D plate, subtle directional scrim, large headline anchored upper-third or lower-third opposite the main subject.
2. **`TextBehindSubject`** — Full-bleed background plate → giant display headline or cropped keyword → keyed foreground cutout PNG overlapping the letters.
3. **`HeroNumber`** — Oversized `Inter Black` numeral (`160–300 px`) dominating the optical center, crisp unit, minimal `IBM Plex Mono` (`>=34 px`) context label, subtle ambient motion field.
4. **`SplitStack`** — Upper/lower editorial split (e.g., 55/45) comparing two states, scales, or timelines with a crisp divider rule and matched color anchors.
5. **`DiagramFocus`** — Clean full-height atmospheric canvas with a generous, large-scale scientific cross-section, orbital path, or 3D cutaway filling ≥60% of the safe zone.
6. **`MagazineCover`** — Asymmetric poster frame using an architectural cropped background glyph, focal monochrome/graded plate inset, and balanced editorial headline.
7. **`QuoteMoment`** — Restrained stillness beat: quiet graded backdrop, generous negative space, single expressive `Fraunces Italic` line or single climax word.
8. **`EndFrame`** — Atmospheric resolution echoing the opening plate/palette for seamless replay looping, reflective closing question, subtle source credit (`34 px` mono).

---

## 5. Safe Area, Spacing & Alignment (`1080 × 1920`)
- **Spacing Unit:** `8 px` base grid (`16, 24, 32, 48, 64, 96 px`).
- **Safe Zone:** `X = 90` to `920` (`width = 830 px`), `Y = 220` to `1480` (`height = 1260 px`). Clears top status chrome, bottom Reels/Shorts handles, and right action rail.
- **Caption Band:** Default `y ≈ 1200–1440`. Automatically shifts to `upper` (`y ≈ 260–460`) when a focal subject occupies the lower band.
- **Optical Alignment:** Left-align multi-line editorial copy at `x = 96` unless symmetric centerpiece (`HeroNumber`, `QuoteMoment`, circular iris) explicitly justifies centering.
- **Mobile Verification:** Every key label and caption must remain comfortably legible at **`360 px` wide**.

---

## 6. Nine Domain Visual Directions

| Domain | Accent | Secondary | Grade Preset | Motion Preset | Sound Profile | Pairing |
| --- | --- | --- | --- | --- | --- | --- |
| **Astronomy** | `#9CE4FA` | `#C6FC75` | `moonlight` | `scientific` | `space` | Core (DM Sans + Fraunces) |
| **Biology** | `#C6FC75` | `#9CE4FA` | `neutral` | `organic` | `nature` | Core |
| **Artificial Intelligence** | `#9CE4FA` | `#FFB36B` | `lab-cool` | `mechanical` | `futuristic` | Space Grotesk + JetBrains Mono |
| **Psychology** | `#FFB36B` | `#F7F4ED` | `memory-warm` | `reflective` | `emotional` | Newsreader + Inter |
| **Physics** | `#C6FC75` | `#FF735F` | `suspense-teal` | `scientific` | `physics` | Core |
| **Climate** | `#9CE4FA` | `#FF735F` | `golden-hour` | `editorial` | `nature` | Core |
| **History** | `#FFB36B` | `#F7F4ED` | `memory-warm` | `editorial` | `mystery` | Instrument Serif + DM Sans |
| **Future Civilization** | `#C6FC75` | `#9CE4FA` | `lab-cool` | `energetic` | `futuristic` | Space Grotesk + JetBrains Mono |
| **Emotional Documentary** | `#FFB36B` | `#F7F4ED` | `memory-warm` | `emotional` | `emotional` | Newsreader + Inter |

---

## 7. Motion, Camera, Transitions & Lighting Rules
- **Motion:** Frame-deterministic, cubic-bezier or closed-form damped springs. Match physical meaning (`FALL` accelerates at `g`, `DISTANCE` widens tracking, `DISAPPEAR` masks away). Never use idle wobble or gratuitous bouncing.
- **Camera:** Slow dolly, controlled orbit, macro, low-angle, or **deliberate stillness**. Stillness before a climax creates more impact than constant drift. Handheld micro-noise is **off** by default.
- **Lighting:** One consistent directional key light per scene (consistent shadow side across paired shots). Apply `Grade` filters **to visual plates only**, never to crisp typography.
- **Transitions:** Always motivate by relationship (shape match, motion match, anchored push-through, light bloom max `0.35` opacity, hard cut on narration). Never spam random spins, glitches, or white flashes.
- **Visual Purity:** Never paste flat cartoon/SVG stickers onto photorealistic photography. Use real 3D (`ThreeStage`), matched cutouts, or pure editorial typography.

---

## 8. Sound & Thumbnail Standards
- **Audio Master:** `-14 LUFS ± 1 LU` integrated, true peak `<= -1.0 dBTP`, `48 kHz` stereo, voice bus sidechain-ducking music/ambience. Use intentional silence beats before big reveals.
- **Thumbnails (`1080×1920` PNG):** One dominant subject, strong foreground/background separation, 2–5 word readable headline added programmatically (never baked into AI images), verified at `180 px`, `360 px`, and center-square crop.
