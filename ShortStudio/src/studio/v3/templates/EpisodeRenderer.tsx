import React from 'react';
import {Sequence} from 'remotion';
import {type Cue} from '../core/captions.ts';
import {AudioStack} from '../audio/AudioStack.tsx';
import {VirtualCamera, type CameraShotPreset} from '../camera/VirtualCamera.tsx';
import {CaptionTrack} from '../captions/CaptionTrack.tsx';
import {useStudioFontsV3} from '../design/fonts.ts';
import {V3_COLORS} from '../design/tokens.ts';
import {
  EndFrameLayout,
  FullBleedTitleLayout,
  HeroNumberLayout,
  MagazineCoverLayout,
  QuoteMomentLayout,
  SplitStackLayout,
  TextBehindSubjectLayout,
  type LayoutName,
} from './layouts.tsx';

export interface SceneSpec {
  id: string;
  layout: Exclude<LayoutName, 'DiagramFocus'>;
  durationFrames: number;
  camera?: CameraShotPreset;
  props: Record<string, any>;
}

export interface EpisodeSpec {
  meta: {
    id: string;
    title: string;
    domain: string;
    fps: number;
    durationFrames: number;
  };
  audioMaster?: string;
  captions?: Cue[];
  scenes: SceneSpec[];
}

function renderScene(scene: SceneSpec): React.ReactNode {
  const p = scene.props;
  switch (scene.layout) {
    case 'FullBleedTitle':
      return <FullBleedTitleLayout imageSrc={p.imageSrc} headline={p.headline} eyebrow={p.eyebrow} accentColor={p.accentColor} grade={p.grade} headlinePlacement={p.headlinePlacement} />;
    case 'TextBehindSubject':
      return <TextBehindSubjectLayout backgroundSrc={p.backgroundSrc} cutoutSrc={p.cutoutSrc} headline={p.headline} eyebrow={p.eyebrow} accentColor={p.accentColor} headlineTop={p.headlineTop} />;
    case 'HeroNumber':
      return <HeroNumberLayout value={p.value} from={p.from} unit={p.unit} eyebrow={p.eyebrow} context={p.context} accentColor={p.accentColor} durationFrames={p.durationFrames} />;
    case 'SplitStack':
      return <SplitStackLayout topImageSrc={p.topImageSrc} topLabel={p.topLabel} bottomHeadline={p.bottomHeadline} bottomAccent={p.bottomAccent} />;
    case 'MagazineCover':
      return <MagazineCoverLayout ghostWord={p.ghostWord} imageSrc={p.imageSrc} headline={p.headline} accentColor={p.accentColor} />;
    case 'QuoteMoment':
      return <QuoteMomentLayout quote={p.quote} attribution={p.attribution} accentColor={p.accentColor} />;
    case 'EndFrame':
      return <EndFrameLayout imageSrc={p.imageSrc} question={p.question} source={p.source} accentColor={p.accentColor} grade={p.grade} />;
  }
}

/**
 * Data-driven renderer consuming an `EpisodeSpec` JSON so future episodes are mostly data.
 */
export const EpisodeRenderer: React.FC<{spec: EpisodeSpec}> = ({spec}) => {
  useStudioFontsV3();
  let cursor = 0;

  return (
    <div style={{position: 'relative', width: 1080, height: 1920, backgroundColor: V3_COLORS.obsidian}}>
      {spec.scenes.map((scene) => {
        const from = cursor;
        cursor += scene.durationFrames;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={scene.durationFrames}>
            <VirtualCamera preset={scene.camera ?? 'still'}>{renderScene(scene)}</VirtualCamera>
          </Sequence>
        );
      })}
      {spec.captions?.length ? <CaptionTrack cues={spec.captions} /> : null}
      {spec.audioMaster ? <AudioStack masterSrc={spec.audioMaster} /> : null}
    </div>
  );
};
