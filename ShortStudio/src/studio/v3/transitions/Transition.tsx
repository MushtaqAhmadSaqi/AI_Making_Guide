import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE, lerp, loopMatch, progress} from '../core/easing.ts';
import {type TransitionId} from '../core/transitionGuide.ts';
import {V3_COLORS} from '../design/tokens.ts';

export interface TransitionAnchor {
  x: number;
  y: number;
  r?: number;
}

export interface TransitionProps {
  type: Exclude<TransitionId, 'j-cut' | 'l-cut' | 'three-d-camera' | 'seamless-loop'>;
  from: React.ReactNode;
  to: React.ReactNode;
  startFrame?: number;
  durationInFrames?: number;
  anchor?: TransitionAnchor;
  direction?: 'left' | 'right' | 'up' | 'down';
  /** Optional hero word used by `typography-through`. */
  bridgeWord?: string;
}

/**
 * Motivated cinematic transition engine.
 * Enforces opaque stage ground, zero white flashes (light-bloom <= 0.35),
 * and velocity-matched mirrored power4 eases.
 */
export const Transition: React.FC<TransitionProps> = ({
  type,
  from,
  to,
  startFrame = 0,
  durationInFrames = 14,
  anchor = {x: 540, y: 960, r: 160},
  direction = 'left',
  bridgeWord = 'NOW',
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) {
    return <div style={{position: 'absolute', inset: 0, backgroundColor: V3_COLORS.obsidian}}>{from}</div>;
  }
  if (type === 'hard-cut' || frame >= startFrame + durationInFrames) {
    return <div style={{position: 'absolute', inset: 0, backgroundColor: V3_COLORS.obsidian}}>{to}</div>;
  }

  const raw = Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationInFrames)));
  const p = progress(frame, startFrame, durationInFrames, EASE.editorialInOut);
  const pIn = progress(frame, startFrame, Math.round(durationInFrames * 0.55), EASE.power4In);
  const pOut = progress(
    frame,
    startFrame + Math.round(durationInFrames * 0.45),
    Math.round(durationInFrames * 0.55),
    EASE.power4Out,
  );

  const stageStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    backgroundColor: V3_COLORS.obsidian,
  };

  if (type === 'atmospheric-dissolve' || type === 'color-match') {
    return (
      <div style={stageStyle}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p, transform: `scale(${lerp(1, 1.03, p)})`}}>
          {from}
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: p, transform: `scale(${lerp(1.03, 1, p)})`}}>
          {to}
        </div>
        {type === 'color-match' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: V3_COLORS.cyan,
              opacity: Math.sin(raw * Math.PI) * 0.14,
              mixBlendMode: 'screen',
            }}
          />
        )}
      </div>
    );
  }

  if (type === 'push-through') {
    const ox = `${(anchor.x / 1080) * 100}%`;
    const oy = `${(anchor.y / 1920) * 100}%`;
    return (
      <div style={stageStyle}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${ox} ${oy}`,
            transform: `scale(${lerp(1, 2.6, pIn)})`,
            opacity: 1 - pIn * 0.85,
          }}
        >
          {from}
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${ox} ${oy}`,
            transform: `scale(${lerp(0.72, 1, pOut)})`,
            opacity: pOut,
          }}
        >
          {to}
        </div>
      </div>
    );
  }

  if (type === 'shape-match' || type === 'subject-mask') {
    const startR = anchor.r ?? 130;
    const endR = 1350;
    const r = lerp(startR, endR, progress(frame, startFrame, durationInFrames, EASE.power4In));
    return (
      <div style={stageStyle}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.06, p)})`}}>{from}</div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `circle(${r}px at ${anchor.x}px ${anchor.y}px)`,
            transform: `scale(${lerp(1.12, 1.0, p)})`,
            transformOrigin: `${anchor.x}px ${anchor.y}px`,
          }}
        >
          {to}
        </div>
        {type === 'shape-match' && (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
            <circle
              cx={anchor.x}
              cy={anchor.y}
              r={r}
              fill="none"
              stroke={V3_COLORS.cyan}
              strokeWidth={3}
              opacity={(1 - p) * 0.7}
            />
          </svg>
        )}
      </div>
    );
  }

  if (type === 'motion-match') {
    // Partial travel (~12% of frame) with mirrored power4 eases
    const dist = direction === 'left' || direction === 'right' ? 130 : 230;
    const sign = direction === 'left' || direction === 'up' ? -1 : 1;
    const axis = direction === 'left' || direction === 'right' ? 'X' : 'Y';
    return (
      <div style={stageStyle}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate${axis}(${sign * dist * pIn}px)`,
            opacity: 1 - pIn,
            filter: `blur(${pIn * 14}px)`,
          }}
        >
          {from}
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate${axis}(${-sign * dist * (1 - pOut)}px)`,
            opacity: pOut,
            filter: `blur(${(1 - pOut) * 14}px)`,
          }}
        >
          {to}
        </div>
      </div>
    );
  }

  if (type === 'foreground-wipe' || type === 'shadow-sweep') {
    const edge = lerp(-20, 120, p);
    return (
      <div style={stageStyle}>
        <div style={{position: 'absolute', inset: 0}}>{from}</div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${Math.max(0, 100 - edge)}% 0 0)`,
          }}
        >
          {to}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${edge - 12}%`,
            width: type === 'shadow-sweep' ? '26%' : '14%',
            background:
              type === 'shadow-sweep'
                ? 'linear-gradient(90deg, transparent 0%, rgba(5,7,9,0.92) 50%, transparent 100%)'
                : `linear-gradient(90deg, transparent 0%, ${V3_COLORS.obsidian} 45%, ${V3_COLORS.obsidian} 55%, transparent 100%)`,
            pointerEvents: 'none',
          }}
        />
      </div>
    );
  }

  if (type === 'focus-rack') {
    return (
      <div style={stageStyle}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p, filter: `blur(${p * 20}px)`}}>{from}</div>
        <div style={{position: 'absolute', inset: 0, opacity: p, filter: `blur(${(1 - p) * 20}px)`}}>{to}</div>
      </div>
    );
  }

  if (type === 'light-bloom') {
    // Controlled warm amber bloom, strictly capped <= 0.35 opacity (never a white flash)
    const bloom = Math.sin(raw * Math.PI) * 0.35;
    return (
      <div style={stageStyle}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p}}>{from}</div>
        <div style={{position: 'absolute', inset: 0, opacity: p}}>{to}</div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(circle at 50% 44%, ${V3_COLORS.amber} 0%, transparent 72%)`,
            opacity: bloom,
            mixBlendMode: 'screen',
          }}
        />
      </div>
    );
  }

  if (type === 'typography-through') {
    const scale = lerp(0.9, 12, pIn);
    return (
      <div style={stageStyle}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p}}>{from}</div>
        <div style={{position: 'absolute', inset: 0, opacity: p, transform: `scale(${lerp(1.12, 1, p)})`}}>{to}</div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            opacity: (1 - p) * 0.95,
            fontFamily: '"DM Sans", sans-serif',
            fontWeight: 900,
            fontSize: 168,
            letterSpacing: '-0.04em',
            color: V3_COLORS.ivory,
            transform: `scale(${scale})`,
          }}
        >
          {bridgeWord}
        </div>
      </div>
    );
  }

  if (type === 'time-jump') {
    // Brief hold + chromatic pulse + crisp cut at midpoint
    const showTo = raw >= 0.5;
    const pulse = Math.abs(raw - 0.5) < 0.14 ? 1 - Math.abs(raw - 0.5) / 0.14 : 0;
    return (
      <div style={stageStyle}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${1 + pulse * 0.035})`,
            filter: pulse > 0.1 ? `contrast(${1 + pulse * 0.25})` : undefined,
          }}
        >
          {showTo ? to : from}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            height: 2,
            backgroundColor: V3_COLORS.lime,
            opacity: pulse * 0.75,
            pointerEvents: 'none',
          }}
        />
      </div>
    );
  }

  // diagram-morph fallback clean cross-scale
  return (
    <div style={stageStyle}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - p, transform: `scale(${lerp(1, 0.94, p)})`}}>
        {from}
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: p, transform: `scale(${lerp(1.06, 1, p)})`}}>
        {to}
      </div>
    </div>
  );
};

export const SeamlessLoopCrossfade: React.FC<{
  openingFrame: React.ReactNode;
  totalFrames: number;
  tailFrames?: number;
}> = ({openingFrame, totalFrames, tailFrames = 14}) => {
  const frame = useCurrentFrame();
  const alpha = loopMatch(frame, totalFrames, tailFrames);
  if (alpha <= 0.001) return null;
  return <div style={{position: 'absolute', inset: 0, opacity: alpha, pointerEvents: 'none'}}>{openingFrame}</div>;
};
