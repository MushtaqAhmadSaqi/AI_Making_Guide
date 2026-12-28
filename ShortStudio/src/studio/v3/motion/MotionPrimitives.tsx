import React from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {useCurrentFrame} from 'remotion';
import {lerp, mulberry32, progress} from '../core/easing.ts';
import {MOTION_PRESETS, type MotionPresetName} from '../core/motionPresets.ts';
import {evalCubicBezier, type Point2D} from '../core/motionPath.ts';
import {V3_COLORS} from '../design/tokens.ts';

export function useProgress(startFrame: number, durationFrames: number, preset: MotionPresetName = 'editorial'): number {
  const frame = useCurrentFrame();
  return progress(frame, startFrame, durationFrames, MOTION_PRESETS[preset].ease);
}

export const Reveal: React.FC<{
  children: React.ReactNode;
  preset?: MotionPresetName;
  startFrame?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  style?: React.CSSProperties;
}> = ({children, preset = 'editorial', startFrame = 0, direction = 'up', style}) => {
  const frame = useCurrentFrame();
  const cfg = MOTION_PRESETS[preset];
  const p = progress(frame, startFrame, cfg.entryFrames, cfg.ease);
  const offset = (1 - p) * cfg.magnitudePx;
  const tx = direction === 'left' ? offset : direction === 'right' ? -offset : 0;
  const ty = direction === 'up' ? offset : direction === 'down' ? -offset : 0;
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.4),
        transform: `translate(${tx}px, ${ty}px) scale(${lerp(cfg.scaleFrom, 1, p)})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface ParallaxLayer {
  depth: number; // 0 = locked, 1 = full shift
  content: React.ReactNode;
}

export const ParallaxStack: React.FC<{
  layers: readonly ParallaxLayer[];
  shiftX?: number;
  shiftY?: number;
  durationFrames?: number;
}> = ({layers, shiftX = 0, shiftY = -48, durationFrames = 120}) => {
  const frame = useCurrentFrame();
  const t = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {layers.map((layer, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${lerp(0, shiftX * layer.depth, t)}px, ${lerp(0, shiftY * layer.depth, t)}px)`,
          }}
        >
          {layer.content}
        </div>
      ))}
    </div>
  );
};

export const MotionPath: React.FC<{
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  startFrame?: number;
  durationFrames?: number;
  orient?: boolean;
  showGuide?: boolean;
  guideColor?: string;
  children: React.ReactNode;
}> = ({
  p0,
  p1,
  p2,
  p3,
  startFrame = 0,
  durationFrames = 60,
  orient = false,
  showGuide = false,
  guideColor = 'rgba(156, 228, 250, 0.35)',
  children,
}) => {
  const frame = useCurrentFrame();
  const t = progress(frame, startFrame, durationFrames, MOTION_PRESETS.scientific.ease);
  const sample = evalCubicBezier(p0, p1, p2, p3, t);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {showGuide && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path
            d={`M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`}
            fill="none"
            stroke={guideColor}
            strokeWidth={3}
            strokeDasharray="10 10"
          />
        </svg>
      )}
      <div
        style={{
          position: 'absolute',
          left: sample.x,
          top: sample.y,
          transform: `translate(-50%, -50%) rotate(${orient ? sample.angleDeg : 0}deg)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * Deterministic seeded particle system (rain droplets, dust, sparks)
 * with `freezeAtFrame` support for time-pause storytelling.
 */
export const ParticleField: React.FC<{
  count?: number;
  seed?: number;
  mode?: 'rain' | 'dust' | 'sparks';
  color?: string;
  speed?: number;
  freezeAtFrame?: number;
  opacity?: number;
  width?: number;
  height?: number;
}> = ({
  count = 110,
  seed = 2027,
  mode = 'rain',
  color = V3_COLORS.ivory,
  speed = 1,
  freezeAtFrame,
  opacity = 0.72,
  width = 1080,
  height = 1920,
}) => {
  const frame = useCurrentFrame();
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const effectiveFrame = freezeAtFrame !== undefined ? Math.min(frame, freezeAtFrame) : frame;

  const particles = React.useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({length: count}, () => ({
      x: rng() * width,
      y: rng() * height,
      vy: mode === 'rain' ? 22 + rng() * 26 : mode === 'sparks' ? -(1.8 + rng() * 4.2) : 0.4 + rng() * 1.4,
      vx: mode === 'rain' ? -2.2 + rng() * 1.1 : (rng() - 0.5) * 1.2,
      size: mode === 'rain' ? 2 + rng() * 3.4 : 1.5 + rng() * 4.5,
      streak: mode === 'rain' ? 24 + rng() * 48 : 0,
      alpha: 0.25 + rng() * 0.7,
      depth: 0.45 + rng() * 0.85,
    }));
  }, [count, seed, mode, width, height]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const frozen = freezeAtFrame !== undefined && frame >= freezeAtFrame;
    for (const p of particles) {
      const px = ((p.x + p.vx * effectiveFrame * speed * p.depth) % width + width) % width;
      const py = ((p.y + p.vy * effectiveFrame * speed * p.depth) % height + height) % height;
      ctx.globalAlpha = p.alpha * opacity;

      if (mode === 'rain') {
        if (frozen) {
          // Suspended glistening droplets when time pauses
          const r = p.size * (1.2 + p.depth * 0.6);
          const grad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.55, color);
          grad.addColorStop(1, 'rgba(156, 228, 250, 0.15)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(px, py, r * 0.78, r * 1.25, -0.06, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.2, p.size * 0.55);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + p.vx * 1.1, py + p.streak * p.depth);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, p.size * p.depth, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }, [effectiveFrame, frame, freezeAtFrame, particles, mode, color, opacity, speed, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}
    />
  );
};

/** Opt-in wrapper for Remotion camera motion blur on energetic sweeps. */
export const MotionBlurWrap: React.FC<{
  enabled?: boolean;
  shutterAngle?: number;
  samples?: number;
  children: React.ReactNode;
}> = ({enabled = true, shutterAngle = 120, samples = 4, children}) => {
  if (!enabled) return <>{children}</>;
  return (
    <CameraMotionBlur shutterAngle={shutterAngle} samples={samples}>
      {children}
    </CameraMotionBlur>
  );
};
