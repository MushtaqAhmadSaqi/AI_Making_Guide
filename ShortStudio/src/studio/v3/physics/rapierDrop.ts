/**
 * ShortStudio V3 — Deterministic Precomputed Rapier 3D Rigid-Body Drop
 * Fixed timestep (1/240s, 8 substeps per 30fps frame) using @dimforge/rapier3d-compat.
 * Precomputes and caches frame transforms so ANY single frame can be rendered
 * out-of-order without sequential playback.
 */

import RAPIER from '@dimforge/rapier3d-compat';

export interface RapierDropSpec {
  /** Radius of rigid sphere in meters (regulation cricket ball ≈ 0.036 m). */
  radiusM?: number;
  /** Initial height of the sphere's BOTTOM surface above the floor y=0 in meters. */
  startBottomHeightM?: number;
  /** Downward gravitational acceleration magnitude in m/s² (Earth standard 9.81). */
  gravity?: number;
  /** Coefficient of restitution (low for deadened leather/turf pitch). */
  restitution?: number;
  /** Floor & sphere friction. */
  friction?: number;
  /** Total video frames to precompute at `fps`. */
  totalFrames?: number;
  /** Output frame rate (default 30 fps). */
  fps?: number;
  /** Physics substeps per output frame (default 8 => 240 Hz). */
  substepsPerFrame?: number;
  /** Optional slight initial angular spin rate (rad/s) around X axis during fall. */
  initialSpinRadS?: number;
}

export interface RapierFrameSample {
  frame: number;
  tSec: number;
  yCenterM: number;
  yBottomM: number;
  vyMps: number;
  rotXRad: number;
  contactNow: boolean;
  /** Subtle elastic visual compression ratio (1.0 = rigid sphere). */
  squashY: number;
}

export interface RapierDropCache {
  engine: 'rapier3d-compat';
  spec: Required<RapierDropSpec>;
  analyticFirstImpactSec: number;
  firstImpactSec: number;
  firstImpactFrame: number;
  secondImpactSec: number | null;
  secondImpactFrame: number | null;
  frames: RapierFrameSample[];
}

let rapierInitPromise: Promise<void> | null = null;
const memoryCache = new Map<string, RapierDropCache>();

export async function ensureRapierInit(): Promise<void> {
  if (!rapierInitPromise) {
    rapierInitPromise = RAPIER.init();
  }
  return rapierInitPromise;
}

function specKey(spec: Required<RapierDropSpec>): string {
  return JSON.stringify(spec);
}

