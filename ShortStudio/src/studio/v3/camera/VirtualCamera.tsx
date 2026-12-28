import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp, progress, valueNoise1D, type EaseFn} from '../core/easing.ts';

export type CameraShotPreset =
  | 'still'
  | 'slowDolly'
  | 'pushThrough'
  | 'establishing'
  | 'macro'
  | 'lowAngle'
  | 'topDown'
  | 'longLens'
  | 'rackFocus'
  | 'tracking'
  | 'overShoulder'
  | 'environmentalReveal';

export interface CameraKeyframe {
  frame: number;
  x?: number;
  y?: number;
  zoom?: number;
  rotateDeg?: number;
  focusBlurPx?: number;
  ease?: EaseFn;
}

const SHOT_PRESET_KEYFRAMES = (preset: CameraShotPreset, duration: number): CameraKeyframe[] => {
  switch (preset) {
    case 'still':
      return [{frame: 0, x: 0, y: 0, zoom: 1}, {frame: duration, x: 0, y: 0, zoom: 1}];
    case 'slowDolly':
      return [
        {frame: 0, zoom: 1.0, y: 0},
        {frame: duration, zoom: 1.07, y: -16, ease: EASE.gentle},
      ];
    case 'pushThrough':
      return [
        {frame: 0, zoom: 1.0},
        {frame: duration, zoom: 1.38, ease: EASE.power4In},
      ];
    case 'establishing':
      return [
        {frame: 0, zoom: 1.12, y: -22},
        {frame: duration, zoom: 1.0, y: 0, ease: EASE.editorialOut},
      ];
    case 'macro':
      return [
        {frame: 0, zoom: 1.24, y: 12},
        {frame: duration, zoom: 1.3, y: -6, ease: EASE.gentle},
      ];
    case 'lowAngle':
      return [
        {frame: 0, zoom: 1.05, y: 42, rotateDeg: -0.6},
        {frame: duration, zoom: 1.09, y: -14, rotateDeg: 0, ease: EASE.editorialOut},
      ];
    case 'topDown':
      return [
        {frame: 0, zoom: 1.06, rotateDeg: 2.5},
        {frame: duration, zoom: 1.0, rotateDeg: 0, ease: EASE.scientific},
      ];
    case 'longLens':
      return [
        {frame: 0, zoom: 1.14, x: -18},
        {frame: duration, zoom: 1.18, x: 18, ease: EASE.linear},
      ];
    case 'rackFocus':
      return [
        {frame: 0, zoom: 1.02, focusBlurPx: 14},
        {frame: Math.round(duration * 0.35), zoom: 1.04, focusBlurPx: 0, ease: EASE.editorialOut},
        {frame: duration, zoom: 1.06, focusBlurPx: 0},
      ];
    case 'tracking':
      return [
        {frame: 0, x: 64, zoom: 1.08},
        {frame: duration, x: -64, zoom: 1.08, ease: EASE.editorialInOut},
      ];
    case 'overShoulder':
      return [
        {frame: 0, x: -46, y: 18, zoom: 1.1},
        {frame: duration, x: -12, y: 0, zoom: 1.04, ease: EASE.gentle},
      ];
    case 'environmentalReveal':
      return [
        {frame: 0, zoom: 1.26, y: 58},
        {frame: duration, zoom: 1.0, y: 0, ease: EASE.editorialInOut},
      ];
  }
};

function interpolateKeyframes(frame: number, kfs: readonly CameraKeyframe[]) {
  if (kfs.length === 0) return {x: 0, y: 0, zoom: 1, rotateDeg: 0, focusBlurPx: 0};
  if (frame <= kfs[0].frame) {
    const k = kfs[0];
    return {x: k.x ?? 0, y: k.y ?? 0, zoom: k.zoom ?? 1, rotateDeg: k.rotateDeg ?? 0, focusBlurPx: k.focusBlurPx ?? 0};
  }
  const last = kfs[kfs.length - 1];
  if (frame >= last.frame) {
    return {
      x: last.x ?? 0,
      y: last.y ?? 0,
      zoom: last.zoom ?? 1,
      rotateDeg: last.rotateDeg ?? 0,
      focusBlurPx: last.focusBlurPx ?? 0,
    };
  }
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const p = progress(frame, a.frame, Math.max(1, b.frame - a.frame), b.ease ?? EASE.editorialInOut);
      return {
        x: lerp(a.x ?? 0, b.x ?? 0, p),
        y: lerp(a.y ?? 0, b.y ?? 0, p),
        zoom: lerp(a.zoom ?? 1, b.zoom ?? 1, p),
        rotateDeg: lerp(a.rotateDeg ?? 0, b.rotateDeg ?? 0, p),
        focusBlurPx: lerp(a.focusBlurPx ?? 0, b.focusBlurPx ?? 0, p),
      };
    }
  }
  return {x: 0, y: 0, zoom: 1, rotateDeg: 0, focusBlurPx: 0};
}

export const VirtualCamera: React.FC<{
  preset?: CameraShotPreset;
  keyframes?: readonly CameraKeyframe[];
  /** Seeded micro-handheld drift — OFF by default; stillness creates impact. */
  handheld?: boolean;
  handheldAmount?: number;
  seed?: number;
  children: React.ReactNode;
}> = ({preset = 'still', keyframes, handheld = false, handheldAmount = 4, seed = 88, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const resolved = React.useMemo(
    () => keyframes ?? SHOT_PRESET_KEYFRAMES(preset, durationInFrames),
    [keyframes, preset, durationInFrames],
  );
  const state = interpolateKeyframes(frame, resolved);
  const hx = handheld ? valueNoise1D(frame * 0.045, seed) * handheldAmount : 0;
  const hy = handheld ? valueNoise1D(frame * 0.04, seed + 17) * handheldAmount : 0;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${state.x + hx}px, ${state.y + hy}px) scale(${state.zoom}) rotate(${state.rotateDeg}deg)`,
          transformOrigin: '50% 50%',
          filter: state.focusBlurPx > 0.25 ? `blur(${state.focusBlurPx}px)` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};
