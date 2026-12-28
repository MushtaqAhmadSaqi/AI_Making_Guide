/**
 * ShortStudio V3 — Pure Deterministic Easing, Springs & Seeded Randomness
 * Zero React dependencies. Safe in Remotion workers and Node `node --test`.
 */

export type EaseFn = (t: number) => number;

export function clamp01(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Exact cubic-bezier(x1, y1, x2, y2) solver using Newton-Raphson with bisection fallback.
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): EaseFn {
  const sampleX = (u: number) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleY = (u: number) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const derivX = (u: number) => 3 * (1 - 3 * x2 + 3 * x1) * u * u + 2 * (3 * x2 - 6 * x1) * u + 3 * x1;

  return (x: number) => {
    const t = clamp01(x);
    if (t === 0 || t === 1) return t;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - t;
      if (Math.abs(err) < 1e-7) return sampleY(u);
      const d = derivX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0;
    let hi = 1;
    u = t;
    for (let i = 0; i < 16; i++) {
      const val = sampleX(u);
      if (Math.abs(val - t) < 1e-7) break;
      if (val < t) lo = u;
      else hi = u;
      u = (lo + hi) * 0.5;
    }
    return sampleY(u);
  };
}

export const EASE = {
  linear: (t: number) => clamp01(t),
  editorialOut: cubicBezier(0.22, 1, 0.36, 1),
  editorialInOut: cubicBezier(0.65, 0, 0.35, 1),
  power4Out: cubicBezier(0.16, 1, 0.3, 1),
  power4In: cubicBezier(0.7, 0, 0.84, 0),
  scientific: cubicBezier(0.4, 0, 0.2, 1),
  snappy: cubicBezier(0.2, 0.9, 0.2, 1),
  gentle: cubicBezier(0.37, 0, 0.63, 1),
  suspense: cubicBezier(0.83, 0, 0.17, 1),
} as const;

/** Normalized clamped progress in [0, 1] over [start, start + duration]. */
export function progress(frame: number, start: number, duration: number, ease: EaseFn = EASE.editorialOut): number {
  if (duration <= 0) return frame >= start ? 1 : 0;
  return ease(clamp01((frame - start) / duration));
}

export interface SpringParams {
  stiffness?: number;
  damping?: number;
  mass?: number;
}

/**
 * Closed-form analytical damped harmonic oscillator (0 -> 1 step response).
 * Completely deterministic for any t >= 0 seconds.
 */
export function springAt(tSec: number, params: SpringParams = {}): number {
  if (tSec <= 0) return 0;
  const k = params.stiffness ?? 180;
  const c = params.damping ?? 24;
  const m = params.mass ?? 1;
  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * omega0 * tSec);
    return 1 - decay * (Math.cos(omegaD * tSec) + ((zeta * omega0) / omegaD) * Math.sin(omegaD * tSec));
  }
  if (Math.abs(zeta - 1) < 1e-4) {
    const decay = Math.exp(-omega0 * tSec);
    return 1 - decay * (1 + omega0 * tSec);
  }
  const r = omega0 * Math.sqrt(zeta * zeta - 1);
  const s1 = -zeta * omega0 + r;
  const s2 = -zeta * omega0 - r;
  const a = s2 / (s2 - s1);
  const b = -s1 / (s2 - s1);
  return 1 - (a * Math.exp(s1 * tSec) + b * Math.exp(s2 * tSec));
}

/** Controlled overshoot curve (back-out). */
export function overshoot(t: number, amount = 1.15): number {
  const x = clamp01(t) - 1;
  return 1 + (amount + 1) * x * x * x + amount * x * x;
}

/** Exponential inertia decay from initial velocity v0. */
export function inertiaDecay(tSec: number, v0: number, friction = 4.5): number {
  if (tSec <= 0) return 0;
  return (v0 / friction) * (1 - Math.exp(-friction * tSec));
}

/** Mulberry32 deterministic 32-bit PRNG returning values in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash1D(i: number, seed: number): number {
  let h = (Math.imul(i, 374761393) + Math.imul(seed, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth deterministic 1D value noise in [-1, 1]. */
export function valueNoise1D(x: number, seed = 1337): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash1D(i, seed);
  const b = hash1D(i + 1, seed);
  return lerp(a, b, u) * 2 - 1;
}

/** Seamless replay loop match factor (1 at frame 0 and final frame). */
export function loopMatch(frame: number, totalFrames: number, tailFrames = 12): number {
  if (tailFrames <= 0 || totalFrames <= tailFrames) return 0;
  const remaining = totalFrames - 1 - frame;
  if (remaining >= tailFrames) return 0;
  return clamp01(1 - remaining / tailFrames);
}
