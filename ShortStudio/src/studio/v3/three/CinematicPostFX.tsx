import React from 'react';
import {Bloom, EffectComposer, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';

class PostFXErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {failed: boolean}
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {failed: false};
  }
  static getDerivedStateFromError() {
    return {failed: true};
  }
  override componentDidCatch(err: unknown) {
    console.warn('[ShortStudio V3] PostFX disabled due to renderer fallback:', err);
  }
  override render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export interface CinematicPostFXProps {
  /** Disable cleanly for low-memory previews or incompatible renderers. */
  enabled?: boolean;
  /** Low-memory preview profile lowers multisampling to 0 and skips vignette pass. */
  lowMemoryPreview?: boolean;
  bloomIntensity?: number;
  luminanceThreshold?: number;
  vignetteDarkness?: number;
}

/**
 * Restrained cinematic postprocessing mounted strictly INSIDE <ThreeStage>.
 * Captions & editorial typography live outside the WebGL canvas so they stay razor-sharp.
 */
export const CinematicPostFX: React.FC<CinematicPostFXProps> = ({
  enabled = true,
  lowMemoryPreview = false,
  bloomIntensity = 0.28,
  luminanceThreshold = 0.86,
  vignetteDarkness = 0.42,
}) => {
  if (!enabled) return null;

  return (
    <PostFXErrorBoundary>
      <EffectComposer multisampling={lowMemoryPreview ? 0 : 2}>
        <Bloom
          mipmapBlur
          intensity={bloomIntensity}
          luminanceThreshold={luminanceThreshold}
          luminanceSmoothing={0.22}
        />
        {lowMemoryPreview ? (
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        ) : (
          <>
            <Vignette eskil={false} offset={0.28} darkness={vignetteDarkness} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </>
        )}
      </EffectComposer>
    </PostFXErrorBoundary>
  );
};
