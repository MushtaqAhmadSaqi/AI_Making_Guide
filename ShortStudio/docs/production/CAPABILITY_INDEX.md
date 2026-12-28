> Portable edition. Status and hardware below describe the original studio. Discover local tools again. Historical episodes, optional tools, and their media are excluded. Use npm run smoke for setup verification.

# ShortStudio V3 — Capability Index

Fast lookup for reusable V3 components, pure core utilities, and production scripts so future agents reuse tested code instead of rebuilding.

*Status legend: `VERIFIED` (rendered & visually inspected), `TESTED` (unit-test passing), `IMPLEMENTED` (typechecked & compiled), `DOCUMENTED-ONLY`.*

## 1. Pure Core Library (`ShortStudio/src/studio/v3/core/`)

| Module | Use Case | Path | Key Exports | Status |
| --- | --- | --- | --- | --- |
| Easing & Springs | Deterministic easing, springs, RNG, loop matching | `src/studio/v3/core/easing.ts` | `cubicBezier`, `EASE`, `progress`, `springAt`, `overshoot`, `inertiaDecay`, `mulberry32`, `valueNoise1D`, `loopMatch` | `TESTED` |
| Motion Presets | 8 central motion configs | `src/studio/v3/core/motionPresets.ts` | `MOTION_PRESETS` (`editorial`, `scientific`, `emotional`, `energetic`, `mechanical`, `organic`, `suspense`, `reflective`) | `IMPLEMENTED` |
| Motion Paths | Bezier & polyline evaluators + tangent angle | `src/studio/v3/core/motionPath.ts` | `evalQuadraticBezier`, `evalCubicBezier`, `evalPolyline` | `TESTED` |
| Layout & Safe Zone | Format constants & safe-box validator | `src/studio/v3/core/layout.ts` | `FORMAT`, `SAFE` (`90–920 × 220–1480`), `TYPE_SCALE`, `checkSafe` | `TESTED` |
| Text Fitting | Orphan-free line balancing & font fitting | `src/studio/v3/core/textFit.ts` | `balanceLines`, `fitFontSize`, `detectOverflow` | `TESTED` |
| Captions Core | Cue segmentation, 7-code validator, SRT export | `src/studio/v3/core/captions.ts` | `cuesFromWords`, `cuesFromSegments`, `validateCues`, `wrapCaptionLines`, `toSRT` | `TESTED` |
| Physics Core | Verified orbital, gravity, optics & dilation math | `src/studio/v3/core/physics.ts` | `CONSTANTS`, `freeFall`, `projectile`, `keplerPeriod`, `circularVelocity`, `angularSize`, `inverseSquare`, `inverseCube`, `gravitationalTimeDilation` + V2 re-exports | `TESTED` |
| Transition Guide | Relationship → transition selector | `src/studio/v3/core/transitionGuide.ts` | `TRANSITION_RULES`, `EXAMPLE_MATCH_PAIRS`, `selectTransition` | `TESTED` |

## 2. React V3 Component Library (`ShortStudio/src/studio/v3/`)

| Category | Components | File Path | Status |
| --- | --- | --- | --- |
| Design & Tokens | `V3_COLORS`, `V3_FONTS`, `FONT_PAIRINGS`, `DOMAIN_THEMES`, `V3_SPACING` | `src/studio/v3/design/tokens.ts` | `VERIFIED` |
| Font Loader | `useStudioFontsV3`, `ensureStudioFontsV3` (13 local OFL files) | `src/studio/v3/design/fonts.ts` | `VERIFIED` |
| Safe Frame | `SafeFrame` (`debug` overlay) | `src/studio/v3/design/SafeFrame.tsx` | `VERIFIED` |
| Backgrounds | `DynamicBackground`, `FilmGrain`, `Vignette` | `src/studio/v3/design/Backgrounds.tsx` | `VERIFIED` |
| Color Grade | `ColorGrade` (`feColorMatrix`), `GRADE_MATRICES`, `Halation` | `src/studio/v3/design/Grade.tsx` | `VERIFIED` |
| Headline | `EditorialHeadline` (`*italic*` markup + `measureText` + `balanceLines`) | `src/studio/v3/typography/EditorialHeadline.tsx` | `VERIFIED` |
| Kinetic Text | `MaskedWordReveal`, `AnimatedNumber`, `AnimatedFraction`, `TrackingLabel` (min 34px), `CinematicTitle`, `EditorialEndFrame`, `SemanticWord` | `src/studio/v3/typography/KineticText.tsx` | `VERIFIED` |
| Advanced Text | `ImageInsideText`, `DepthTypography`, `LightSweepTypography`, `PerspectiveTypography`, `GravityTypography`, `LiquidReveal`, `MorphingLayout` | `src/studio/v3/typography/AdvancedText.tsx` | `VERIFIED` |
| Motion | `useProgress`, `Reveal`, `ParallaxStack`, `MotionPath`, `ParticleField` (`freezeAtFrame`), `MotionBlurWrap` | `src/studio/v3/motion/MotionPrimitives.tsx` | `VERIFIED` |
| Camera | `VirtualCamera` (12 shot presets, `handheld` off by default) | `src/studio/v3/camera/VirtualCamera.tsx` | `VERIFIED` |
| Transitions | `Transition` (14 visual types), `SeamlessLoopCrossfade` | `src/studio/v3/transitions/Transition.tsx` | `VERIFIED` |
| Real 3D / WebGL | `ThreeStage`, `TexturedPlanet`, `MoonBody`, `Starfield3D`, `OrbitPath`, `OrbitRig` | `src/studio/v3/three/` | `VERIFIED` |
| Scientific & Editorial | `MeasurementLine` (V2), `Countdown` (V2), `ScaleComparison`, `Timeline`, `ProgressIndicator`, `CrossSection`, `DocumentaryLabel`, `FloatingAnnotation`, `SplitCompare`, `SplitScreen`, `PhotoCollage`, `MagazineComposition` | `src/studio/v3/scientific/ScientificGraphics.tsx` | `IMPLEMENTED` / `VERIFIED` |
| Captions | `CaptionTrack` (phrase timing, speaker tags for 2+ voices, `avoid` positioning) | `src/studio/v3/captions/CaptionTrack.tsx` | `VERIFIED` |
| Audio | `AudioStack` (master WAV or stem preview) | `src/studio/v3/audio/AudioStack.tsx` | `VERIFIED` |
| Templates | 8 rotating layouts (`layouts.tsx`), `EpisodeRenderer` (`episode.json`), `ThumbnailFrame` (A/B/C) | `src/studio/v3/templates/` | `VERIFIED` |
| GeoMap SVG | Geographic projection map component | *(not implemented — use `ThreeStage` globe or plates)* | `DOCUMENTED-ONLY` |

