import React from 'react';
import {measureText} from '@remotion/layout-utils';
import {useCurrentFrame} from 'remotion';
import {EASE, progress} from '../core/easing.ts';
import {SAFE, TYPE_SCALE} from '../core/layout.ts';
import {fitFontSize} from '../core/textFit.ts';
import {V3_COLORS, V3_FONTS} from '../design/tokens.ts';

interface Token {
  word: string;
  emphasis: boolean;
}

function parseHeadlineMarkup(text: string): Token[] {
  const tokens: Token[] = [];
  const regex = /(\*[^*]+\*|\S+)/g;
  const matches = text.match(regex) ?? [];
  for (const m of matches) {
    if (m.startsWith('*') && m.endsWith('*') && m.length > 2) {
      const inner = m.slice(1, -1).trim().split(/\s+/);
      for (const w of inner) tokens.push({word: w, emphasis: true});
    } else {
      tokens.push({word: m, emphasis: false});
    }
  }
  return tokens;
}

function safeMeasure(text: string, fontSize: number, fontFamily: string, fontWeight: number | string): number {
  try {
    const res = measureText({
      text,
      fontFamily,
      fontSize,
      fontWeight,
      letterSpacing: '-0.025em',
    });
    if (Number.isFinite(res.width) && res.width > 0) return res.width;
  } catch {
    // Deterministic fallback outside loaded canvas context
  }
  return text.length * fontSize * 0.56;
}

export interface EditorialHeadlineProps {
  /** Supports *asterisk* markup for expressive italic accent words. */
  text: string;
  maxWidth?: number;
  maxLines?: number;
  minSize?: number;
  maxSize?: number;
  align?: 'left' | 'center';
  color?: string;
  accentColor?: string;
  displayFont?: string;
  expressiveFont?: string;
  displayWeight?: number;
  startFrame?: number;
  revealFrames?: number;
  staggerFrames?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
}

export const EditorialHeadline: React.FC<EditorialHeadlineProps> = ({
  text,
  maxWidth = SAFE.width,
  maxLines = 2,
  minSize = TYPE_SCALE.heroMin,
  maxSize = TYPE_SCALE.heroMax,
  align = 'left',
  color = V3_COLORS.ivory,
  accentColor = V3_COLORS.lime,
  displayFont = V3_FONTS.dmSans,
  expressiveFont = V3_FONTS.fraunces,
  displayWeight = 900,
  startFrame = 0,
  revealFrames = 14,
  staggerFrames = 4,
  lineHeight = 1.02,
  style,
}) => {
  const frame = useCurrentFrame();
  const tokens = React.useMemo(() => parseHeadlineMarkup(text), [text]);
  const plainText = tokens.map((t) => t.word).join(' ');

  const fit = React.useMemo(
    () =>
      fitFontSize(
        plainText,
        (s, size) => safeMeasure(s, size, displayFont, displayWeight),
        maxWidth,
        maxLines,
        minSize,
        maxSize,
      ),
    [plainText, maxWidth, maxLines, minSize, maxSize, displayFont, displayWeight],
  );

  // Map fitted line strings back to their emphasis tokens in order.
  const structuredLines = React.useMemo(() => {
    let cursor = 0;
    return fit.lines.map((line) => {
      const count = line.split(/\s+/).filter(Boolean).length;
      const slice = tokens.slice(cursor, cursor + count);
      cursor += count;
      return slice;
    });
  }, [fit.lines, tokens]);

  let wordIdx = 0;

  return (
    <div
      style={{
        width: maxWidth,
        textAlign: align,
        fontFamily: displayFont,
        fontSize: fit.fontSize,
        lineHeight,
        letterSpacing: '-0.03em',
        color,
        ...style,
      }}
    >
      {structuredLines.map((line, li) => (
        <div
          key={li}
          style={{
            display: 'flex',
            flexWrap: 'nowrap',
            justifyContent: align === 'center' ? 'center' : 'flex-start',
            columnGap: '0.24em',
            overflow: 'hidden',
            paddingBottom: '0.08em',
          }}
        >
          {line.map((tok, wi) => {
            const local = wordIdx++;
            const p = progress(frame, startFrame + local * staggerFrames, revealFrames, EASE.editorialOut);
            const y = (1 - p) * 105;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  transform: `translateY(${y}%)`,
                  opacity: Math.min(1, p * 1.4),
                  fontFamily: tok.emphasis ? expressiveFont : displayFont,
                  fontStyle: tok.emphasis ? 'italic' : 'normal',
                  fontWeight: tok.emphasis ? 500 : displayWeight,
                  fontSize: tok.emphasis ? fit.fontSize * 1.07 : fit.fontSize,
                  color: tok.emphasis ? accentColor : color,
                  letterSpacing: tok.emphasis ? '-0.015em' : '-0.03em',
                  whiteSpace: 'nowrap',
                }}
              >
                {tok.word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
