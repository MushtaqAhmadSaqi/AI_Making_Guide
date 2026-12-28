import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSTANTS,
  freeFall,
  keplerPeriod,
  circularVelocity,
  angularSize,
  inverseSquare,
  inverseCube,
  gravitationalTimeDilation,
} from '../../src/studio/v3/core/physics.ts';
import {selectTransition, EXAMPLE_MATCH_PAIRS} from '../../src/studio/v3/core/transitionGuide.ts';

test('physical constants and laws match known NASA reference values', () => {
  const periodDays = keplerPeriod(CONSTANTS.moonSemiMajorM, CONSTANTS.massEarthKg) / 86400;
  assert.ok(Math.abs(periodDays - 27.32) < 0.25, `Expected Moon orbital period ~27.32d, got ${periodDays}`);

  const fall1s = freeFall(1.0);
  assert.ok(Math.abs(fall1s.distanceM - 4.903) < 0.01, `Expected free fall ~4.903m at 1s, got ${fall1s.distanceM}`);
  assert.ok(Math.abs(fall1s.speedMps - 9.807) < 0.01);

  const moonDeg = angularSize(CONSTANTS.moonRadiusM, CONSTANTS.moonSemiMajorM);
  assert.ok(Math.abs(moonDeg - 0.518) < 0.02, `Expected Moon angular diameter ~0.518 deg, got ${moonDeg}`);

  assert.ok(Math.abs(inverseSquare(0.5) - 4) < 1e-9);
  assert.ok(Math.abs(inverseCube(0.5) - 8) < 1e-9);

  const earthOrbitV = circularVelocity(CONSTANTS.radiusEarthM + 400000, CONSTANTS.massEarthKg);
  assert.ok(earthOrbitV > 7600 && earthOrbitV < 7750, `Expected LEO ~7.67 km/s, got ${earthOrbitV}`);

  const rs = (2 * CONSTANTS.G * CONSTANTS.massEarthKg) / (CONSTANTS.c * CONSTANTS.c);
  assert.equal(gravitationalTimeDilation(rs * 0.5, CONSTANTS.massEarthKg), 0);
  assert.ok(gravitationalTimeDilation(CONSTANTS.radiusEarthM, CONSTANTS.massEarthKg) > 0.999999);
});

test('selectTransition handles iconic example pairs and loop endings', () => {
  assert.equal(selectTransition({relationship: 'human eye to camera lens', sharedShape: true})[0], 'shape-match');
  assert.equal(selectTransition({relationship: 'moon to coffee cup', sharedShape: true})[0], 'shape-match');
  assert.equal(selectTransition({relationship: 'clock to orbital diagram', sharedShape: true})[0], 'shape-match');
  assert.equal(selectTransition({relationship: 'water droplet to ocean', isSpacePush: true})[0], 'push-through');
  assert.equal(selectTransition({relationship: 'ending echo', isLoopEnd: true})[0], 'seamless-loop');
  assert.ok(EXAMPLE_MATCH_PAIRS.length >= 7);
});
