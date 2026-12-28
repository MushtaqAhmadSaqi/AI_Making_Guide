import React from 'react';
import {DynamicBackground} from '../design/Backgrounds.tsx';
import {SafeFrame} from '../design/SafeFrame.tsx';
import {V3_COLORS, type GradePreset} from '../design/tokens.ts';
import {DepthTypography} from '../typography/AdvancedText.tsx';
import {EditorialHeadline} from '../typography/EditorialHeadline.tsx';
import {AnimatedNumber, EditorialEndFrame, TrackingLabel} from '../typography/KineticText.tsx';
import {MagazineComposition, SplitScreen} from '../scientific/ScientificGraphics.tsx';

export type LayoutName =
  | 'FullBleedTitle'
  | 'TextBehindSubject'
  | 'HeroNumber'
  | 'SplitStack'
  | 'DiagramFocus'
  | 'MagazineCover'
  | 'QuoteMoment'
  | 'EndFrame';

export const FullBleedTitleLayout: React.FC<{
  imageSrc: string;
  headline: string;
  eyebrow?: string;
  accentColor?: string;
  grade?: GradePreset;
  headlinePlacement?: 'top' | 'center' | 'bottom';
}> = ({imageSrc, headline, eyebrow, accentColor = V3_COLORS.lime, grade = 'neutral', headlinePlacement = 'top'}) => (
  <DynamicBackground variant="image-plate" imageSrc={imageSrc} grade={grade} scrim={headlinePlacement === 'bottom' ? 'bottom' : 'top'}>
    <SafeFrame
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent:
          headlinePlacement === 'center' ? 'center' : headlinePlacement === 'bottom' ? 'flex-end' : 'flex-start',
        gap: 20,
        paddingTop: headlinePlacement === 'top' ? 32 : 0,
        paddingBottom: headlinePlacement === 'bottom' ? 60 : 0,
      }}
    >
      {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} />}
      <EditorialHeadline text={headline} accentColor={accentColor} />
    </SafeFrame>
  </DynamicBackground>
);

export const TextBehindSubjectLayout: React.FC<{
  backgroundSrc: string;
  cutoutSrc?: string;
  headline: string;
  eyebrow?: string;
  accentColor?: string;
  headlineTop?: number;
}> = ({backgroundSrc, cutoutSrc, headline, eyebrow, accentColor = V3_COLORS.lime, headlineTop = 290}) => (
  <DepthTypography
    backgroundSrc={backgroundSrc}
    cutoutSrc={cutoutSrc}
    headlineTop={headlineTop}
    headline={
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} />}
        <EditorialHeadline text={headline} accentColor={accentColor} minSize={100} maxSize={140} align="center" />
      </div>
    }
  />
);

export const HeroNumberLayout: React.FC<{
  value: number;
  from?: number;
  unit: string;
  eyebrow?: string;
  context?: string;
  accentColor?: string;
  durationFrames?: number;
}> = ({value, from = 0, unit, eyebrow, context, accentColor = V3_COLORS.lime, durationFrames = 36}) => (
  <DynamicBackground variant="midnight-gradient" accent={accentColor} scrim="none">
    <SafeFrame
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 32,
        textAlign: 'center',
      }}
    >
      {eyebrow && <TrackingLabel text={eyebrow} color={V3_COLORS.cyan} />}
      <AnimatedNumber from={from} to={value} unit={unit} color={accentColor} durationFrames={durationFrames} fontSize={216} />
      {context && (
        <div
          style={{
            fontFamily: '"DM Sans", sans-serif',
            fontWeight: 500,
            fontSize: 44,
            lineHeight: 1.25,
            color: V3_COLORS.muted,
            maxWidth: 740,
          }}
        >
          {context}
        </div>
      )}
    </SafeFrame>
  </DynamicBackground>
);

export const SplitStackLayout: React.FC<{
  topImageSrc: string;
  topLabel: string;
  bottomHeadline: string;
  bottomAccent?: string;
}> = ({topImageSrc, topLabel, bottomHeadline, bottomAccent = V3_COLORS.cyan}) => (
  <SplitScreen
    ratio={0.54}
    dividerColor={bottomAccent}
    top={
      <DynamicBackground variant="image-plate" imageSrc={topImageSrc} scrim="top">
        <SafeFrame style={{paddingTop: 20}}>
          <TrackingLabel text={topLabel} color={bottomAccent} />
        </SafeFrame>
      </DynamicBackground>
    }
    bottom={
      <DynamicBackground variant="obsidian-atmosphere" accent={bottomAccent} scrim="none">
        <div style={{position: 'absolute', left: 90, right: 160, top: 86}}>
          <EditorialHeadline text={bottomHeadline} accentColor={bottomAccent} minSize={76} maxSize={106} />
        </div>
      </DynamicBackground>
    }
  />
);

export const DiagramFocusLayout: React.FC<{
  eyebrow?: string;
  headline?: string;
  accentColor?: string;
  diagram: React.ReactNode;
}> = ({eyebrow, headline, accentColor = V3_COLORS.cyan, diagram}) => (
  <DynamicBackground variant="obsidian-atmosphere" accent={accentColor} scrim="none">
    <SafeFrame style={{display: 'flex', flexDirection: 'column', gap: 28, paddingTop: 24}}>
      {eyebrow && <TrackingLabel text={eyebrow} color={accentColor} />}
      {headline && <EditorialHeadline text={headline} accentColor={accentColor} minSize={74} maxSize={102} />}
      <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{diagram}</div>
    </SafeFrame>
  </DynamicBackground>
);

export const MagazineCoverLayout: React.FC<{
  ghostWord: string;
  imageSrc: string;
  headline: string;
  accentColor?: string;
  startFrame?: number;
}> = ({ghostWord, imageSrc, headline, accentColor = V3_COLORS.amber, startFrame = 0}) => (
  <MagazineComposition
    ghostWord={ghostWord}
    imageSrc={imageSrc}
    accentColor={accentColor}
    headline={<EditorialHeadline text={headline} accentColor={accentColor} minSize={76} maxSize={104} startFrame={startFrame} />}
  />
);

export const QuoteMomentLayout: React.FC<{
  quote: string;
  attribution?: string;
  accentColor?: string;
}> = ({quote, attribution, accentColor = V3_COLORS.amber}) => (
  <DynamicBackground variant="light-field" accent={accentColor} secondary={V3_COLORS.cyan} scrim="none">
    <SafeFrame style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 36, textAlign: 'center'}}>
      <div
        style={{
          fontFamily: '"Fraunces", Georgia, serif',
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: 98,
          lineHeight: 1.08,
          color: V3_COLORS.ivory,
          maxWidth: 790,
        }}
      >
        {quote}
      </div>
      {attribution && <TrackingLabel text={attribution} color={accentColor} />}
    </SafeFrame>
  </DynamicBackground>
);

export const EndFrameLayout: React.FC<{
  imageSrc?: string;
  question: string;
  source?: string;
  accentColor?: string;
  grade?: GradePreset;
  startFrame?: number;
}> = ({imageSrc, question, source, accentColor = V3_COLORS.lime, grade = 'neutral', startFrame = 0}) => (
  <DynamicBackground
    variant={imageSrc ? 'image-plate' : 'midnight-gradient'}
    imageSrc={imageSrc}
    grade={grade}
    scrim="full-soft"
  >
    <SafeFrame style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <EditorialEndFrame question={question} source={source} accentColor={accentColor} startFrame={startFrame} />
    </SafeFrame>
  </DynamicBackground>
);