## 3. Production Scripts (`ShortStudio/scripts/studio/`)

| Script | Purpose | Status |
| --- | --- | --- |
| `voice.mjs` | Multi-voice `edge-tts` + SHA-1 cache + `--only` + `--offline` `say` fallback | `VERIFIED` |
| `sfx-library.mjs` | Generates 8 procedural SFX + 9 domain ambient beds (`48 kHz` WAV) | `VERIFIED` |
| `mix.mjs` | Per-line `-18 LUFS` + `sidechaincompress` ducking + two-pass `loudnorm` (`-14 LUFS`, `-1.5 dBTP`) | `VERIFIED` |
| `cutout.mjs` | Chroma-key `#00FF00` + green despill → alpha PNG | `IMPLEMENTED` |
| `contact-sheet.mjs` | Timestamped grid & `--seams` (`-6f/0/+6f`) sheets | `VERIFIED` |
| `qa.mjs` | Automated ffprobe, decode, black/freeze, `ebur128`, captions & sheets | `VERIFIED` |
| `thumb-check.mjs` | `180 px` & `1:1` center-crop cover readability sheets | `IMPLEMENTED` |
| `validate-project.mjs` | Validates fonts, textures, AGENTS.md refs, skills & Remotion pin alignment | `IMPLEMENTED` |
| `check-skills.mjs` | Validates all 18 root skills & routes 7 sample user prompts | `IMPLEMENTED` |


## 4. Tools Upgrade Additions (V3.1)

| Component / Script | Use Case | Path | Status |
| --- | --- | --- | --- |
| `precomputeRapierDrop`, `sampleRapierFrame` | Fixed-`dt` `240 Hz` cached Rapier 3D rigid-body physics (`0.7 ms` accuracy) | `src/studio/v3/physics/rapierDrop.ts` | `TESTED` |
| `CinematicPostFX` | Restrained `Bloom` + `Vignette` + `ACES_FILMIC` inside `<ThreeStage>` (`lowMemoryPreview` + error boundary) | `src/studio/v3/three/CinematicPostFX.tsx` | `IMPLEMENTED` |
| `useDeterministicGsap`, `GsapEditorialReveal`, `seekPausedTimeline` | Paused GSAP `3.15.1` timelines sought strictly via `frame / fps` | `src/studio/v3/motion/GsapTimeline.tsx` | `TESTED` |
| `CricketBall`, `GroundContactShadow` | Procedural pebbled red leather 3D cricket ball w/ raised stitched seam & dynamic contact shadow | `src/studio/v3/three/CricketBall.tsx` | `IMPLEMENTED` |
| `precompute-rapier.mjs` | Writes verified `rapier-cache.json` & checks `<= 1 frame` analytic accuracy | `scripts/studio/precompute-rapier.mjs` | `VERIFIED` |
| `media-import.mjs` | Local file import validator (decodability, dims, orientation, SHA-256, license flag) | `scripts/studio/media-import.mjs` | `VERIFIED` |
| `cricket-impact.wav` | Original procedural woody leather pitch impact (`48 kHz` stereo) | `public/studio/sfx/cricket-impact.wav` | `VERIFIED` |