export async function precomputeRapierDrop(input: RapierDropSpec = {}): Promise<RapierDropCache> {
  const spec: Required<RapierDropSpec> = {
    radiusM: input.radiusM ?? 0.036,
    startBottomHeightM: input.startBottomHeightM ?? 1.25,
    gravity: input.gravity ?? 9.81,
    restitution: input.restitution ?? 0.28,
    friction: input.friction ?? 0.65,
    totalFrames: input.totalFrames ?? 120,
    fps: input.fps ?? 30,
    substepsPerFrame: input.substepsPerFrame ?? 8,
    initialSpinRadS: input.initialSpinRadS ?? 1.8,
  };

  const key = specKey(spec);
  const cached = memoryCache.get(key);
  if (cached) return cached;

  await ensureRapierInit();

  const dt = 1 / (spec.fps * spec.substepsPerFrame);
  const world = new RAPIER.World({x: 0.0, y: -spec.gravity, z: 0.0});
  world.integrationParameters.dt = dt;

  // Fixed rigid floor whose top surface sits exactly at y = 0
  const floorHalfThickness = 0.25;
  const floorBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -floorHalfThickness, 0));
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(4.0, floorHalfThickness, 4.0)
      .setRestitution(spec.restitution)
      .setFriction(spec.friction)
      .setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max),
    floorBody,
  );

  // Rigid sphere starting from rest with bottom exactly at startBottomHeightM
  const startCenterY = spec.startBottomHeightM + spec.radiusM;
  const ballBody = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, startCenterY, 0)
      .setLinearDamping(0)
      .setAngularDamping(0.05)
      .setCcdEnabled(true),
  );
  world.createCollider(
    RAPIER.ColliderDesc.ball(spec.radiusM)
      .setRestitution(spec.restitution)
      .setFriction(spec.friction)
      .setDensity(1450)
      .setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max),
    ballBody,
  );

  const eventQueue = new RAPIER.EventQueue(true);
  const frames: RapierFrameSample[] = [];
  let firstImpactSec: number | null = null;
  let secondImpactSec: number | null = null;
  let wasTouching = false;
  let lastLeaveSec = -1;
  let prevVy = 0;

  for (let f = 0; f < spec.totalFrames; f++) {
    let contactThisFrame = false;
    if (f > 0) {
      for (let s = 0; s < spec.substepsPerFrame; s++) {
        world.step(eventQueue);
        const pos = ballBody.translation();
        const vel = ballBody.linvel();
        const subTime = (f - 1) / spec.fps + ((s + 1) / spec.substepsPerFrame) / spec.fps;
        const touchingNow = pos.y - spec.radiusM <= 0.0025;

        if (touchingNow && !wasTouching) {
          contactThisFrame = true;
          if (firstImpactSec === null) {
            firstImpactSec = subTime;
          } else if (secondImpactSec === null && subTime - firstImpactSec > 0.06 && lastLeaveSec > firstImpactSec) {
            secondImpactSec = subTime;
          }
        }
        if (!touchingNow && wasTouching) {
          lastLeaveSec = subTime;
        }
        wasTouching = touchingNow;
        prevVy = vel.y;
      }
    }

    const pos = ballBody.translation();
    const vel = ballBody.linvel();
    const yBottomM = Math.max(0, pos.y - spec.radiusM);
    const tSec = f / spec.fps;
    const contactNow = contactThisFrame || yBottomM <= 0.002;
    const impactDist = firstImpactSec !== null ? Math.abs(tSec - firstImpactSec) : 99;
    const squashY = impactDist < 0.032 ? 0.92 + (impactDist / 0.032) * 0.08 : 1.0;

    frames.push({
      frame: f,
      tSec: Number(tSec.toFixed(4)),
      yCenterM: Number(pos.y.toFixed(5)),
      yBottomM: Number(yBottomM.toFixed(5)),
      vyMps: Number((f === 0 ? 0 : vel.y || prevVy).toFixed(4)),
      rotXRad: Number((tSec * spec.initialSpinRadS).toFixed(4)),
      contactNow,
      squashY: Number(squashY.toFixed(4)),
    });
  }

  eventQueue.free();
  world.free();

  const analyticFirstImpactSec = Math.sqrt((2 * spec.startBottomHeightM) / spec.gravity);
  const resolvedFirst = firstImpactSec ?? analyticFirstImpactSec;
  const result: RapierDropCache = {
    engine: 'rapier3d-compat',
    spec,
    analyticFirstImpactSec: Number(analyticFirstImpactSec.toFixed(5)),
    firstImpactSec: Number(resolvedFirst.toFixed(5)),
    firstImpactFrame: Math.round(resolvedFirst * spec.fps),
    secondImpactSec: secondImpactSec !== null ? Number(secondImpactSec.toFixed(5)) : null,
    secondImpactFrame: secondImpactSec !== null ? Math.round(secondImpactSec * spec.fps) : null,
    frames,
  };

  memoryCache.set(key, result);
  return result;
}

/** Safe random-access lookup from any precomputed RapierDropCache (works out-of-order). */
export function sampleRapierFrame(cache: RapierDropCache, localFrame: number): RapierFrameSample {
  const clamped = Math.max(0, Math.min(cache.frames.length - 1, Math.round(localFrame)));
  return cache.frames[clamped];
}
