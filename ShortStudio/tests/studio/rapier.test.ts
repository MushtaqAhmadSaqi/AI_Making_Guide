import test from 'node:test';
import assert from 'node:assert/strict';
import {precomputeRapierDrop, sampleRapierFrame} from '../../src/studio/v3/physics/rapierDrop.ts';

test('Rapier 3D sphere drop matches analytic first contact (~0.505s) and is deterministic', async () => {
  const spec = {
    radiusM: 0.036,
    startBottomHeightM: 1.25,
    gravity: 9.81,
    restitution: 0.28,
    totalFrames: 90,
    fps: 30,
  };
  const run1 = await precomputeRapierDrop(spec);
  const run2 = await precomputeRapierDrop(spec);

  // Analytic t = sqrt(2 * 1.25 / 9.81) ≈ 0.50482s
  assert.ok(Math.abs(run1.analyticFirstImpactSec - 0.50482) < 0.001);
  assert.ok(
    Math.abs(run1.firstImpactSec - run1.analyticFirstImpactSec) < 0.033,
    `Rapier impact ${run1.firstImpactSec}s too far from analytic ${run1.analyticFirstImpactSec}s`,
  );
  assert.equal(run1.firstImpactFrame, 15);
  assert.ok(sampleRapierFrame(run1, 0).yBottomM > 1.24);
  assert.ok(sampleRapierFrame(run1, run1.firstImpactFrame).yBottomM < 0.04);

  // Random-access out-of-order equality
  assert.deepEqual(sampleRapierFrame(run1, 22), sampleRapierFrame(run2, 22));
  assert.deepEqual(sampleRapierFrame(run1, 5), sampleRapierFrame(run2, 5));
});
