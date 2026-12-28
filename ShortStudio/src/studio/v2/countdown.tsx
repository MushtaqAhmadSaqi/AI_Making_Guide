import React from 'react';
import {V2_FONTS} from './tokens';

export interface RadialCountdownProps {
  integerDisplay: number;
  remainingSec: number;
  progress01: number;
  size?: number;
  accentColor?: string;
  showDecimals?: boolean;
  label?: string;
}

/**
 * Reusable zero-box editorial countdown ring driven strictly by fractional progress.
 */
export const RadialCountdown: React.FC<RadialCountdownProps> = ({
  integerDisplay,
  remainingSec,
  progress01,
  size = 330,
  accentColor = '#F7E44C',
  showDecimals = true,
  label = 'ZERO GRAVITY',
}) => {
  const strokeW = Math.max(6, Math.round(size * 0.024));
  const r = (size - strokeW * 2) / 2;
  const c = 2 * Math.PI * r;
  const dashOffset = c * Math.min(1, Math.max(0, progress01));

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="rgba(5,6,7,0.28)"
          stroke="rgba(197,207,218,0.2)"
          strokeWidth={strokeW}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dashOffset}
        />
      </svg>

      {label ? (
        <div
          style={{
            fontFamily: V2_FONTS.mono,
            fontSize: Math.max(18, Math.round(size * 0.068)),
            letterSpacing: '0.16em',
            color: '#C5CFDA',
            marginBottom: -Math.round(size * 0.04),
            zIndex: 2,
          }}
        >
          {label}
        </div>
      ) : null}

      <div
        style={{
          fontFamily: V2_FONTS.number,
          fontWeight: 900,
          fontSize: Math.round(size * 0.56),
          lineHeight: 0.94,
          letterSpacing: '-0.04em',
          color: accentColor,
          textShadow: '0 8px 34px rgba(5,6,7,0.85)',
          zIndex: 2,
        }}
      >
        {integerDisplay}
      </div>

      {showDecimals ? (
        <div
          style={{
            fontFamily: V2_FONTS.mono,
            fontSize: Math.max(20, Math.round(size * 0.078)),
            color: '#F8F5EC',
            opacity: 0.9,
            letterSpacing: '0.08em',
            marginTop: -Math.round(size * 0.015),
            zIndex: 2,
          }}
        >
          {remainingSec.toFixed(2)} s
        </div>
      ) : null}
    </div>
  );
};
