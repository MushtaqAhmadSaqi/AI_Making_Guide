import React from 'react';
import {V3_COLORS, type GradePreset} from './tokens.ts';

/**
 * 4×5 SVG feColorMatrix presets applied to visual plates ONLY — never to typography.
 */
export const GRADE_MATRICES: Record<GradePreset, string> = {
  neutral: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0',
  moonlight: '0.88 0.04 0.04 0 -0.01  0.02 0.96 0.06 0 -0.005  0.02 0.08 1.12 0 0.02  0 0 0 1 0',
  'golden-hour': '1.12 0.06 0 0 0.02  0.04 1.0 0 0 0.005  0 0 0.82 0 -0.02  0 0 0 1 0',
  'lab-cool': '0.9 0.04 0.04 0 -0.01  0.02 1.0 0.05 0 0  0.04 0.08 1.1 0 0.015  0 0 0 1 0',
  'memory-warm': '1.08 0.08 0.02 0 0.02  0.03 0.98 0.01 0 0.01  0 0.02 0.84 0 -0.01  0 0 0 1 0',
  'suspense-teal': '0.82 0.05 0.03 0 -0.02  0.04 0.98 0.08 0 0  0.02 0.1 1.06 0 0.01  0 0 0 1 0',
};

export const ColorGrade: React.FC<{
  preset?: GradePreset;
  contrast?: number;
  brightness?: number;
  saturation?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({preset = 'neutral', contrast = 1.04, brightness = 0.98, saturation = 1.0, children, style}) => {
  const id = `v3-grade-${preset}`;
  const matrix = GRADE_MATRICES[preset];
  return (
    <div style={{position: 'relative', ...style}}>
      {preset !== 'neutral' && (
        <svg width={0} height={0} style={{position: 'absolute', pointerEvents: 'none'}}>
          <defs>
            <filter id={id} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={matrix} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          width: '100%',
          height: '100%',
          filter: `${preset !== 'neutral' ? `url(#${id}) ` : ''}contrast(${contrast}) brightness(${brightness}) saturate(${saturation})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Subtle warm filmic halation overlay (never washes out frames or flashes white). */
export const Halation: React.FC<{
  color?: string;
  opacity?: number;
  xPct?: number;
  yPct?: number;
  radiusPct?: number;
}> = ({
  color = V3_COLORS.amber,
  opacity = 0.16,
  xPct = 50,
  yPct = 42,
  radiusPct = 48,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      mixBlendMode: 'screen',
      opacity: Math.min(0.35, Math.max(0, opacity)),
      background: `radial-gradient(circle at ${xPct}% ${yPct}%, ${color} 0%, transparent ${radiusPct}%)`,
    }}
  />
);
