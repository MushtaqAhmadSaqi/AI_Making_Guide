import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useVideoConfig} from 'remotion';
import {V3_COLORS} from '../design/tokens.ts';

export interface ThreeStageProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  cameraPosition?: [number, number, number];
  fov?: number;
  background?: string;
  style?: React.CSSProperties;
}

/**
 * Memory-safe Remotion ThreeCanvas wrapper (<= 1 ThreeStage per frame on 8 GB RAM Mac).
 * All motion inside must be derived strictly from `useCurrentFrame()` — never `useFrame` clock.
 */
export const ThreeStage: React.FC<ThreeStageProps> = ({
  children,
  width,
  height,
  cameraPosition = [0, 0.4, 6.2],
  fov = 38,
  background = V3_COLORS.obsidian,
  style,
}) => {
  const cfg = useVideoConfig();
  const w = width ?? cfg.width;
  const h = height ?? cfg.height;

  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: background, ...style}}>
      <ThreeCanvas
        width={w}
        height={h}
        dpr={1}
        camera={{position: cameraPosition, fov, near: 0.1, far: 200}}
        gl={{antialias: true, alpha: true, powerPreference: 'default', preserveDrawingBuffer: true}}
      >
        {children}
      </ThreeCanvas>
    </div>
  );
};
