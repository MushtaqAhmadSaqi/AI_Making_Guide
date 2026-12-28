import test from 'node:test';
import assert from 'node:assert/strict';
import gsap from 'gsap';

test('Paused GSAP timeline seeks deterministically out of order', () => {
  const state = {x: 0, opacity: 0};
  const tl = gsap.timeline({paused: true});
  tl.to(state, {x: 200, opacity: 1, duration: 1.0, ease: 'none'}, 0);

  tl.time(0.5, true);
  assert.ok(Math.abs(state.x - 100) < 1e-3);
  assert.ok(Math.abs(state.opacity - 0.5) < 1e-3);

  tl.time(1.0, true);
  assert.ok(Math.abs(state.x - 200) < 1e-3);

  tl.time(0.25, true);
  assert.ok(Math.abs(state.x - 50) < 1e-3);

  tl.time(0.5, true);
  assert.ok(Math.abs(state.x - 100) < 1e-3);
  tl.kill();
});
