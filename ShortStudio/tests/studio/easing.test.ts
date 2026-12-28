import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EASE,
  cubicBezier,
  progress,
  springAt,
  overshoot,
  inertiaDecay,
  mulberry32,
  valueNoise1D,
  loopMatch,
} from '../../src/studio/v3/core/easing.ts';
import {
  evalQuadraticBezier,
  evalCubicBezier,
  evalPolyline,
} from '../../src/studio/v3/core/motionPath.ts';

test('cubicBezier endpoints and monotonicity', () => {
  const ease = cubicBezier(0.22, 1, 0.36, 1);
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  let prev = 0;
  for (let i = 1; i <= 20; i++) {
    const val = ease(i / 20);
    assert.ok(val >= prev - 1e-6, `Expected monotonic increase at ${i}/20: ${val} < ${prev}`);
    prev = val;
  }
});

test('progress clamps properly outside bounds', () => {
  assert.equal(progress(-5, 0, 10, EASE.linear), 0);
  assert.equal(progress(15, 0, 10, EASE.linear), 1);
  assert.ok(Math.abs(progress(5, 0, 10, EASE.linear) - 0.5) < 1e-6);
});

test('springAt settles to 1 and is deterministic', () => {
  assert.equal(springAt(0), 0);
  const a = springAt(0.25, {stiffness: 180, damping: 22, mass: 1});
  const b = springAt(0.25, {stiffness: 180, damping: 22, mass: 1});
  assert.equal(a, b);
  const settled = springAt(3.0, {stiffness: 180, damping: 22, mass: 1});
  assert.ok(Math.abs(settled - 1) < 1e-4, `Expected spring to settle near 1, got ${settled}`);
  const critical = springAt(3.0, {stiffness: 100, damping: 20, mass: 1});
  assert.ok(Math.abs(critical - 1) < 1e-4);
  const overdamped = springAt(3.0, {stiffness: 100, damping: 30, mass: 1});
  assert.ok(Math.abs(overdamped - 1) < 1e-2);
});

test('overshoot and inertiaDecay behave as expected', () => {
  assert.equal(overshoot(0), 0);
  assert.equal(overshoot(1), 1);
  assert.ok(overshoot(0.75, 1.4) > 1.0, 'Expected overshoot > 1 before settling');
  assert.equal(inertiaDecay(0, 10), 0);
  const d1 = inertiaDecay(1, 10, 5);
  const d2 = inertiaDecay(5, 10, 5);
  assert.ok(d2 > d1 && d2 < 2.01);
});

test('mulberry32 is reproducible and bounded', () => {
  const r1 = mulberry32(42);
  const r2 = mulberry32(42);
  const seq1 = Array.from({length: 10}, () => r1());
  const seq2 = Array.from({length: 10}, () => r2());
  assert.deepEqual(seq1, seq2);
  for (const v of seq1) assert.ok(v >= 0 && v < 1);
});

test('valueNoise1D stays in [-1, 1] and is deterministic', () => {
  for (let i = 0; i < 50; i++) {
    const v = valueNoise1D(i * 0.37, 99);
    assert.ok(v >= -1 && v <= 1);
  }
  assert.equal(valueNoise1D(3.14, 99), valueNoise1D(3.14, 99));
  assert.equal(loopMatch(99, 100, 10), 1);
  assert.equal(loopMatch(50, 100, 10), 0);
});

test('motionPath evaluators return accurate start, mid, end & tangent', () => {
  const q = evalQuadraticBezier({x: 0, y: 0}, {x: 50, y: 100}, {x: 100, y: 0}, 0.5);
  assert.ok(Math.abs(q.x - 50) < 1e-6);
  assert.ok(Math.abs(q.y - 50) < 1e-6);
  assert.ok(Math.abs(q.angleDeg) < 1e-6);

  const c0 = evalCubicBezier({x: 0, y: 0}, {x: 20, y: 80}, {x: 80, y: 80}, {x: 100, y: 0}, 0);
  const c1 = evalCubicBezier({x: 0, y: 0}, {x: 20, y: 80}, {x: 80, y: 80}, {x: 100, y: 0}, 1);
  assert.equal(c0.x, 0);
  assert.equal(c1.x, 100);

  const pl = evalPolyline([{x: 0, y: 0}, {x: 100, y: 0}, {x: 100, y: 100}], 0.75);
  assert.ok(Math.abs(pl.x - 100) < 1e-6);
  assert.ok(Math.abs(pl.y - 50) < 1e-6);
  assert.ok(Math.abs(pl.angleDeg - 90) < 1e-6);
});
