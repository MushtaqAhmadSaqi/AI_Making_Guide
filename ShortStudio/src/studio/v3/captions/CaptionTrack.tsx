import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {type Cue, wrapCaptionLines} from '../core/captions.ts';
import {EASE, progress} from '../core/easing.ts';
import {SAFE} from '../core/layout.ts';
import {V3_COLORS, V3_FONTS} from '../design/tokens.ts';

const SPEAKER_COLORS: Record<string, string> = {
  narrator: V3_COLORS.lime,
  secondary: V3_COLORS.cyan,
  character: V3_COLORS.amber,
  explainer: V3_COLORS.cyan,
  ai: V3_COLORS.coral,
};

export interface SubjectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CaptionTrackProps {
  cues: readonly Cue[];
  position?: 'lower' | 'upper' | 'avoid';
  subjectBox?: SubjectBox;
  fontSize?: number;
  accentColor?: string;
}

/**
 * Phrase-synchronized, speaker-aware captions with gradient scrim (no opaque boxes)
 * and automatic upper/lower placement avoiding the subject box.
 */
export const CaptionTrack: React.FC<CaptionTrackProps> = ({
  cues,
  position = 'lower',
  subjectBox,
  fontSize = 56,
  accentColor = V3_COLORS.lime,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowSec = frame / fps;

  const distinctSpeakers = React.useMemo(
    () => new Set(cues.map((c) => c.speaker)).size,
    [cues],
  );

  const active = cues.find((c) => nowSec >= c.start && nowSec <= c.end);
  if (!active) return null;

  const startFrame = Math.round(active.start * fps);
  const p = progress(frame, startFrame, 7, EASE.editorialOut);

  let band: 'lower' | 'upper' = position === 'upper' ? 'upper' : 'lower';
  if (position === 'avoid' && subjectBox) {
    const subjBottom = subjectBox.y + subjectBox.height;
    band = subjBottom > 1180 ? 'upper' : 'lower';
  }

  const lines = wrapCaptionLines(active.text, 30);
  const spkColor = SPEAKER_COLORS[active.speaker] ?? accentColor;
  const clampedSize = Math.min(68, Math.max(52, fontSize));

  const isEmphasis = (word: string) => {
    const bare = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    return active.emphasis.some((e) => e.toLowerCase().replace(/[^a-z0-9]/g, '') === bare);
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        [band === 'lower' ? 'bottom' : 'top']: 0,
        height: 460,
        pointerEvents: 'none',
        background:
          band === 'lower'
            ? 'linear-gradient(0deg, rgba(5,7,9,0.78) 0%, rgba(5,7,9,0.45) 48%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(5,7,9,0.78) 0%, rgba(5,7,9,0.45) 48%, transparent 100%)',
        zIndex: 50,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: SAFE.xMin,
          width: SAFE.width,
          top: band === 'lower' ? 28 : 230,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 10,
          opacity: Math.min(1, p * 1.4),
          transform: `translateY(${(1 - p) * (band === 'lower' ? 14 : -14)}px)`,
        }}
      >
        {distinctSpeakers >= 2 && (
          <div
            style={{
              fontFamily: V3_FONTS.ibmPlexMono,
              fontSize: 34,
              fontWeight: 500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: spkColor,
            }}
          >
            {active.speaker}
          </div>
        )}
        <div
          style={{
            fontFamily: V3_FONTS.dmSans,
            fontWeight: 600,
            fontSize: clampedSize,
            lineHeight: 1.18,
            letterSpacing: '-0.015em',
            color: V3_COLORS.ivory,
            textShadow: '0 3px 20px rgba(0, 0, 0, 0.72)',
          }}
        >
          {lines.map((line, li) => (
            <div key={li}>
              {line.split(/\s+/).map((word, wi) => {
                const em = isEmphasis(word);
                return (
                  <span
                    key={wi}
                    style={{
                      color: em ? spkColor : V3_COLORS.ivory,
                      fontFamily: em ? V3_FONTS.fraunces : V3_FONTS.dmSans,
                      fontStyle: em ? 'italic' : 'normal',
                      fontWeight: em ? 500 : 600,
                    }}
                  >
                    {word}{' '}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
