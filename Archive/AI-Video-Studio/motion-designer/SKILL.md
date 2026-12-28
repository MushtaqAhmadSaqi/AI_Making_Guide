---
name: motion-designer
description: Design deterministic frame-based motion graphics, kinetic typography, diagrams, and transitions for AI-Video-Studio in Remotion using GSAP, D3, Lucide, and CSS/Canvas.
---

Read `brand/colors.md` and `brand/typography.md` before building animations.

1. **Determinism first:** Every motion must be a pure function of `useCurrentFrame()` and `fps` — never rely on `requestAnimationFrame`, CSS transitions, or unseeded `Math.random()`.
2. **GSAP integration:** Always create paused timelines (`gsap.timeline({ paused: true })`) and drive them deterministically with `tl.progress(frame / durationInFrames)` or `tl.seek(frame / fps)`.
3. **Easing & weight:** Favor weighted `spring()` configs (high damping for clean settles, moderate mass for cinematic weight) and mirrored velocity-matched eases for scene transitions. Avoid idle wobble — motion should explain or direct attention.
4. **Safe zone & legibility:** Measure text, wrap long lines, keep primary text inside `x=100–920` and `y=220–1480`, and enforce strong contrast against the background.
5. **Data & icons:** Use `d3` for maps, routes, charts, and curved paths, and `lucide-react` for crisp uniform vector icons (ISC license).
6. **Reuse modules:** Place shared UI elements in `src/components/`, easing/motion helpers in `src/animations/`, transitions in `src/transitions/`, and caption renderers in `src/captions/`.
