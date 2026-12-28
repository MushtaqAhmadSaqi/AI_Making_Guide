import React from 'react';
import gsap from 'gsap';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {V3_COLORS, V3_FONTS} from '../design/tokens.ts';

gsap.ticker.lagSmoothing(0);

/**
 * Pure helper creating a paused GSAP timeline and seeking deterministically to `tSec`.
 * Safe for unit testing and out-of-order frame rendering (no independent wall-clock play).
 */
export function seekPausedTimeline(tl: gsap.core.Timeline, tSec: number): void {
  const clamped = Math.max(0, Math.min(tl.duration(), tSec));
  tl.pause();
  tl.time(clamped, true);
}

/**
 * Deterministic Remotion hook for GSAP timelines:
 * - Builds a paused timeline scoped via `gsap.context()`
 * - Seeks strictly to `frame / fps` on every render
 * - Cleans up cleanly on unmount
 */
export function useDeterministicGsap(
  build: (tl: gsap.core.Timeline, root: HTMLElement) => void,
  deps: React.DependencyList = [],
): React.RefObject<HTMLDivElement | null> {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const tlRef = React.useRef<gsap.core.Timeline | null>(null);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({paused: true});
      build(tl, el);
      tlRef.current = tl;
      seekPausedTimeline(tl, frame / fps);
    }, el);
    return () => {
      tlRef.current = null;
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  React.useLayoutEffect(() => {
    if (tlRef.current) {
      seekPausedTimeline(tlRef.current, frame / fps);
    }
  }, [frame, fps]);

  return ref;
}

export interface GsapEditorialRevealProps {
  lines: readonly string[];
  fontSize?: number;
  color?: string;
  accentColor?: string;
  accentWord?: string;
  startSec?: number;
  durationSec?: number;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
}

/**
 * Complex staggered headline reveal driven by a paused GSAP timeline sought to `frame / fps`.
 */
export const GsapEditorialReveal: React.FC<GsapEditorialRevealProps> = ({
  lines,
  fontSize = 168,
  color = V3_COLORS.ivory,
  accentColor = V3_COLORS.lime,
  accentWord,
  startSec = 0,
  durationSec = 0.65,
  align = 'center',
  style,
}) => {
  const containerRef = useDeterministicGsap((tl, root) => {
    const items = root.querySelectorAll('.ss-gsap-line');
    tl.fromTo(
      items,
      {yPercent: 108, opacity: 0.01, letterSpacing: '0.04em'},
      {
        yPercent: 0,
        opacity: 1,
        letterSpacing: '-0.04em',
        duration: durationSec,
        stagger: 0.09,
        ease: 'power4.out',
      },
      Math.max(0, startSec),
    );
  }, [lines.join('|'), startSec, durationSec]);

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: 6,
        ...style,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{overflow: 'hidden', paddingBottom: '0.06em'}}>
          <div
            className="ss-gsap-line"
            style={{
              fontFamily: V3_FONTS.dmSans,
              fontWeight: 800,
              fontSize,
              lineHeight: 0.94,
              letterSpacing: '-0.04em',
              color,
              textAlign: align,
              whiteSpace: 'nowrap',
            }}
          >
            {line.split(/\s+/).map((w, wi) => {
              const isAcc = accentWord && w.toLowerCase().replace(/[^a-z0-9]/g, '') === accentWord.toLowerCase();
              return (
                <span
                  key={wi}
                  style={{
                    color: isAcc ? accentColor : color,
                    fontFamily: isAcc ? V3_FONTS.fraunces : V3_FONTS.dmSans,
                    fontStyle: isAcc ? 'italic' : 'normal',
                    fontWeight: isAcc ? 500 : 800,
                    marginRight: wi < line.split(/\s+/).length - 1 ? '0.2em' : 0,
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
