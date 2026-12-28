/**
 * ShortStudio V2 — Reusable Deterministic Physics Engine
 * Pure analytical equations in SI units (meters, seconds, +Y upward).
 * Safe across Remotion render workers and Node verification scripts.
 */

export const GRAVITY_EARTH = 9.81; // m/s² (NASA standard g = 9.80665 m/s²)
export const BALL_RADIUS_M = 0.036; // Standard regulation cricket ball radius (~36 mm)
export const DEFAULT_FPS = 30;

export interface BallTrajectorySpec {
  initialHeightM: number;
  initialVyMps: number;
  initialVxMps?: number;
  radiusM?: number;
  restitution?: number;
}

export type PhysicsPhase =
  | 'pre'
  | 'zero-g'
  | 'post-rising'
  | 'post-falling'
  | 'bouncing'
  | 'rest';

export interface BallTrajectorySample {
  /** Elapsed seconds since gravityOffFrame (negative during pre-roll) */
  t: number;
  /** Physical height of ball CENTER above ground y=0 in meters */
  y: number;
  /** Physical horizontal displacement in meters */
  x: number;
  /** Vertical velocity in m/s (+ upward) */
  vy: number;
  /** Horizontal velocity in m/s */
  vx: number;
  /** Current physical phase */
  phase: PhysicsPhase;
  /** Number of ground contacts completed */
  impactCount: number;
  /** Vertical displacement relative to initialHeightM during/after zero-G */
  displacementFromStart: number;
  /** Vertical acceleration currently applied (0 or -9.81 m/s²) */
  ay: number;
}

/** Analytical damped bounce solver guaranteeing y >= radiusM at every instant. */
function solvePostGravity(
  s: number,
  yEnd: number,
  vEnd: number,
  radiusM: number,
  restitution: number,
): {y: number; vy: number; impactCount: number; phase: PhysicsPhase} {
  const g = GRAVITY_EARTH;
  const dy = yEnd - radiusM;
  // Exact time to first contact solving yEnd + vEnd*t - 0.5*g*t^2 = radiusM
  const disc = Math.max(0, vEnd * vEnd + 2 * g * dy);
  const tHit1 = (vEnd + Math.sqrt(disc)) / g;

  if (s <= tHit1) {
    const y = Math.max(radiusM, yEnd + vEnd * s - 0.5 * g * s * s);
    const vy = vEnd - g * s;
    const phase: PhysicsPhase = vy >= 0 ? 'post-rising' : 'post-falling';
    return {y, vy, impactCount: 0, phase};
  }

  let tRem = s - tHit1;
  let impactSpeed = Math.abs(vEnd - g * tHit1);
  let bounces = 1;

  for (let i = 0; i < 12; i++) {
    const vBounce = impactSpeed * restitution;
    if (vBounce < 0.35) {
      return {y: radiusM, vy: 0, impactCount: bounces, phase: 'rest'};
    }
    const tAir = (2 * vBounce) / g;
    if (tRem <= tAir) {
      const y = Math.max(radiusM, radiusM + vBounce * tRem - 0.5 * g * tRem * tRem);
      const vy = vBounce - g * tRem;
      return {y, vy, impactCount: bounces, phase: 'bouncing'};
    }
    tRem -= tAir;
    impactSpeed = vBounce;
    bounces++;
  }

  return {y: radiusM, vy: 0, impactCount: bounces, phase: 'rest'};
}

/**
 * Sample exact position/velocity for an object experiencing a zero-gravity interval.
 */
export function sampleZeroGravityTrajectory(
  frame: number,
  gravityOffFrame: number,
  zeroGFrames: number,
  spec: BallTrajectorySpec,
  fps: number = DEFAULT_FPS,
): BallTrajectorySample {
  const radiusM = spec.radiusM ?? BALL_RADIUS_M;
  const restitution = spec.restitution ?? 0.44;
  const vx0 = spec.initialVxMps ?? 0;
  const zeroGDur = zeroGFrames / fps;
  const t = (frame - gravityOffFrame) / fps;

  if (t < 0) {
    // Pre-roll: hold smoothly at starting state (or reverse linear approach if desired by caller)
    return {
      t,
      y: spec.initialHeightM,
      x: vx0 * t,
      vy: spec.initialVyMps,
      vx: vx0,
      phase: 'pre',
      impactCount: 0,
      displacementFromStart: 0,
      ay: -GRAVITY_EARTH,
    };
  }

  if (t <= zeroGDur) {
    const y = Math.max(radiusM, spec.initialHeightM + spec.initialVyMps * t);
    return {
      t,
      y,
      x: vx0 * t,
      vy: spec.initialVyMps,
      vx: vx0,
      phase: 'zero-g',
      impactCount: 0,
      displacementFromStart: y - spec.initialHeightM,
      ay: 0,
    };
  }

  const s = t - zeroGDur;
  const yEnd = spec.initialHeightM + spec.initialVyMps * zeroGDur;
  const vEnd = spec.initialVyMps;
  const post = solvePostGravity(s, yEnd, vEnd, radiusM, restitution);

  return {
    t,
    y: post.y,
    x: vx0 * t,
    vy: post.vy,
    vx: vx0,
    phase: post.phase,
    impactCount: post.impactCount,
    displacementFromStart: post.y - spec.initialHeightM,
    ay: -GRAVITY_EARTH,
  };
}

