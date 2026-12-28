---
name: kinetic-typography
description: Choreograph frame-accurate word-level reveals, numerical count-ups, and emphasis beats in Remotion using smooth easing and springs without gimmicky spinning or jitter. Activate when animating headlines, counters, or highlighted caption words.
---

# Kinetic Typography

## When to Activate
- Animating hero title entrances, big numerical counters (`1,670 km/h`, `8×`, `6`), or word-level caption emphasis.
- Polishing motion timing so text feels weighted and cinematic rather than linear or frantic.

## Required Inputs
- Text content, target frame window, and spoken trigger frame.
- Project easing/spring helpers (`animations/motion.ts`).

## Step-by-Step Workflow
1. **Pick One Reveal Motif per Tier:**
   - *Headlines:* Clean masked upward slide (`translateY: 24 → 0`) + opacity settle over `10–14` frames.
   - *Emphasis Words:* Slight staggered arrival (`+4–6` frames after primary line) with italic colour shift.
   - *Numbers:* `tabular-nums` eased count-up arriving on the spoken number, holding completely still for `>= 1.5s` (`45+` frames) so viewers can read it.
   - *Captions:* Fast `6`-frame fade/lift in, `5`-frame fade out; italicize/colour only 1–2 meaningful keywords.
2. **Use Weighted Curves:** Favor mirrored `power4` / cubic-out settles and damped springs; avoid bouncy rubber overshoot on serious documentary text.
3. **Ensure Frame Determinism:** Drive every property solely from `useCurrentFrame()`; never use CSS `transition` or `animation` keyframes driven by wall-clock time.

## Expected Output
- Reusable Remotion motion components (`EditorialTitle.tsx`, `AnimatedNumber.tsx`, `DynamicCaptions.tsx`) with smooth, readable, deterministic timing.

## Quality Checklist
- [ ] First frame (`0.1s`) of opening hook is already readable (`immediate` prop skips blank lead-in).
- [ ] Hero numbers hold steady >= `1.5s` after finishing count-up.
- [ ] No horizontal jitter during number count-ups (`tabular-nums`).
- [ ] Zero spinning, wobbling, or aggressive per-word bouncing.

## Common Mistakes to Avoid
- Fading in from black/zero on frame 0 (hurts Shorts retention).
- Animating every single word differently (creates visual noise).
- Holding a counter mid-count when the scene cuts away.
