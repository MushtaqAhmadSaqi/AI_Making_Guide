import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp, progress} from '../core/easing.ts';
import {TYPE_SCALE} from '../core/layout.ts';
import {V3_COLORS, V3_FONTS} from '../design/tokens.ts';
import {TrackingLabel} from '../typography/KineticText.tsx';

// Re-export verified V2 measurement and countdown components
export {MeasurementLine} from '../../v2/graphics.tsx';
export {RadialCountdown as Countdown} from '../../v2/countdown.tsx';

/**
 * ScaleComparison: true mathematical ratios with mandatory `notToScale` label when exaggerated.
 */
export const ScaleComparison: React.FC<{
  items: readonly {label: string; value: number; unit: string; color?: string}[];
  notToScale?: boolean;
  startFrame?: number;
  durationFrames?: number;
  maxWidth?: number;
}> = ({items, notToScale = false, startFrame = 0, durationFrames = 24, maxWidth = 810}) => {
  const frame = useCurrentFrame();
  const maxVal = Math.max(...items.map((i) => i.value), 1);
  return (
    <div style={{width: maxWidth, display: 'flex', flexDirection: 'column', gap: 28}}>
      {items.map((item, idx) => {
        const p = progress(frame, startFrame + idx * 6, durationFrames, EASE.scientific);
        const pct = Math.max(2, (item.value / maxVal) * 100 * p);
        return (
          <div key={idx} style={{display: 'flex', flexDirection: 'column', gap: 10}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <span style={{fontFamily: V3_FONTS.dmSans, fontWeight: 700, fontSize: 40, color: V3_COLORS.ivory}}>
                {item.label}
              </span>
              <span
                style={{
                  fontFamily: V3_FONTS.ibmPlexMono,
                  fontWeight: 500,
                  fontSize: TYPE_SCALE.monoMin,
                  fontVariantNumeric: 'tabular-nums',
                  color: item.color ?? V3_COLORS.cyan,
                }}
              >
                {item.value.toLocaleString('en-US')} {item.unit}
              </span>
            </div>
            <div style={{width: '100%', height: 22, borderRadius: 11, backgroundColor: 'rgba(247,244,237,0.1)', overflow: 'hidden'}}>
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  borderRadius: 11,
                  backgroundColor: item.color ?? V3_COLORS.cyan,
                }}
              />
            </div>
          </div>
        );
      })}
      {notToScale && (
        <TrackingLabel text="Diagram not to scale" color={V3_COLORS.amber} fontSize={34} startFrame={startFrame + 12} />
      )}
    </div>
  );
};

