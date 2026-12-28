import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp, mulberry32, progress} from '../core/easing.ts';
import {freeFall} from '../core/physics.ts';
import {V3_COLORS, V3_FONTS} from '../design/tokens.ts';

/** Moving photograph/plate masked inside oversized display letterforms. */
export const ImageInsideText: React.FC<{
  text: string;
  imageSrc: string;
  fontSize?: number;
  startFrame?: number;
  durationFrames?: number;
  fontFamily?: string;
}> = ({
  text,
  imageSrc,
  fontSize = 188,
  startFrame = 0,
  durationFrames = 60,
  fontFamily = V3_FONTS.dmSans,
}) => {
  const frame = useCurrentFrame();
  const t = progress(frame, startFrame, durationFrames, EASE.linear);
  const src = imageSrc.startsWith('http') || imageSrc.startsWith('data:') ? imageSrc : staticFile(imageSrc);
  const bgPosY = lerp(25, 72, t);
  const bgSize = lerp(120, 148, t);

  return (
    <div
      style={{
        fontFamily,
        fontWeight: 900,
        fontSize,
        lineHeight: 0.92,
        letterSpacing: '-0.04em',
        textTransform: 'uppercase',
        textAlign: 'center',
        backgroundImage: `url("${src}")`,
        backgroundSize: `${bgSize}%`,
        backgroundPosition: `50% ${bgPosY}%`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        filter: 'drop-shadow(0 8px 28px rgba(0,0,0,0.45))',
      }}
    >
      {text}
    </div>
  );
};

/**
 * TextBehindSubject: 3-plane cinematic layering:
 * 1) full-bleed background plate -> 2) oversized headline -> 3) keyed foreground cutout PNG.
 */
export const DepthTypography: React.FC<{
  backgroundSrc: string;
  cutoutSrc?: string;
  headline: React.ReactNode;
  headlineTop?: number;
  cutoutScale?: number;
  cutoutBottom?: number;
  cutoutObjectPosition?: string;
  parallaxShift?: number;
}> = ({
  backgroundSrc,
  cutoutSrc,
  headline,
  headlineTop = 300,
  cutoutScale = 1.0,
  cutoutBottom = 0,
  cutoutObjectPosition = 'center bottom',
  parallaxShift = 28,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  const bgSrc = backgroundSrc.startsWith('http') ? backgroundSrc : staticFile(backgroundSrc);
  const fgSrc = cutoutSrc ? (cutoutSrc.startsWith('http') ? cutoutSrc : staticFile(cutoutSrc)) : null;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: V3_COLORS.obsidian}}>
      {/* Plane 1: Background plate */}
      <Img
        src={bgSrc}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${lerp(1.02, 1.08, t)}) translateY(${lerp(0, -parallaxShift * 0.4, t)}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(5,7,9,0.68) 0%, rgba(5,7,9,0.22) 48%, rgba(5,7,9,0.72) 100%)',
        }}
      />

      {/* Plane 2: Giant display typography behind subject */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 160,
          top: headlineTop,
          transform: `translateY(${lerp(0, -parallaxShift * 0.85, t)}px)`,
          zIndex: 2,
        }}
      >
        {headline}
      </div>

      {/* Plane 3: Foreground keyed subject overlapping typography */}
      {fgSrc && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: cutoutBottom,
            height: '82%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            pointerEvents: 'none',
            zIndex: 3,
            transform: `scale(${cutoutScale * lerp(1.0, 1.045, t)}) translateY(${lerp(0, parallaxShift * 0.3, t)}px)`,
            transformOrigin: '50% 100%',
          }}
        >
          <Img
            src={fgSrc}
            style={{
              maxHeight: '100%',
              maxWidth: '100%',
              objectFit: 'contain',
              objectPosition: cutoutObjectPosition,
              filter: 'drop-shadow(0 18px 42px rgba(0,0,0,0.65))',
            }}
          />
        </div>
      )}
    </div>
  );
};

