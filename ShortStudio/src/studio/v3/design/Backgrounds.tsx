import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {lerp, mulberry32} from '../core/easing.ts';
import {V3_COLORS, type GradePreset} from './tokens.ts';
import {ColorGrade} from './Grade.tsx';

export type BackgroundVariant = 'obsidian-atmosphere' | 'midnight-gradient' | 'image-plate' | 'light-field';

export interface DynamicBackgroundProps {
  variant?: BackgroundVariant;
  accent?: string;
  secondary?: string;
  imageSrc?: string;
  imagePosition?: string;
  grade?: GradePreset;
  kenBurnsFrom?: number;
  kenBurnsTo?: number;
  panX?: number;
  panY?: number;
  scrim?: 'none' | 'top' | 'bottom' | 'both' | 'full-soft';
  grainOpacity?: number;
  vignetteOpacity?: number;
  children?: React.ReactNode;
}

export const Vignette: React.FC<{opacity?: number; color?: string}> = ({
  opacity = 0.55,
  color = V3_COLORS.obsidian,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 78% 72% at 50% 46%, transparent 38%, ${color} 100%)`,
      opacity,
    }}
  />
);

export const FilmGrain: React.FC<{opacity?: number; seed?: number; animate?: boolean}> = ({
  opacity = 0.055,
  seed = 71,
  animate = false,
}) => {
  const frame = useCurrentFrame();
  const s = animate ? seed + Math.floor(frame / 2) : seed;
  return (
    <svg
      width={1080}
      height={1920}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity, mixBlendMode: 'overlay'}}
    >
      <filter id={`v3-grain-${s}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed={s} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#v3-grain-${s})`} />
    </svg>
  );
};

export const DynamicBackground: React.FC<DynamicBackgroundProps> = ({
  variant = 'midnight-gradient',
  accent = V3_COLORS.cyan,
  secondary = V3_COLORS.amber,
  imageSrc,
  imagePosition = 'center center',
  grade = 'neutral',
  kenBurnsFrom = 1.0,
  kenBurnsTo = 1.06,
  panX = 0,
  panY = 0,
  scrim = 'both',
  grainOpacity = 0.05,
  vignetteOpacity = 0.45,
  children,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const scale = lerp(kenBurnsFrom, kenBurnsTo, t);
  const tx = lerp(0, panX, t);
  const ty = lerp(0, panY, t);

  const dots = React.useMemo(() => {
    const rng = mulberry32(4049);
    return Array.from({length: 18}, () => ({
      x: rng() * 1080,
      y: rng() * 1920,
      r: 220 + rng() * 340,
      speed: 0.004 + rng() * 0.006,
      phase: rng() * Math.PI * 2,
      isAccent: rng() > 0.45,
    }));
  }, []);

  const renderScrim = () => {
    if (scrim === 'none') return null;
    if (scrim === 'top') {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(5,7,9,0.82) 0%, rgba(5,7,9,0.34) 36%, transparent 62%)',
            pointerEvents: 'none',
          }}
        />
      );
    }
    if (scrim === 'bottom') {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(0deg, rgba(5,7,9,0.86) 0%, rgba(5,7,9,0.42) 34%, transparent 62%)',
            pointerEvents: 'none',
          }}
        />
      );
    }
    if (scrim === 'full-soft') {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(5,7,9,0.42)',
            pointerEvents: 'none',
          }}
        />
      );
    }
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(5,7,9,0.78) 0%, rgba(5,7,9,0.18) 32%, rgba(5,7,9,0.16) 64%, rgba(5,7,9,0.86) 100%)',
          pointerEvents: 'none',
        }}
      />
    );
  };

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: V3_COLORS.obsidian}}>
      {variant === 'image-plate' && imageSrc && (
        <ColorGrade preset={grade} style={{position: 'absolute', inset: 0}}>
          <Img
            src={imageSrc.startsWith('http') || imageSrc.startsWith('data:') ? imageSrc : staticFile(imageSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: imagePosition,
              transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
              transformOrigin: '50% 48%',
            }}
          />
        </ColorGrade>
      )}

      {variant === 'obsidian-atmosphere' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse 95% 75% at 50% 34%, ${V3_COLORS.midnight} 0%, ${V3_COLORS.obsidian} 74%)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle 520px at ${52 + Math.sin(frame * 0.012) * 8}% ${32 + Math.cos(frame * 0.01) * 5}%, ${accent}24 0%, transparent 72%)`,
            }}
          />
        </div>
      )}

      {variant === 'midnight-gradient' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(162deg, ${V3_COLORS.midnight} 0%, #0A182B 44%, ${V3_COLORS.obsidian} 100%)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle 640px at 78% 18%, ${accent}22 0%, transparent 70%), radial-gradient(circle 560px at 18% 82%, ${secondary}1A 0%, transparent 72%)`,
            }}
          />
        </div>
      )}

      {variant === 'light-field' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(170deg, ${V3_COLORS.midnight} 0%, ${V3_COLORS.obsidian} 100%)`,
          }}
        >
          {dots.slice(0, 6).map((d, idx) => {
            const dx = Math.sin(frame * d.speed + d.phase) * 42;
            const dy = Math.cos(frame * d.speed * 0.8 + d.phase) * 34;
            const col = d.isAccent ? accent : secondary;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: d.x + dx - d.r,
                  top: d.y + dy - d.r,
                  width: d.r * 2,
                  height: d.r * 2,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${col}1F 0%, transparent 70%)`,
                }}
              />
            );
          })}
        </div>
      )}

      {renderScrim()}
      {vignetteOpacity > 0 && <Vignette opacity={vignetteOpacity} />}
      {grainOpacity > 0 && <FilmGrain opacity={grainOpacity} />}
      {children}
    </div>
  );
};
