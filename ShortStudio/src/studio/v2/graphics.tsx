import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {V2_COLORS, V2_FONTS} from './tokens';

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export const SubjectCutout: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({children, style}) => (
  <div
    style={{
      filter: 'drop-shadow(0 28px 60px rgba(3, 7, 16, 0.85))',
      ...style,
    }}
  >
    {children}
  </div>
);

export const GeometricAccent: React.FC<{
  x: number;
  y: number;
  width?: number;
  height?: number;
  color?: string;
  startFrame?: number;
}> = ({x, y, width = 96, height = 6, color = V2_COLORS.lime, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width * p,
        height,
        borderRadius: height,
        backgroundColor: color,
      }}
    />
  );
};

export const AnimatedCircle: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color?: string;
  strokeWidth?: number;
  startFrame?: number;
  durationFrames?: number;
}> = ({cx, cy, r, color = V2_COLORS.cyan, strokeWidth = 3, startFrame = 0, durationFrames = 28}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const circ = 2 * Math.PI * r;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - p)}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
    </svg>
  );
};

export const PaperTexture: React.FC<{opacity?: number}> = ({opacity = 0.045}) => (
  <svg
    width={1080}
    height={1920}
    style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none', mixBlendMode: 'overlay'}}
  >
    <filter id="v2-paper-noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves={3} stitchTiles="stitch" />
    </filter>
    <rect width={1080} height={1920} filter="url(#v2-paper-noise)" />
  </svg>
);

export const PhotoReveal: React.FC<{
  src: string;
  startFrame?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}> = ({src, startFrame = 0, durationFrames = 22, style}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{overflow: 'hidden', borderRadius: 12, ...style}}>
      <img
        src={src}
        alt=""
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${interpolate(p, [0, 1], [1.08, 1])})`,
          opacity: p,
        }}
      />
    </div>
  );
};

export const ScientificCallout: React.FC<{
  label: string;
  value?: string;
  x: number;
  y: number;
  color?: string;
  startFrame?: number;
}> = ({label, value, x, y, color = V2_COLORS.cyan, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div style={{width: 10, height: 10, borderRadius: 99, backgroundColor: color, boxShadow: `0 0 14px ${color}`}} />
      <div style={{fontFamily: V2_FONTS.mono, fontSize: 34, color, letterSpacing: '0.06em', textTransform: 'uppercase'}}>
        {label}
        {value ? <span style={{color: V2_COLORS.white, marginLeft: 10}}>{value}</span> : null}
      </div>
    </div>
  );
};

export const AnimatedArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  startFrame?: number;
  durationFrames?: number;
}> = ({x1, y1, x2, y2, color = V2_COLORS.lime, startFrame = 0, durationFrames = 20}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cx = x1 + (x2 - x1) * p;
  const cy = y1 + (y2 - y1) * p;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 16;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <line x1={x1} y1={y1} x2={cx} y2={cy} stroke={color} strokeWidth={4} strokeLinecap="round" />
      {p > 0.15 ? (
        <polygon
          points={`${cx},${cy} ${cx - head * Math.cos(angle - 0.45)},${cy - head * Math.sin(angle - 0.45)} ${cx - head * Math.cos(angle + 0.45)},${cy - head * Math.sin(angle + 0.45)}`}
          fill={color}
        />
      ) : null}
    </svg>
  );
};

export const MeasurementLine: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  color?: string;
  startFrame?: number;
}> = ({x1, y1, x2, y2, label, color = V2_COLORS.cyan, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 22;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <line
        x1={x1}
        y1={y1}
        x2={x1 + (x2 - x1) * p}
        y2={y1 + (y2 - y1) * p}
        stroke={color}
        strokeWidth={3}
        strokeDasharray="10 8"
      />
      <circle cx={x1} cy={y1} r={6} fill={color} opacity={p} />
      <circle cx={x2} cy={y2} r={6} fill={color} opacity={p} />
      <text
        x={mx}
        y={my}
        textAnchor="middle"
        fill={color}
        opacity={p}
        fontFamily={V2_FONTS.mono}
        fontSize={34}
        fontWeight={500}
      >
        {label}
      </text>
    </svg>
  );
};

export const ComparisonGraphic: React.FC<{
  leftLabel: string;
  leftValue: string;
  rightLabel: string;
  rightValue: string;
  startFrame?: number;
}> = ({leftLabel, leftValue, rightLabel, rightValue, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 20], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{display: 'flex', gap: 40, opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>
      <div>
        <div style={{fontFamily: V2_FONTS.mono, fontSize: 34, color: V2_COLORS.grey}}>{leftLabel}</div>
        <div style={{fontFamily: V2_FONTS.number, fontWeight: 800, fontSize: 84, color: V2_COLORS.white}}>{leftValue}</div>
      </div>
      <div style={{width: 2, backgroundColor: V2_COLORS.border}} />
      <div>
        <div style={{fontFamily: V2_FONTS.mono, fontSize: 34, color: V2_COLORS.cyan}}>{rightLabel}</div>
        <div style={{fontFamily: V2_FONTS.number, fontWeight: 800, fontSize: 84, color: V2_COLORS.lime}}>{rightValue}</div>
      </div>
    </div>
  );
};

export const LayeredCollage: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({children, style}) => (
  <div style={{position: 'relative', width: '100%', height: '100%', ...style}}>{children}</div>
);