export const LightSweepTypography: React.FC<{
  text: string;
  startFrame?: number;
  durationFrames?: number;
  fontSize?: number;
  baseColor?: string;
  sweepColor?: string;
}> = ({
  text,
  startFrame = 0,
  durationFrames = 42,
  fontSize = 112,
  baseColor = 'rgba(247, 244, 237, 0.34)',
  sweepColor = V3_COLORS.ivory,
}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, durationFrames, EASE.editorialInOut);
  const pos = lerp(-35, 135, p);
  return (
    <div
      style={{
        fontFamily: V3_FONTS.dmSans,
        fontWeight: 900,
        fontSize,
        lineHeight: 1.02,
        letterSpacing: '-0.03em',
        textAlign: 'center',
        backgroundImage: `linear-gradient(108deg, ${baseColor} ${pos - 22}%, ${sweepColor} ${pos}%, ${V3_COLORS.lime} ${pos + 8}%, ${baseColor} ${pos + 26}%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      }}
    >
      {text}
    </div>
  );
};

export const PerspectiveTypography: React.FC<{
  text: string;
  startFrame?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
}> = ({text, startFrame = 0, durationFrames = 24, fontSize = 104, color = V3_COLORS.ivory}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, durationFrames, EASE.editorialOut);
  return (
    <div style={{perspective: 920, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: V3_FONTS.dmSans,
          fontWeight: 900,
          fontSize,
          lineHeight: 1.02,
          letterSpacing: '-0.03em',
          color,
          textAlign: 'center',
          transform: `rotateX(${lerp(52, 0, p)}deg) rotateY(${lerp(-14, 0, p)}deg) translateZ(${lerp(-140, 0, p)}px)`,
          opacity: Math.min(1, p * 1.4),
          transformStyle: 'preserve-3d',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Per-letter physical drop with deterministic restitution bounces & seeded delays. */
export const GravityTypography: React.FC<{
  text: string;
  startFrame?: number;
  dropHeightPx?: number;
  fontSize?: number;
  color?: string;
  accentColor?: string;
  restitution?: number;
  seed?: number;
}> = ({
  text,
  startFrame = 0,
  dropHeightPx = 220,
  fontSize = 118,
  color = V3_COLORS.ivory,
  accentColor = V3_COLORS.amber,
  restitution = 0.42,
  seed = 17,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const delays = React.useMemo(() => {
    const rng = mulberry32(seed);
    return text.split('').map(() => rng() * 0.22);
  }, [text, seed]);

  const gPx = 1950;
  return (
    <div style={{display: 'flex', justifyContent: 'center', gap: 4}}>
      {text.split('').map((ch, i) => {
        const t = Math.max(0, (frame - startFrame) / fps - delays[i]);
        const tHit = Math.sqrt((2 * dropHeightPx) / gPx);
        let y = -dropHeightPx;
        if (t <= tHit) {
          y = -dropHeightPx + freeFall(t, gPx).distanceM;
        } else {
          let local = t - tHit;
          let vBounce = gPx * tHit * restitution;
          let settled = false;
          for (let b = 0; b < 4; b++) {
            const dur = (2 * vBounce) / gPx;
            if (vBounce < 45) {
              settled = true;
              break;
            }
            if (local <= dur) {
              y = -(vBounce * local - 0.5 * gPx * local * local);
              break;
            }
            local -= dur;
            vBounce *= restitution;
          }
          if (settled || y > 0) y = 0;
        }
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: V3_FONTS.dmSans,
              fontWeight: 900,
              fontSize,
              color: ch === '!' || i === 0 ? accentColor : color,
              transform: `translateY(${y}px)`,
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        );
      })}
    </div>
  );
};

/** Seeded SVG turbulence displacement settling crisply into readable type. */
export const LiquidReveal: React.FC<{
  text: string;
  startFrame?: number;
  durationFrames?: number;
  fontSize?: number;
  color?: string;
  seed?: number;
}> = ({text, startFrame = 0, durationFrames = 32, fontSize = 112, color = V3_COLORS.cyan, seed = 23}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, startFrame, durationFrames, EASE.editorialOut);
  const scale = lerp(42, 0, p);
  const id = `v3-liquid-${seed}`;
  return (
    <div style={{position: 'relative', display: 'inline-block'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id={id}>
            <feTurbulence type="fractalNoise" baseFrequency="0.025 0.055" numOctaves="2" seed={seed} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div
        style={{
          fontFamily: V3_FONTS.fraunces,
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize,
          lineHeight: 1.05,
          color,
          filter: scale > 0.5 ? `url(#${id})` : undefined,
          opacity: Math.min(1, p * 1.8),
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Smoothly interpolates text layout from single-column statement to split/compact card. */
export const MorphingLayout: React.FC<{
  from: React.ReactNode;
  to: React.ReactNode;
  switchFrame: number;
  durationFrames?: number;
}> = ({from, to, switchFrame, durationFrames = 18}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, switchFrame, durationFrames, EASE.editorialInOut);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 1 - p,
          transform: `translateY(${-p * 42}px) scale(${lerp(1, 0.94, p)})`,
        }}
      >
        {from}
      </div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: p,
          transform: `translateY(${(1 - p) * 42}px) scale(${lerp(1.04, 1, p)})`,
        }}
      >
        {to}
      </div>
    </div>
  );
};
