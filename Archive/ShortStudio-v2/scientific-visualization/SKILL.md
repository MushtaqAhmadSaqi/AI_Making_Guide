---
name: scientific-visualization
description: Build accurate, readable scientific graphics in Remotion (3D planetary spheres, orbital diagrams, inverse-cube laws, measurement brackets, vectors, coastal cross-sections, and animated charts) with clear simplification labels. Activate whenever visualizing physics, astronomy, math, or data.
---

# Scientific Visualization

## When to Activate
- Rendering 3D Earth/Moon globes, orbital mechanics, force vectors, distance lines, equations, or data comparisons.
- Checking whether a diagram accurately reflects the cited equations and assumptions.

## Required Inputs
- Verified facts, formulas, units, and assumptions (`research.md`).
- Colour roles (`#9CE4FA` cyan for science/geometry, `#C6FC75` lime for headline ratios, `#FFAD66` amber for sunlight/momentum, `#FF725E` coral for stop/warning).

## Step-by-Step Workflow
1. **Verify Math First:** Double-check numbers, units, and ratios (e.g., `(384400 / 192200)^3 = 8`, `~1,670 km/h` equatorial speed, `23h 56m` sidereal rotation).
2. **Choose True Projection/Filtering:**
   - For ray-cast/3D globes, use equirectangular textures with **bilinear filtering** and verify RGBA cloud alpha channels (`alpha × luminance` for `pal8` PNGs like `earth-clouds.png`!).
   - Keep planetary orientation accurate in world space (e.g., non-rotating Earth must NOT turn to face the Sun while orbiting).
3. **Design for Mobile Readability:** Thick crisp strokes (`2.5–5px`), minimal labels, high contrast, one primary takeaway per diagram.
4. **Label Assumptions Explicitly:** Include clean `IBM Plex Mono` tags (`ILLUSTRATION NOT TO SCALE`, `TIME-COMPRESSED ROTATION`, `SIMPLIFIED NON-ROTATING ORBIT MODEL`).

## Expected Output
- Deterministic SVG/Canvas/Three.js visualization component with verified equations and clean mobile annotations.

## Quality Checklist
- [ ] All numbers, units, and formulas match `research.md`.
- [ ] Equirectangular textures use smooth bilinear sampling and proper alpha channel handling.
- [ ] Scale/time exaggerations are clearly labeled.
- [ ] No overlapping vectors, arrowheads, or labels inside the safe area.

## Common Mistakes to Avoid
- Reading only the RGB red channel of transparent RGBA cloud textures (creates blocky white slabs).
- Using nearest-neighbor sampling on magnified hero planetary textures.
- Confusing tidal forcing (`8×`) with guaranteed local tide height (`8× higher tides`).
