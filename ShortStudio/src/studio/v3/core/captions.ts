/**
 * ShortStudio V3 — Caption Segmentation, Validation & SRT Export
 * Pure deterministic module; no React dependency.
 */

export interface Word {
  text: string;
  start: number;
  end: number;
  speaker?: string;
}

export interface Cue {
  start: number;
  end: number;
  text: string;
  speaker: string;
  emphasis: string[];
}

export interface DialogueSegment {
  speaker: string;
  text: string;
  start: number;
  end: number;
  emphasis?: string[];
}

export interface CaptionIssue {
  code:
    | 'invalid-cue'
    | 'overlap'
    | 'too-short'
    | 'high-cps'
    | 'too-many-lines'
    | 'duplicate-consecutive'
    | 'duplicate-headline'
    | 'missing-speaker';
  cueIndex: number;
  detail: string;
}

function syllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (clean.length <= 3) return 1;
  const groups = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/** Break a cue string into <= 2 balanced lines with <= maxCharsPerLine per line. */
export function wrapCaptionLines(text: string, maxCharsPerLine = 32): string[] {
  if (text.includes('\n')) return text.trim().split(/\r?\n/);
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  if (text.length <= maxCharsPerLine) return [text.trim()];
  const total = text.length;
  let bestIdx = 1;
  let bestDiff = Number.POSITIVE_INFINITY;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(' ');
    const l2 = words.slice(i).join(' ');
    const diff = Math.abs(l1.length - l2.length);
    const over = (l1.length > maxCharsPerLine ? 100 : 0) + (l2.length > maxCharsPerLine ? 100 : 0);
    if (diff + over < bestDiff) {
      bestDiff = diff + over;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
}

export function cuesFromWords(
  words: readonly Word[],
  opts: {maxCharsPerLine?: number; maxLines?: number; minDurationSec?: number; defaultSpeaker?: string} = {},
): Cue[] {
  const maxChars = (opts.maxCharsPerLine ?? 32) * (opts.maxLines ?? 2);
  const minDur = opts.minDurationSec ?? 0.8;
  const defaultSpeaker = opts.defaultSpeaker ?? 'narrator';
  const cues: Cue[] = [];
  let bucket: Word[] = [];

  const flush = () => {
    if (bucket.length === 0) return;
    const text = bucket.map((w) => w.text).join(' ').trim();
    const start = bucket[0].start;
    const end = Math.max(bucket[bucket.length - 1].end, start + minDur);
    cues.push({
      start: Number(start.toFixed(3)),
      end: Number(end.toFixed(3)),
      text,
      speaker: bucket[0].speaker ?? defaultSpeaker,
      emphasis: [],
    });
    bucket = [];
  };

  for (const w of words) {
    const candidateLen = bucket.map((b) => b.text).join(' ').length + (bucket.length ? 1 : 0) + w.text.length;
    const speakerChanged = bucket.length > 0 && (w.speaker ?? defaultSpeaker) !== (bucket[0].speaker ?? defaultSpeaker);
    if (bucket.length > 0 && (candidateLen > maxChars || speakerChanged)) {
      flush();
    }
    bucket.push(w);
    if (/[.!?]$/.test(w.text) && bucket.length >= 2) {
      flush();
    }
  }
  flush();

  // Prevent minDuration extension from creating overlaps with the next cue.
  for (let i = 0; i < cues.length - 1; i++) {
    if (cues[i].end > cues[i + 1].start) {
      cues[i].end = Number(Math.max(cues[i].start + 0.2, cues[i + 1].start - 0.02).toFixed(3));
    }
  }
  return cues;
}

/**
 * Distribute measured segment durations across words using syllable weights,
 * then group into readable phrase cues.
 */
export function cuesFromSegments(
  segments: readonly DialogueSegment[],
  opts: {maxCharsPerLine?: number; maxLines?: number; minDurationSec?: number} = {},
): Cue[] {
  const allCues: Cue[] = [];
  for (const seg of segments) {
    const wordsRaw = seg.text.trim().split(/\s+/).filter(Boolean);
    if (wordsRaw.length === 0) continue;
    const weights = wordsRaw.map(syllables);
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    const dur = Math.max(0.2, seg.end - seg.start);
    let cursor = seg.start;
    const words: Word[] = wordsRaw.map((text, idx) => {
      const share = (weights[idx] / totalW) * dur;
      const w: Word = {text, start: cursor, end: cursor + share, speaker: seg.speaker};
      cursor += share;
      return w;
    });
    const cues = cuesFromWords(words, {...opts, defaultSpeaker: seg.speaker});
    for (const c of cues) {
      if (seg.emphasis?.length) {
        c.emphasis = seg.emphasis.filter((e) => c.text.toLowerCase().includes(e.toLowerCase()));
      }
      allCues.push(c);
    }
  }
  return allCues;
}

export interface ValidateCuesOptions {
  minDurationSec?: number;
  maxCps?: number;
  maxCharsPerLine?: number;
  maxLines?: number;
  headlines?: readonly string[];
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

export function validateCues(cues: readonly Cue[], opts: ValidateCuesOptions = {}): CaptionIssue[] {
  const minDur = opts.minDurationSec ?? 0.8;
  const maxCps = opts.maxCps ?? 17;
  const maxCharsPerLine = opts.maxCharsPerLine ?? 32;
  const maxLines = opts.maxLines ?? 2;
  const headlineSet = new Set((opts.headlines ?? []).map(normalize).filter(Boolean));
  const issues: CaptionIssue[] = [];

  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    if (!Number.isFinite(c.start) || !Number.isFinite(c.end) || c.start < 0 || c.end <= c.start || !c.text?.trim()) {
      issues.push({code:'invalid-cue',cueIndex:i,detail:'Blank cue or invalid time range'});
      continue;
    }
    const dur = c.end - c.start;
    if (!c.speaker || !c.speaker.trim()) {
      issues.push({code: 'missing-speaker', cueIndex: i, detail: `Cue ${i} missing speaker`});
    }
    if (dur < minDur - 1e-3) {
      issues.push({code: 'too-short', cueIndex: i, detail: `Duration ${dur.toFixed(2)}s < ${minDur}s`});
    }
    if (dur > 0 && c.text.length / dur > maxCps) {
      issues.push({code: 'high-cps', cueIndex: i, detail: `CPS ${(c.text.length / dur).toFixed(1)} > ${maxCps}`});
    }
    const lines = wrapCaptionLines(c.text, maxCharsPerLine);
    if (lines.length > maxLines || lines.some((l) => l.length > maxCharsPerLine + 4)) {
      issues.push({code: 'too-many-lines', cueIndex: i, detail: `Wrapped into ${lines.length} lines / over length`});
    }
    if (i > 0 && cues[i - 1].end > c.start + 0.005) {
      issues.push({code: 'overlap', cueIndex: i, detail: `Overlaps cue ${i - 1}`});
    }
    if (i > 0 && normalize(cues[i - 1].text) === normalize(c.text)) {
      issues.push({code: 'duplicate-consecutive', cueIndex: i, detail: `Duplicates cue ${i - 1}`});
    }
    if (headlineSet.has(normalize(c.text))) {
      issues.push({code: 'duplicate-headline', cueIndex: i, detail: `Matches on-screen headline`});
    }
  }
  return issues;
}

function fmtSrtTime(sec: number): string {
  const millis = Math.round(Math.max(0, sec)*1000);
  const clamped = millis/1000;
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = Math.floor(clamped % 60);
  const ms = millis % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

export function toSRT(cues: readonly Cue[], maxCharsPerLine = 32): string {
  return cues
    .map((c, idx) => {
      const lines = wrapCaptionLines(c.text, maxCharsPerLine).join('\n');
      return `${idx + 1}\n${fmtSrtTime(c.start)} --> ${fmtSrtTime(c.end)}\n${lines}\n`;
    })
    .join('\n');
}
