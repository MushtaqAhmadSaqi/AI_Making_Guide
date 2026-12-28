import test from 'node:test';
import assert from 'node:assert/strict';
import {balanceLines, fitFontSize, detectOverflow} from '../../src/studio/v3/core/textFit.ts';
import {checkSafe, SAFE} from '../../src/studio/v3/core/layout.ts';

const charMeasure = (s: string, px = 10) => s.length * px * 0.6;

test('balanceLines prevents single-word orphan when >= 3 words', () => {
  const words = ['What', 'if', 'you', 'could', 'pause', 'time?'];
  const res = balanceLines(words, (s) => charMeasure(s, 10), 140, 2);
  assert.equal(res.lines.length, 2);
  assert.equal(res.hasOrphan, false);
  const lastWords = res.lines[1].split(' ');
  assert.ok(lastWords.length >= 2, `Expected no orphan, got: ${JSON.stringify(res.lines)}`);
});

test('balanceLines minimizes raggedness across 2 lines', () => {
  const words = ['The', 'sky', 'turns', 'quiet', 'now'];
  const res = balanceLines(words, (s) => charMeasure(s, 10), 100, 2);
  assert.equal(res.lines.length, 2);
  assert.equal(res.hasOrphan, false);
});

test('fitFontSize stays within [min, max] and detects overflow', () => {
  const fits = fitFontSize(
    'Pause time right now',
    (s, size) => charMeasure(s, size),
    800,
    2,
    60,
    140,
  );
  assert.ok(fits.fontSize >= 60 && fits.fontSize <= 140);
  assert.equal(fits.overflow, false);
  assert.equal(detectOverflow(fits.lines, (s) => charMeasure(s, fits.fontSize), 800), false);

  const tiny = fitFontSize(
    'Supercalifragilisticexpialidocious',
    (s, size) => charMeasure(s, size),
    100,
    1,
    34,
    120,
  );
  assert.equal(tiny.fontSize, 34);
  assert.equal(tiny.overflow, true);
});

test('checkSafe reports exact boundary violations', () => {
  const clean = checkSafe({x: SAFE.xMin + 10, y: SAFE.yMin + 10, width: 300, height: 200, label: 'ok'});
  assert.equal(clean.length, 0);

  const bad = checkSafe({x: 50, y: 180, width: 950, height: 1400, label: 'hero'});
  const sides = bad.map((v) => v.side).sort();
  assert.deepEqual(sides, ['bottom', 'left', 'right', 'top']);
  assert.equal(bad.find((v) => v.side === 'left')?.px, 40);
});
