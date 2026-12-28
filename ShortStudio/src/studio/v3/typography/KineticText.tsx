import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp, progress} from '../core/easing.ts';
import {TYPE_SCALE} from '../core/layout.ts';
import {freeFall} from '../core/physics.ts';
import {V3_COLORS, V3_FONTS} from '../design/tokens.ts';
import {EditorialHeadline} from './EditorialHeadline.tsx';

export const MaskedWordReveal: React.FC<{
  words: readonly string[];
  startFrame?: number;
  staggerFrames?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  accentIndices?: readonly number[];
  accentColor?: string;
  fontFamily?: string;
  fontWeight?: number;
  align?: 'left' | 'center';
}> = ({
  words,
  startFrame = 0,
  staggerFrames = 4,
  durationFrames = 14,
  fontSize = 96,
  color = V3_COLORS.ivory,
  accentIndices = [],
  accentColor = V3_COLORS.lime,
  fontFamily = V3_FONTS.dmSans,
  fontWeight = 800,
  align = 'left',
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: '0.18em 0.26em',
        fontFamily,
        fontSize,
        fontWeight,
        lineHeight: 1.04,
        letterSpacing: '-0.03em',
      }}
    >
      {words.map((w, i) => {
        const p = progress(frame, startFrame + i * staggerFrames, durationFrames, EASE.power4Out);
        const isAccent = accentIndices.includes(i);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.06em'}}>
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - p) * 108}%)`,
                opacity: Math.min(1, p * 1.6),
                color: isAccent ? accentColor : color,
                fontFamily: isAccent ? V3_FONTS.fraunces : fontFamily,
                fontStyle: isAccent ? 'italic' : 'normal',
                fontWeight: isAccent ? 500 : fontWeight,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export interface AnimatedNumberProps {
  from?: number;
  to: number;
  startFrame?: number;
  durationFrames?: number;
  decimals?: number;
  unit?: string;
  prefix?: string;
  fontSize?: number;
  color?: string;
  unitColor?: string;
  separator?: boolean;
  align?: 'left' | 'center';
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  from = 0,
  to,
  startFrame = 0,
  durationFrames = 36,
  decimals = 0,
  unit = '',
  prefix = '',
  fontSize = 210,
  color = V3_COLORS.lime,
  unitColor = V3_COLORS.ivory,
  separator = true,
  align = 'center',
}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, durationFrames, EASE.editorialOut);
  const val = lerp(from, to, p);
  const formatted = separator
    ? val.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : val.toFixed(decimals);
  const entry = progress(frame, startFrame, 12, EASE.editorialOut);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        transform: `translateY(${(1 - entry) * 26}px) scale(${lerp(0.96, 1, entry)})`,
        opacity: Math.min(1, entry * 1.5),
      }}
    >
      <div
        style={{
          fontFamily: V3_FONTS.inter,
          fontWeight: 900,
          fontSize: Math.min(TYPE_SCALE.numberMax, Math.max(TYPE_SCALE.numberMin, fontSize)),
          lineHeight: 0.94,
          letterSpacing: '-0.045em',
          fontVariantNumeric: 'tabular-nums',
          color,
        }}
      >
        {prefix}
        {formatted}
      </div>
      {unit && (
        <div
          style={{
            marginTop: 14,
            fontFamily: V3_FONTS.ibmPlexMono,
            fontWeight: 500,
            fontSize: Math.max(TYPE_SCALE.monoMin, Math.round(fontSize * 0.2)),
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: unitColor,
          }}
        >
          {unit}
        </div>
      )}
    </div>
  );
};

export const AnimatedFraction: React.FC<{
  numerator: string;
  denominator: string;
  label?: string;
  startFrame?: number;
  fontSize?: number;
  color?: string;
  accentColor?: string;
}> = ({
  numerator,
  denominator,
  label,
  startFrame = 0,
  fontSize = 112,
  color = V3_COLORS.ivory,
  accentColor = V3_COLORS.cyan,
}) => {
  const frame = useCurrentFrame();
  const pNum = progress(frame, startFrame, 14, EASE.editorialOut);
  const pBar = progress(frame, startFrame + 6, 14, EASE.power4Out);
  const pDen = progress(frame, startFrame + 12, 14, EASE.editorialOut);
  return (
    <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
      {label && (
        <TrackingLabel text={label} color={accentColor} startFrame={startFrame} style={{marginBottom: 8}} />
      )}
      <div
        style={{
          fontFamily: V3_FONTS.inter,
          fontWeight: 900,
          fontSize,
          lineHeight: 1,
          color,
          opacity: pNum,
          transform: `translateY(${(1 - pNum) * 20}px)`,
        }}
      >
        {numerator}
      </div>
      <div
        style={{
          width: Math.max(200, Math.max(numerator.length, denominator.length) * fontSize * 0.62),
          height: 8,
          borderRadius: 4,
          backgroundColor: accentColor,
          transform: `scaleX(${pBar})`,
          transformOrigin: '50% 50%',
        }}
      />
      <div
        style={{
          fontFamily: V3_FONTS.inter,
          fontWeight: 900,
          fontSize,
          lineHeight: 1,
          color: accentColor,
          opacity: pDen,
          transform: `translateY(${(1 - pDen) * -18}px)`,
        }}
      >
        {denominator}
      </div>
    </div>
  );
};

/** Technical mono label enforcing hard 34px mobile-readability minimum. */
export const TrackingLabel: React.FC<{
  text: string;
  color?: string;
  fontSize?: number;
  startFrame?: number;
  uppercase?: boolean;
  fontFamily?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  color = V3_COLORS.cyan,
  fontSize = 34,
  startFrame = 0,
  uppercase = true,
  fontFamily = V3_FONTS.ibmPlexMono,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, 12, EASE.scientific);
  const clampedSize = Math.max(TYPE_SCALE.monoMin, fontSize);
  return (
    <div
      style={{
        fontFamily,
        fontWeight: 500,
        fontSize: clampedSize,
        letterSpacing: `${lerp(0.18, 0.08, p)}em`,
        textTransform: uppercase ? 'uppercase' : 'none',
        color,
        opacity: p,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const CinematicTitle: React.FC<{
  eyebrow?: string;
  headline: string;
  subtitle?: string;
  accentColor?: string;
  align?: 'left' | 'center';
  startFrame?: number;
}> = ({eyebrow, headline, subtitle, accentColor = V3_COLORS.lime, align = 'left', startFrame = 0}) => {
  const frame = useCurrentFrame();
  const pSub = progress(frame, startFrame + 14, 14, EASE.editorialOut);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', gap: 20}}>
      {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} startFrame={startFrame} />}
      <EditorialHeadline
        text={headline}
        accentColor={accentColor}
        align={align}
        startFrame={startFrame + 3}
      />
      {subtitle && (
        <div
          style={{
            fontFamily: V3_FONTS.dmSans,
            fontWeight: 500,
            fontSize: 44,
            lineHeight: 1.25,
            color: V3_COLORS.muted,
            textAlign: align,
            maxWidth: 780,
            opacity: pSub,
            transform: `translateY(${(1 - pSub) * 16}px)`,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};

export const EditorialEndFrame: React.FC<{
  question: string;
  source?: string;
  accentColor?: string;
  startFrame?: number;
}> = ({question, source, accentColor = V3_COLORS.lime, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const pRule = progress(frame, startFrame + 8, 18, EASE.editorialOut);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 32,
      }}
    >
      <div
        style={{
          width: 120 * pRule,
          height: 4,
          backgroundColor: accentColor,
          borderRadius: 2,
        }}
      />
      <EditorialHeadline
        text={question}
        align="center"
        maxLines={3}
        minSize={84}
        maxSize={118}
        accentColor={accentColor}
        startFrame={startFrame}
      />
      {source && (
        <TrackingLabel
          text={source}
          color={V3_COLORS.subtle}
          fontSize={34}
          startFrame={startFrame + 16}
        />
      )}
    </div>
  );
};

export type SemanticWordMode = 'fall' | 'distance' | 'gravity' | 'disappear' | 'time';

export const SemanticWord: React.FC<{
  word: string;
  mode: SemanticWordMode;
  startFrame?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  accentColor?: string;
}> = ({
  word,
  mode,
  startFrame = 0,
  durationFrames = 45,
  fontSize = 128,
  color = V3_COLORS.ivory,
  accentColor = V3_COLORS.lime,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const elapsed = Math.max(0, frame - startFrame);
  const tSec = elapsed / fps;
  const p = progress(frame, startFrame, durationFrames, EASE.editorialOut);

  if (mode === 'distance') {
    const tracking = lerp(-0.02, 0.42, p);
    return (
      <div
        style={{
          fontFamily: V3_FONTS.dmSans,
          fontWeight: 900,
          fontSize,
          color,
          letterSpacing: `${tracking}em`,
          textTransform: 'uppercase',
          textAlign: 'center',
          opacity: lerp(1, 0.72, p),
        }}
      >
        {word}
      </div>
    );
  }

  if (mode === 'disappear') {
    const wipe = lerp(0, 100, progress(frame, startFrame, durationFrames, EASE.editorialInOut));
    return (
      <div
        style={{
          fontFamily: V3_FONTS.fraunces,
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize,
          color,
          clipPath: `inset(0 ${wipe}% 0 0)`,
          opacity: lerp(1, 0.15, p),
        }}
      >
        {word}
      </div>
    );
  }

  if (mode === 'time') {
    const secs = tSec.toFixed(2);
    return (
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
        <div
          style={{
            fontFamily: V3_FONTS.dmSans,
            fontWeight: 900,
            fontSize,
            color,
            letterSpacing: '-0.03em',
          }}
        >
          {word}
        </div>
        <div
          style={{
            fontFamily: V3_FONTS.ibmPlexMono,
            fontSize: 44,
            fontVariantNumeric: 'tabular-nums',
            color: accentColor,
          }}
        >
          T+{secs}s
        </div>
      </div>
    );
  }

  // 'fall' or 'gravity': real gravitational acceleration y = 0.5 * g * t^2
  const fallPx = Math.min(360, freeFall(tSec, 9.81).distanceM * 160);
  const scaleY = mode === 'gravity' ? lerp(1, 1.08, Math.min(1, fallPx / 320)) : 1;
  return (
    <div style={{display: 'flex', gap: 4, justifyContent: 'center'}}>
      {word.split('').map((ch, idx) => {
        const delaySec = idx * 0.055;
        const dt = Math.max(0, tSec - delaySec);
        const y = Math.min(320, freeFall(dt, 9.81).distanceM * 175);
        const rot = mode === 'fall' ? (idx % 2 === 0 ? 1 : -1) * Math.min(14, dt * 16) : 0;
        return (
          <span
            key={idx}
            style={{
              display: 'inline-block',
              fontFamily: V3_FONTS.dmSans,
              fontWeight: 900,
              fontSize,
              color: idx === 0 ? accentColor : color,
              transform: `translateY(${y}px) rotate(${rot}deg) scaleY(${scaleY})`,
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        );
      })}
    </div>
  );
};
