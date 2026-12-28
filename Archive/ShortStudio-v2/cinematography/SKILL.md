---
name: cinematography
description: Direct vertical 9:16 framing, depth layering, camera movement, scale reveals, and visual pacing inside ShortStudio scenes.
---

# Cinematography

## Required Inputs
- `episodes/<id>/storyboard.md`
- Brand config (`brand/design-system.ts`)

## Workflow
1. Divide the vertical frame cleanly: **eyebrow/progress (`y=220–300`) → hero visual (`y=360–1060`) → headlines/captions (`y=1100–1460`)**.
2. Assign one purposeful camera move via `<CameraRig>` per scene: slow push-in (focus/tension), pull-out (scale reveal), subtle pan (comparison), or static lock (critical equation/metric).
3. Enforce vector continuity: never mirror consecutive cuts (e.g., zoom-out followed immediately by grow-from-small).
4. Use subtle lighting/depth layers (dark backdrop `#090B10`, restrained grid, elevated `#11151E` surface cards) without distracting bloom.
5. Respect stillness before the payoff beat so the punchline lands cleanly.

## Expected Output
- Concrete camera parameters (`fromScale`, `toScale`, `fromX/Y`, `toX/Y`, easing) applied inside each scene.

## Quality Checklist
- [ ] Every camera move has a narrative reason.
- [ ] Right margin (`160px`) and bottom margin (`440px`) stay free of critical info.
- [ ] Smooth deceleration — no robotic linear stops.

## Common Mistakes to Avoid
- Random Ken Burns drift on every element.
- Putting busy animated graphics directly behind body text.
