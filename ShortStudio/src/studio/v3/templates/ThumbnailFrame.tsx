import React from 'react';
import {DynamicBackground} from '../design/Backgrounds.tsx';
import {useStudioFontsV3} from '../design/fonts.ts';
import {V3_COLORS, V3_FONTS, type GradePreset} from '../design/tokens.ts';
import {EditorialHeadline} from '../typography/EditorialHeadline.tsx';
import {TrackingLabel} from '../typography/KineticText.tsx';

export interface ThumbnailFrameProps {
  variant: 'A' | 'B' | 'C';
  imageSrc: string;
  headline: string;
  eyebrow?: string;
  heroNumber?: string;
  heroUnit?: string;
  accentColor?: string;
  grade?: GradePreset;
}

/**
 * Programmatic 1080×1920 cover concepts (never bake text into AI-generated stills).
 * A: Hero subject + 2–4 word display headline
 * B: Oversized Hero Number over atmospheric plate
 * C: Expressive Fraunces question centered for mobile crop safety
 */
export const ThumbnailFrame: React.FC<ThumbnailFrameProps> = ({
  variant,
  imageSrc,
  headline,
  eyebrow,
  heroNumber,
  heroUnit,
  accentColor = V3_COLORS.lime,
  grade = 'moonlight',
}) => {
  useStudioFontsV3();

  if (variant === 'B') {
    return (
      <DynamicBackground variant="image-plate" imageSrc={imageSrc} grade={grade} scrim="full-soft" vignetteOpacity={0.62}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 96px',
            textAlign: 'center',
            gap: 24,
          }}
        >
          {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} fontSize={36} startFrame={-100} />}
          <div
            style={{
              fontFamily: V3_FONTS.inter,
              fontWeight: 900,
              fontSize: 224,
              lineHeight: 0.92,
              letterSpacing: '-0.045em',
              color: accentColor,
              textShadow: '0 12px 48px rgba(0,0,0,0.75)',
            }}
          >
            {heroNumber ?? '299K'}
          </div>
          {heroUnit && (
            <div style={{fontFamily: V3_FONTS.ibmPlexMono, fontSize: 42, letterSpacing: '0.08em', color: V3_COLORS.ivory}}>
              {heroUnit}
            </div>
          )}
          <EditorialHeadline text={headline} align="center" maxSize={92} minSize={72} accentColor={accentColor} startFrame={-100} />
        </div>
      </DynamicBackground>
    );
  }

  if (variant === 'C') {
    return (
      <DynamicBackground variant="image-plate" imageSrc={imageSrc} grade={grade} scrim="full-soft" vignetteOpacity={0.58}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 100px',
            textAlign: 'center',
            gap: 28,
          }}
        >
          <div style={{width: 120, height: 5, backgroundColor: accentColor, borderRadius: 3}} />
          <div
            style={{
              fontFamily: V3_FONTS.fraunces,
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: 128,
              lineHeight: 1.02,
              color: V3_COLORS.ivory,
              textShadow: '0 10px 44px rgba(0,0,0,0.82)',
            }}
          >
            {headline}
          </div>
          {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} fontSize={36} startFrame={-100} />}
        </div>
      </DynamicBackground>
    );
  }

  // Variant A: Strong upper/center hero headline leaving lower visual subject clean
  return (
    <DynamicBackground variant="image-plate" imageSrc={imageSrc} grade={grade} scrim="top" vignetteOpacity={0.48}>
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 300,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 18,
        }}
      >
        {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} fontSize={36} startFrame={-100} />}
        <EditorialHeadline
          text={headline}
          align="center"
          maxWidth={900}
          maxLines={2}
          minSize={106}
          maxSize={138}
          accentColor={accentColor}
          startFrame={-100}
        />
      </div>
    </DynamicBackground>
  );
};
