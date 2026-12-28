---
name: motion-graphics
description: Implement deterministic, physical, frame-synchronized animations in Remotion using TypeScript, SVG, D3, and paused GSAP timelines.
---

# Motion Graphics

## Required Inputs
- `episodes/<id>/storyboard.md`
- Reusable components in `src/studio/components/`

## Workflow
1. Drive **all** motion from `useCurrentFrame()` and `useVideoConfig()` (`fps`). Never use CSS transitions, CSS `@keyframes`, `requestAnimationFrame`, or unseeded `Math.random()`.
2. Reuse `src/studio/animations/motion.ts` (`STUDIO_EASE`, `STUDIO_SPRING`, `seekGsapTimeline`).
3. Use `Easing.bezier(0.16, 1, 0.3, 1)` for crisp entrances, `Easing.bezier(0.7, 0, 0.84, 0)` for exits, and high-damping `spring()` for weighty settles.
4. Keep `useCurrentFrame()` scoped to the smallest component that animates.
5. If using GSAP, build `gsap.timeline({ paused: true })` and call `seekGsapTimeline(tl, frame, fps)`.
6. Prefer crisp vector SVG / D3 geometry and `lucide-react` icons over raster blurs.

## Expected Output
- Clean TypeScript React scenes in `src/studio/compositions/` composing deterministic reusable components.

## Quality Checklist
- [ ] Zero non-deterministic timing or random flicker across re-renders.
- [ ] No excessive glow, neon clutter, or idle breathing wobble.
- [ ] TypeScript passes cleanly (`npx tsc --noEmit`).

## Common Mistakes to Avoid
- Animating layout properties (`top`/`left`/`width` thrashing) instead of `transform`/`opacity`/`clip-path` or SVG attributes.
- Using bounce springs on serious educational data.