/** Exact analytical normal-gravity projectile curve (for comparison overlay). */
export function sampleNormalGravityTrajectory(
  tSec: number,
  y0: number,
  v0: number,
  radiusM: number = BALL_RADIUS_M,
): {y: number; vy: number; landed: boolean} {
  if (tSec <= 0) return {y: y0, vy: v0, landed: false};
  const yRaw = y0 + v0 * tSec - 0.5 * GRAVITY_EARTH * tSec * tSec;
  if (yRaw <= radiusM) return {y: radiusM, vy: 0, landed: true};
  return {y: yRaw, vy: v0 - GRAVITY_EARTH * tSec, landed: false};
}

/** Exact contact time (seconds after gravity returns) for first bounce. */
export function computeFirstGroundContactSec(
  yEnd: number,
  vEnd: number,
  radiusM: number = BALL_RADIUS_M,
): number {
  const dy = yEnd - radiusM;
  return (vEnd + Math.sqrt(Math.max(0, vEnd * vEnd + 2 * GRAVITY_EARTH * dy))) / GRAVITY_EARTH;
}

export interface CountdownState {
  integerDisplay: number;
  remainingSec: number;
  progress01: number;
  isZeroG: boolean;
  localFrame: number;
}

/**
 * Frame-accurate countdown state:
 * - local frames 0..29   -> 5
 * - local frames 30..59  -> 4
 * - local frames 60..89  -> 3
 * - local frames 90..119 -> 2
 * - local frames 120..149 -> 1
 * - local frame 150      -> 0
 */
export function getCountdownState(
  frame: number,
  gravityOffFrame: number,
  zeroGFrames: number = 150,
  fps: number = DEFAULT_FPS,
): CountdownState {
  const localFrame = frame - gravityOffFrame;
  const durationSec = zeroGFrames / fps;
  if (localFrame < 0) {
    return {
      integerDisplay: Math.round(durationSec),
      remainingSec: durationSec,
      progress01: 0,
      isZeroG: false,
      localFrame,
    };
  }
  if (localFrame >= zeroGFrames) {
    return {
      integerDisplay: 0,
      remainingSec: 0,
      progress01: 1,
      isZeroG: false,
      localFrame,
    };
  }
  const integerDisplay = Math.max(1, Math.ceil((zeroGFrames - localFrame) / fps));
  const elapsedSec = localFrame / fps;
  return {
    integerDisplay,
    remainingSec: Math.max(0, durationSec - elapsedSec),
    progress01: Math.min(1, Math.max(0, localFrame / zeroGFrames)),
    isZeroG: true,
    localFrame,
  };
}

export interface FallingLetterOptions {
  /** Initial Y velocity in px/s (+ downward on screen) */
  vy0?: number;
  /** Initial X drift velocity in px/s */
  vx0?: number;
  /** Initial angular velocity in deg/s */
  rotSpeed?: number;
  /** Gravity acceleration in px/s² after return (default tuned to visual baseline) */
  gPx?: number;
  /** Floor Y offset relative to baseline (0 = resting on baseline) */
  floorOffset?: number;
  /** Subtle restitution (0..0.35) */
  bounce?: number;
  fps?: number;
}

/** Deterministic physical letter drop / bounce onto baseline. */
export function sampleFallingLetter(
  localFrame: number,
  startYOffset: number,
  opts: FallingLetterOptions = {},
): {x: number; y: number; rot: number; settled: boolean} {
  const fps = opts.fps ?? DEFAULT_FPS;
  const t = Math.max(0, localFrame / fps);
  const g = opts.gPx ?? 2400;
  const vx0 = opts.vx0 ?? 0;
  const vy0 = opts.vy0 ?? 0;
  const rotSpeed = opts.rotSpeed ?? 0;
  const floor = opts.floorOffset ?? 0;
  const e = opts.bounce ?? 0.22;

  const yFree = startYOffset + vy0 * t + 0.5 * g * t * t;
  if (yFree < floor) {
    return {x: vx0 * t, y: yFree, rot: rotSpeed * t, settled: false};
  }

  // Exact hit time relative to startYOffset
  const dy = Math.max(0, floor - startYOffset);
  const tHit = (-vy0 + Math.sqrt(Math.max(0, vy0 * vy0 + 2 * g * dy))) / g;
  const tRem = t - tHit;
  const vHit = Math.abs(vy0 + g * tHit);
  const vBounce = vHit * e;
  const tAir = (2 * vBounce) / g;

  if (vBounce < 45 || tRem >= tAir) {
    return {x: vx0 * tHit, y: floor, rot: 0, settled: true};
  }

  const yBounce = floor - (vBounce * tRem - 0.5 * g * tRem * tRem);
  const rotDecay = (1 - tRem / tAir) * 0.25;
  return {x: vx0 * tHit, y: yBounce, rot: rotSpeed * tHit * rotDecay, settled: false};
}
