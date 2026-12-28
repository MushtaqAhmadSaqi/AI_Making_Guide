# ShortStudio V2 — Shot Direction Library

Reference guide for planning deterministic Remotion camera moves inside `1080 × 1920` vertical framing.

| Shot Type | Storytelling Purpose | Camera Motion | Typical Duration | Easing | Mobile Constraints | Implementation |
| --- | --- | --- | --- | --- | --- | --- |
| **Establishing Shot** | Orient viewer in world/scale instantly | Slow subtle push-in (`1.0 → 1.05`) | `2.0–3.5 s` | `easeOutCubic` | Keep horizon or planet centered inside `y=300–1300` | `CameraPushIn` |
| **Extreme Wide Shot** | Convey cosmic/planetary insignificance | Static or micro-drift | `2.0–4.0 s` | linear / gentle sine | Minimum hero diameter `>= 220 px` for 360px phone screen | `RealisticEarth`, `StarField` |
| **Wide Shot** | Show full system relationships (Earth–Moon, orbits) | Gentle zoom out / lateral drift | `2.5–4.0 s` | `easeInOutCubic` | Keep labels `>= 34 px` | `OrbitalPath`, `CameraDolly` |
| **Medium Shot** | Focus on primary subject + key headline | Subtle vertical/horizontal parallax | `2.0–3.5 s` | `easeOutQuart` | Reserve upper/lower third for headline without occlusion | `CameraTracking` |
| **Close-Up** | Highlight texture, coastline, terminator rim | Slow dolly-in (`1.0 → 1.12`) | `1.5–3.0 s` | `easeInOutQuad` | Avoid clipping key edge data on right rail (`x>940`) | `CameraDolly` |
| **Extreme Close-Up** | Dramatic surface detail / impact beat | Fast push + settle | `0.8–1.8 s` | `easeOutExpo` | High contrast only; minimal text | `CameraPushIn` |
| **Aerial / Top-Down** | Maps, ocean surges, city grids, vector fields | Slow pull-back or pan | `2.0–3.5 s` | `easeInOutCubic` | Orient motion arrows top-to-bottom or left-to-right | `ScientificVectorField` |
| **Low-Angle / High-Angle** | Scale dominance vs. vulnerable overview | Vertical crane tilt | `2.0–3.0 s` | `easeOutCubic` | Pair with clear vertical vanishing point | `CameraDolly` |
| **Tracking Shot** | Follow moving particle, rocket, or wave | Smooth X/Y follow | `1.5–3.0 s` | `easeInOutQuad` | Lead the moving subject with 30% headroom | `CameraTracking` |
| **Dolly-In / Dolly-Out** | Build tension (in) or reveal context (out) | Scale `0.95–1.18` + translate | `1.5–3.5 s` | `easeInOutCubic` | Never exceed scale where raster textures blur | `CameraPushIn`, `CameraPullBack` |
| **Orbit** | Show 3D volume, day/night terminator | Smooth angular sweep | `3.0–6.0 s` | linear or gentle ease | Keep rotation slow enough to read labels | `CameraOrbit` |
| **Crane-Up / Crane-Down** | Reveal scale shift from ground to atmosphere | Vertical Y translation + zoom | `2.0–3.5 s` | `easeInOutCubic` | Avoid crossing platform caption zone abruptly | `CameraDolly` |
| **Rack Focus** | Shift viewer attention between depth planes | Blur swap (`12px → 0px` vs `0px → 12px`) | `0.4–0.8 s` | `easeInOutQuad` | Avoid prolonged blurry primary text | `FocusTransition` |
| **Whip Pan** | High-energy jump between related scenes | Fast directional slide + motion blur | `0.25–0.45 s` | `easeInOutExpo` | Match exit/entry direction strictly | `CameraWhipTransition` |
| **Match Cut** | Connect two shapes/concepts semantically | Scale + center alignment across cut | `0.2–0.5 s` | `easeOutCubic` | Keep shared anchor within `20px` across cut | `CameraMatchCut`, `ShapeMatchTransition` |
| **Moving Reveal / Occlusion** | Uncover new scene behind foreground shape | Expanding circle or masked wipe | `0.4–0.8 s` | `easeInOutCubic` | Clean crisp mask edge, zero alpha halo | `CircularReveal`, `SubjectMaskTransition` |
| **Continuous Camera Transition** | One unbroken documentary move across beats | Overlapping shared transform wrapper | `0.3–0.6 s` | mirrored `easeInOut` | Watch for black frame flashes at seam | `MotionMatchCut`, `AtmosphericTransition` |
