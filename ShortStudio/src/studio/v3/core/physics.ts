/**
 * ShortStudio V3 — Scientific Physics Module
 * Re-exports verified V2 physics helpers and adds orbital, optical & relativistic formulas.
 * Constants from NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/).
 */

export * from '../../v2/physics.ts';

export const CONSTANTS = {
  G: 6.67430e-11, // m^3 kg^-1 s^-2 (CODATA 2018)
  c: 299792458, // m/s exact SI speed of light in vacuum
  cKmS: 299792.458, // km/s
  gEarth: 9.80665, // m/s^2 standard gravity
  massEarthKg: 5.9722e24, // NASA Earth Fact Sheet
  radiusEarthM: 6371000, // NASA mean radius
  moonSemiMajorM: 384400000, // NASA Moon Fact Sheet mean distance
  moonRadiusM: 1737400, // NASA Moon mean radius
} as const;

/** Free fall height y(t) and speed v(t) in vacuum (downward positive displacement). */
export function freeFall(tSec: number, g: number = CONSTANTS.gEarth): {distanceM: number; speedMps: number} {
  const t = Math.max(0, tSec);
  return {
    distanceM: 0.5 * g * t * t,
    speedMps: g * t,
  };
}

/** Ideal vacuum projectile motion from origin at launch speed & angle (degrees). */
export function projectile(
  tSec: number,
  speedMps: number,
  angleDeg: number,
  g: number = CONSTANTS.gEarth,
): {xM: number; yM: number; vxMps: number; vyMps: number} {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = speedMps * Math.cos(rad);
  const vy0 = speedMps * Math.sin(rad);
  return {
    xM: vx * tSec,
    yM: vy0 * tSec - 0.5 * g * tSec * tSec,
    vxMps: vx,
    vyMps: vy0 - g * tSec,
  };
}

/** Kepler's third law orbital period in seconds (semi-major axis a in meters). */
export function keplerPeriod(semiMajorM: number, centralMassKg = CONSTANTS.massEarthKg): number {
  return 2 * Math.PI * Math.sqrt((semiMajorM * semiMajorM * semiMajorM) / (CONSTANTS.G * centralMassKg));
}

/** Circular orbital speed in m/s at radius r from central mass M. */
export function circularVelocity(radiusM: number, centralMassKg = CONSTANTS.massEarthKg): number {
  return Math.sqrt((CONSTANTS.G * centralMassKg) / radiusM);
}

/** Exact angular diameter in degrees for sphere of given radius at center-to-center distance. */
export function angularSize(radiusM: number, distanceM: number): number {
  if (distanceM <= radiusM) return 180;
  return (2 * Math.asin(radiusM / distanceM) * 180) / Math.PI;
}

/** Ratio (r0 / r)^2 for inverse-square quantities (gravity, irradiance). */
export function inverseSquare(distanceRatio: number): number {
  return 1 / (distanceRatio * distanceRatio);
}

/** Ratio (r0 / r)^3 for tidal forcing gradients. */
export function inverseCube(distanceRatio: number): number {
  return 1 / (distanceRatio * distanceRatio * distanceRatio);
}

/**
 * Schwarzschild gravitational time dilation factor dTau / dt = sqrt(1 - r_s / r).
 * Returns 0 at or inside event horizon r <= r_s.
 */
export function gravitationalTimeDilation(radiusM: number, massKg: number): number {
  const rs = (2 * CONSTANTS.G * massKg) / (CONSTANTS.c * CONSTANTS.c);
  if (radiusM <= rs) return 0;
  return Math.sqrt(1 - rs / radiusM);
}
