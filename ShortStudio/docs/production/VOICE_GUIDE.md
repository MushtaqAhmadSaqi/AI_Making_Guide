# ShortStudio V3 — Multi-Voice Guide

## 1. Available Providers (Verified 2026-12-27)
- **Primary (`edge-tts 7.4.3`):** **44 distinct English neural voices** verified (`studio/voices-available.txt`), plus Urdu/Pakistani options (`ur-PK-AsadNeural`, `ur-PK-UzmaNeural`) and South Asian English (`en-IN-NeerjaExpressiveNeural`, `en-IN-PrabhatNeural`).
- **Offline Fallback (`macos-say-offline`):** Built-in macOS `say` (`Daniel`, `Samantha`, `Alex`) used automatically if network is unreachable or `--offline` is passed.
- **Not Available (No API Keys):** ElevenLabs, HeyGen TTS, OpenAI TTS. Never invent fake credentials or claim these were used.

> **Honest Usage-Rights Note:** `edge-tts` calls Microsoft Edge's online Read Aloud service. Commercial licensing rights are unverified; for monetized channels consider migrating to licensed Azure Speech, Google Cloud TTS, or ElevenLabs using the same provider-independent `studio/voices.json` interface.

## 2. Five Creative Roles (`studio/voices.json`)

| Role Key | Label | Voice ID | Language | Pan | Character & Use |
| --- | --- | --- | --- | --- | --- |
| `narrator` | Voice A — Primary Narrator | `en-US-ChristopherNeural` | `en-US` | `0.00` | Warm, authoritative channel continuity narrator |
| `secondary` | Voice B — Secondary Female | `en-US-AvaNeural` | `en-US` | `-0.10` | Clear, expressive female voice for counter-questions & explanations |
| `character` | Voice C — Fictional Character | `en-US-BrianNeural` | `en-US` | `+0.16` | Approachable human voice for brief story dialogue |
| `explainer` | Voice D — Scientific Explainer | `en-GB-OliverNeural` | `en-GB` | `-0.12` | Crisp British voice for second-perspective scientific clarity |
| `ai` | Voice E — Fictional AI | `en-US-EmmaNeural` | `en-US` | `0.00` | Subtle EQ only (`highpass 120Hz + 2.8kHz + gentle compression`); zero pitch shift |

## 3. Multi-Voice Decision Rules
- **Don't force 5 voices into every episode.** Pure science explainers work best with Voice A alone.
- Use 2–3 voices when a **dialogue hook**, **character reaction**, or **second perspective** sharpens clarity.
- Keep `narrator` (`en-US-ChristopherNeural`) recognizable across episodes.
- Use **J-cuts / L-cuts** cleanly via `overlapMs` in `dialogue.json`.
- **No crude pitch shifting** to fake extra characters.

## 4. Controls & Prosody Limits
`edge-tts` supports `rate`, `pitch`, and `volume` only — it has **no SSML emotion style tags**. Our `emotionProsody` map in `studio/voices.json` applies restrained adjustments (`curious`, `serious`, `urgent`, `reflective`, `confused`, `warm`).

## 5. Single-Line Regeneration & Caching
Each line is hashed via `sha1(provider|voiceId|rate|pitch|volume|text)` and saved to `public/episodes/<slug>/audio/voice/<hash>.mp3`. Re-running `node scripts/studio/voice.mjs dialogue.json --only line-2` regenerates **only** `line-2`, leaving all other clips cached untouched.