export const Timeline: React.FC<{
  events: readonly {time: string; label: string; highlight?: boolean}[];
  startFrame?: number;
  maxWidth?: number;
}> = ({events, startFrame = 0, maxWidth = 800}) => {
  const frame = useCurrentFrame();
  const pLine = progress(frame, startFrame, 24, EASE.scientific);
  return (
    <div style={{position: 'relative', width: maxWidth, paddingLeft: 44, display: 'flex', flexDirection: 'column', gap: 36}}>
      <div
        style={{
          position: 'absolute',
          left: 12,
          top: 10,
          bottom: 10,
          width: 4,
          backgroundColor: V3_COLORS.hairline,
          borderRadius: 2,
        }}
      >
        <div
          style={{
            width: '100%',
            height: `${pLine * 100}%`,
            backgroundColor: V3_COLORS.cyan,
            borderRadius: 2,
          }}
        />
      </div>
      {events.map((ev, i) => {
        const p = progress(frame, startFrame + 6 + i * 7, 14, EASE.editorialOut);
        return (
          <div
            key={i}
            style={{
              position: 'relative',
              opacity: p,
              transform: `translateX(${(1 - p) * 20}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -40,
                top: 12,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: ev.highlight ? V3_COLORS.lime : V3_COLORS.cyan,
                border: `4px solid ${V3_COLORS.obsidian}`,
              }}
            />
            <div
              style={{
                fontFamily: V3_FONTS.ibmPlexMono,
                fontSize: TYPE_SCALE.monoMin,
                color: ev.highlight ? V3_COLORS.lime : V3_COLORS.cyan,
                marginBottom: 4,
              }}
            >
              {ev.time}
            </div>
            <div style={{fontFamily: V3_FONTS.dmSans, fontWeight: 700, fontSize: 42, color: V3_COLORS.ivory}}>
              {ev.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const ProgressIndicator: React.FC<{
  accentColor?: string;
  position?: 'top' | 'bottom';
  opacity?: number;
}> = ({accentColor = V3_COLORS.lime, position = 'top', opacity = 0.72}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 160,
        [position]: 176,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(247,244,237,0.16)',
        opacity,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: `${Math.min(100, (frame / Math.max(1, durationInFrames - 1)) * 100)}%`,
          height: '100%',
          backgroundColor: accentColor,
        }}
      />
    </div>
  );
};

export const CrossSection: React.FC<{
  layers: readonly {label: string; depthLabel: string; color: string; heightPx?: number}[];
  startFrame?: number;
  width?: number;
}> = ({layers, startFrame = 0, width = 810}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{width, borderRadius: 16, overflow: 'hidden', border: `2px solid ${V3_COLORS.hairline}`}}>
      {layers.map((layer, idx) => {
        const p = progress(frame, startFrame + idx * 6, 14, EASE.editorialOut);
        return (
          <div
            key={idx}
            style={{
              height: (layer.heightPx ?? 130) * Math.max(0.01, p),
              backgroundColor: layer.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 32px',
              opacity: p,
              borderBottom: idx < layers.length - 1 ? '2px solid rgba(5,7,9,0.4)' : undefined,
            }}
          >
            <span style={{fontFamily: V3_FONTS.dmSans, fontWeight: 800, fontSize: 40, color: V3_COLORS.ivory}}>
              {layer.label}
            </span>
            <span
              style={{
                fontFamily: V3_FONTS.ibmPlexMono,
                fontSize: TYPE_SCALE.monoMin,
                color: V3_COLORS.ivory,
                opacity: 0.88,
              }}
            >
              {layer.depthLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/** Clean leader-line documentary label enforcing >= 34px IBM Plex Mono. */
export const DocumentaryLabel: React.FC<{
  text: string;
  anchorX: number;
  anchorY: number;
  labelX: number;
  labelY: number;
  color?: string;
  startFrame?: number;
}> = ({text, anchorX, anchorY, labelX, labelY, color = V3_COLORS.cyan, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, 16, EASE.scientific);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: p}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line
          x1={anchorX}
          y1={anchorY}
          x2={lerp(anchorX, labelX, p)}
          y2={lerp(anchorY, labelY, p)}
          stroke={color}
          strokeWidth={3}
        />
        <circle cx={anchorX} cy={anchorY} r={8} fill={color} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: Math.max(90, Math.min(labelX + 12, 920 - text.length * 22)),
          top: labelY - 22,
          fontFamily: V3_FONTS.ibmPlexMono,
          fontWeight: 500,
          fontSize: TYPE_SCALE.monoMin,
          color: V3_COLORS.ivory,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          textShadow: '0 2px 12px rgba(5,7,9,0.9)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const FloatingAnnotation: React.FC<{
  text: string;
  x: number;
  y: number;
  color?: string;
  startFrame?: number;
}> = ({text, x, y, color = V3_COLORS.lime, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, 12, EASE.editorialOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        borderLeft: `4px solid ${color}`,
        paddingLeft: 18,
        fontFamily: V3_FONTS.ibmPlexMono,
        fontSize: TYPE_SCALE.monoMin,
        color: V3_COLORS.ivory,
        textShadow: '0 2px 16px rgba(5,7,9,0.9)',
      }}
    >
      {text}
    </div>
  );
};

export const SplitCompare: React.FC<{
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  startFrame?: number;
  durationFrames?: number;
}> = ({beforeSrc, afterSrc, beforeLabel, afterLabel, startFrame = 0, durationFrames = 48}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, durationFrames, EASE.editorialInOut);
  const splitPct = lerp(22, 78, p);
  const resolve = (s: string) => (s.startsWith('http') ? s : staticFile(s));
  return (
    <div style={{position: 'relative', width: 830, height: 920, borderRadius: 18, overflow: 'hidden'}}>
      <Img src={resolve(beforeSrc)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - splitPct}% 0 0)`}}>
        <Img src={resolve(afterSrc)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${splitPct}%`, width: 4, backgroundColor: V3_COLORS.lime}} />
      <div style={{position: 'absolute', left: 24, bottom: 24, fontFamily: V3_FONTS.ibmPlexMono, fontSize: 34, color: V3_COLORS.ivory, textShadow: '0 2px 10px #000'}}>
        {afterLabel}
      </div>
      <div style={{position: 'absolute', right: 24, bottom: 24, fontFamily: V3_FONTS.ibmPlexMono, fontSize: 34, color: V3_COLORS.ivory, textShadow: '0 2px 10px #000'}}>
        {beforeLabel}
      </div>
    </div>
  );
};

export const SplitScreen: React.FC<{
  top: React.ReactNode;
  bottom: React.ReactNode;
  dividerColor?: string;
  ratio?: number;
}> = ({top, bottom, dividerColor = V3_COLORS.lime, ratio = 0.52}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column'}}>
    <div style={{position: 'relative', flex: ratio, overflow: 'hidden'}}>{top}</div>
    <div style={{height: 4, backgroundColor: dividerColor, flexShrink: 0}} />
    <div style={{position: 'relative', flex: 1 - ratio, overflow: 'hidden'}}>{bottom}</div>
  </div>
);

export const PhotoCollage: React.FC<{
  plates: readonly {src: string; x: number; y: number; w: number; h: number; rotateDeg?: number}[];
  startFrame?: number;
}> = ({plates, startFrame = 0}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: 830, height: 960}}>
      {plates.map((pl, idx) => {
        const p = progress(frame, startFrame + idx * 6, 16, EASE.editorialOut);
        const src = pl.src.startsWith('http') ? pl.src : staticFile(pl.src);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: pl.x,
              top: pl.y,
              width: pl.w,
              height: pl.h,
              borderRadius: 12,
              overflow: 'hidden',
              border: `4px solid ${V3_COLORS.ivory}`,
              boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
              opacity: p,
              transform: `translateY(${(1 - p) * 32}px) rotate(${pl.rotateDeg ?? 0}deg)`,
            }}
          >
            <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
    </div>
  );
};

export const MagazineComposition: React.FC<{
  ghostWord: string;
  imageSrc: string;
  headline: React.ReactNode;
  accentColor?: string;
}> = ({ghostWord, imageSrc, headline, accentColor = V3_COLORS.amber}) => {
  const src = imageSrc.startsWith('http') ? imageSrc : staticFile(imageSrc);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: V3_COLORS.obsidian}}>
      {/* Architectural giant ghost glyph behind plate */}
      <div
        style={{
          position: 'absolute',
          left: -40,
          top: 140,
          fontFamily: V3_FONTS.dmSans,
          fontWeight: 900,
          fontSize: 380,
          lineHeight: 0.85,
          letterSpacing: '-0.05em',
          color: 'rgba(247,244,237,0.06)',
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
      >
        {ghostWord}
      </div>
      {/* Accent editorial block */}
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: 390,
          width: 480,
          height: 600,
          backgroundColor: accentColor,
          opacity: 0.9,
          borderRadius: 6,
        }}
      />
      {/* Inset graded photo plate */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 430,
          width: 680,
          height: 620,
          borderRadius: 6,
          overflow: 'hidden',
          boxShadow: '0 28px 72px rgba(0,0,0,0.65)',
        }}
      >
        <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: 96, right: 160, top: 1110}}>{headline}</div>
    </div>
  );
};
