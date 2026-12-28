import React from 'react';
import {FORMAT, SAFE} from '../core/layout.ts';
import {V3_COLORS, V3_FONTS} from './tokens.ts';

export interface SafeFrameProps {
  children: React.ReactNode;
  debug?: boolean;
  paddingX?: number;
  paddingY?: number;
  style?: React.CSSProperties;
}

/**
 * Mobile-safe layout container constraining essential content inside
 * X = 90..920, Y = 220..1480 at 1080×1920.
 */
export const SafeFrame: React.FC<SafeFrameProps> = ({
  children,
  debug = false,
  paddingX = 0,
  paddingY = 0,
  style,
}) => {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: SAFE.xMin + paddingX,
          top: SAFE.yMin + paddingY,
          width: SAFE.width - paddingX * 2,
          height: SAFE.height - paddingY * 2,
          boxSizing: 'border-box',
          ...style,
        }}
      >
        {children}
      </div>
      {debug && (
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 999}}>
          <div
            style={{
              position: 'absolute',
              left: SAFE.xMin,
              top: SAFE.yMin,
              width: SAFE.width,
              height: SAFE.height,
              border: `2px dashed ${V3_COLORS.lime}`,
              boxSizing: 'border-box',
            }}
          />
          {/* Right action rail keep-out */}
          <div
            style={{
              position: 'absolute',
              left: SAFE.xMax,
              top: 0,
              width: FORMAT.width - SAFE.xMax,
              height: FORMAT.height,
              backgroundColor: 'rgba(255, 115, 95, 0.14)',
              borderLeft: `1px solid ${V3_COLORS.coral}`,
            }}
          />
          {/* Bottom platform chrome keep-out */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: SAFE.yMax,
              width: SAFE.xMax,
              height: FORMAT.height - SAFE.yMax,
              backgroundColor: 'rgba(255, 115, 95, 0.14)',
              borderTop: `1px solid ${V3_COLORS.coral}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: SAFE.xMin + 8,
              top: SAFE.yMin - 44,
              fontFamily: V3_FONTS.ibmPlexMono,
              fontSize: 28,
              color: V3_COLORS.lime,
              letterSpacing: '0.04em',
            }}
          >
            SAFE {SAFE.xMin}–{SAFE.xMax} × {SAFE.yMin}–{SAFE.yMax}
          </div>
        </div>
      )}
    </>
  );
};
