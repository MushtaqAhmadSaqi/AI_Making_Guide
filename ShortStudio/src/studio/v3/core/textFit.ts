/**
 * ShortStudio V3 — Deterministic Line Balancing & Font Fitting
 * Accepts an injected `measure` function so it is pure & unit-testable in Node.
 */

export type MeasureFn = (text: string) => number;
export type MeasureAtFn = (text: string, fontSize: number) => number;

export interface BalanceResult {
  lines: string[];
  maxLineWidth: number;
  raggedness: number;
  hasOrphan: boolean;
}

function greedyWrap(words: string[], measure: MeasureFn, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (current && measure(candidate) > maxWidth) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Balances words across up to `maxLines` minimizing raggedness and forbidding
 * a single-word orphan final line when there are >= 3 words.
 */
export function balanceLines(
  words: readonly string[],
  measure: MeasureFn,
  maxWidth: number,
  maxLines = 2,
): BalanceResult {
  const clean = words.map((w) => w.trim()).filter(Boolean);
  if (clean.length === 0) {
    return {lines: [], maxLineWidth: 0, raggedness: 0, hasOrphan: false};
  }
  if (clean.length === 1 || measure(clean.join(' ')) <= maxWidth || maxLines <= 1) {
    const line = clean.join(' ');
    const w = measure(line);
    return {lines: [line], maxLineWidth: w, raggedness: 0, hasOrphan: false};
  }

  let bestLines: string[] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  const search = (startIdx: number, built: string[]) => {
    const remaining = clean.length - startIdx;
    const linesLeft = maxLines - built.length;
    if (linesLeft <= 0) return;

    if (linesLeft === 1) {
      const line = clean.slice(startIdx).join(' ');
      const width = measure(line);
      const overflowPenalty = width > maxWidth ? (width - maxWidth) * 1000 : 0;
      const lines = [...built, line];
      const widths = lines.map((l) => measure(l));
      const maxW = Math.max(...widths);
      const ragged = widths.reduce((sum, lw) => sum + (maxW - lw) * (maxW - lw), 0);
      const lastWordCount = line.split(/\s+/).length;
      const orphanPenalty = clean.length >= 3 && lastWordCount === 1 ? 1e8 : 0;
      const score = ragged + overflowPenalty + orphanPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestLines = lines;
      }
      return;
    }

    for (let end = startIdx + 1; end < clean.length; end++) {
      if (remaining - (end - startIdx) < 1) break;
      const line = clean.slice(startIdx, end).join(' ');
      const width = measure(line);
      if (width > maxWidth * 1.05 && end > startIdx + 1) break;
      search(end, [...built, line]);
    }
  };

  // Fallback greedy when there are too many words for exhaustive search
  const lines =
    clean.length <= 16 && maxLines <= 3
      ? (search(0, []), bestLines ?? greedyWrap(clean, measure, maxWidth))
      : greedyWrap(clean, measure, maxWidth);

  const widths = lines.map((l) => measure(l));
  const maxLineWidth = Math.max(...widths);
  const raggedness = widths.reduce((sum, lw) => sum + (maxLineWidth - lw) * (maxLineWidth - lw), 0);
  const lastWords = lines[lines.length - 1].split(/\s+/).length;
  const hasOrphan = clean.length >= 3 && lines.length >= 2 && lastWords === 1;

  return {lines, maxLineWidth, raggedness, hasOrphan};
}

export interface FitResult {
  fontSize: number;
  lines: string[];
  overflow: boolean;
  maxLineWidth: number;
}

/**
 * Binary-searches the largest font size in [minSize, maxSize] that fits `text`
 * within `maxWidth` and `maxLines` without clipping or orphan words.
 */
export function fitFontSize(
  text: string,
  measureAt: MeasureAtFn,
  maxWidth: number,
  maxLines: number,
  minSize: number,
  maxSize: number,
): FitResult {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return {fontSize: maxSize, lines: [], overflow: false, maxLineWidth: 0};
  }

  let lo = Math.floor(minSize);
  let hi = Math.floor(maxSize);
  let best: FitResult | null = null;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const bal = balanceLines(words, (s) => measureAt(s, mid), maxWidth, maxLines);
    const fits = bal.maxLineWidth <= maxWidth && bal.lines.length <= maxLines;
    if (fits) {
      best = {
        fontSize: mid,
        lines: bal.lines,
        overflow: false,
        maxLineWidth: bal.maxLineWidth,
      };
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (best) return best;
  const bal = balanceLines(words, (s) => measureAt(s, minSize), maxWidth, maxLines);
  return {
    fontSize: minSize,
    lines: bal.lines,
    overflow: bal.maxLineWidth > maxWidth || bal.lines.length > maxLines,
    maxLineWidth: bal.maxLineWidth,
  };
}

export function detectOverflow(lines: readonly string[], measure: MeasureFn, maxWidth: number): boolean {
  return lines.some((l) => measure(l) > maxWidth + 0.5);
}
