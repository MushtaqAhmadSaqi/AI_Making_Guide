import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cuesFromWords,
  cuesFromSegments,
  validateCues,
  toSRT,
  type Cue,
} from '../../src/studio/v3/core/captions.ts';

test('cuesFromWords respects punctuation, speaker changes, and prevents overlaps', () => {
  const cues = cuesFromWords([
    {text: 'Imagine', start: 0, end: 0.25, speaker: 'narrator'},
    {text: 'stopping', start: 0.25, end: 0.55, speaker: 'narrator'},
    {text: 'time.', start: 0.55, end: 0.75, speaker: 'narrator'},
    {text: 'Why', start: 0.9, end: 1.1, speaker: 'character'},
    {text: 'is', start: 1.1, end: 1.2, speaker: 'character'},
    {text: 'everything', start: 1.2, end: 1.6, speaker: 'character'},
    {text: 'frozen?', start: 1.6, end: 2.1, speaker: 'character'},
  ]);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].speaker, 'narrator');
  assert.equal(cues[1].speaker, 'character');
  assert.ok(cues[0].end <= cues[1].start, 'Cues must not overlap');
});

test('cuesFromSegments distributes syllable-weighted timing', () => {
  const cues = cuesFromSegments([
    {speaker: 'narrator', text: 'Every photon suddenly halts in midair.', start: 0, end: 3.0, emphasis: ['photon']},
  ]);
  assert.ok(cues.length >= 1);
  assert.ok(cues[0].emphasis.includes('photon'));
  assert.ok(cues[cues.length - 1].end <= 3.05);
});

test('validateCues catches every defect code', () => {
  const badCues: Cue[] = [
    {start: 0, end: 0.4, text: 'Wait too fast right now definitely', speaker: '', emphasis: []},
    {start: 0.3, end: 2.0, text: 'This exact line is way too long to fit inside two short lines on mobile screens easily', speaker: 'narrator', emphasis: []},
    {start: 2.1, end: 4.0, text: 'Pause time right now', speaker: 'narrator', emphasis: []},
    {start: 4.1, end: 6.0, text: 'Pause time right now', speaker: 'narrator', emphasis: []},
  ];
  const issues = validateCues(badCues, {headlines: ['Pause time right now!']});
  const codes = new Set(issues.map((i) => i.code));
  for (const expected of [
    'missing-speaker',
    'too-short',
    'high-cps',
    'overlap',
    'too-many-lines',
    'duplicate-consecutive',
    'duplicate-headline',
  ]) {
    assert.ok(codes.has(expected as any), `Expected issue code ${expected}, got ${[...codes].join(', ')}`);
  }
});

test('toSRT outputs valid SRT timestamp format', () => {
  const srt = toSRT([{start: 1.25, end: 3.5, text: 'Hello from ShortStudio V3.', speaker: 'narrator', emphasis: []}]);
  assert.match(srt, /^1\n00:00:01,250 --> 00:00:03,500\nHello from ShortStudio V3\./);
});
