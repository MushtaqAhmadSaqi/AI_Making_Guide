import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

let loaded = false;
let pendingPromise: Promise<void> | null = null;

interface FontSpec {
  family: string;
  file: string;
  weight: string;
  style: 'normal' | 'italic';
}

const FONT_SPECS: readonly FontSpec[] = [
  // Primary display: DM Sans variable covers 100..900 (incl. Black 900)
  {family: 'DM Sans', file: 'fonts/DMSans-Variable.ttf', weight: '100 900', style: 'normal'},
  // Static fallbacks already cached in public/fonts
  {family: 'DM Sans', file: 'fonts/DMSans-Medium.woff2', weight: '500', style: 'normal'},
  {family: 'DM Sans', file: 'fonts/DMSans-Bold.woff2', weight: '700', style: 'normal'},
  {family: 'DM Sans', file: 'fonts/DMSans-ExtraBold.woff2', weight: '800', style: 'normal'},
  // Expressive italic
  {family: 'Fraunces', file: 'fonts/Fraunces-Italic-400.woff2', weight: '400', style: 'italic'},
  {family: 'Fraunces', file: 'fonts/Fraunces-Italic-500.woff2', weight: '500', style: 'italic'},
  // Numerical hero: Inter variable covers 100..900 (incl. Black 900)
  {family: 'Inter', file: 'fonts/Inter-Variable.woff2', weight: '100 900', style: 'normal'},
  {family: 'Inter', file: 'fonts/Inter-ExtraBold.woff2', weight: '800', style: 'normal'},
  // Scientific & technical mono
  {family: 'IBM Plex Mono', file: 'fonts/IBMPlexMono-Medium.woff2', weight: '500', style: 'normal'},
  // Optional episode pairings (OFL)
  {family: 'Space Grotesk', file: 'fonts/SpaceGrotesk-Variable.woff2', weight: '300 700', style: 'normal'},
  {family: 'Instrument Serif', file: 'fonts/InstrumentSerif-Italic.ttf', weight: '400', style: 'italic'},
  {family: 'Newsreader', file: 'fonts/Newsreader-Italic-Variable.ttf', weight: '200 800', style: 'italic'},
  {family: 'JetBrains Mono', file: 'fonts/JetBrainsMono-Variable.ttf', weight: '100 800', style: 'normal'},
];

export function ensureStudioFontsV3(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (pendingPromise) return pendingPromise;

  pendingPromise = Promise.all(
    FONT_SPECS.map(async (spec) => {
      try {
        const face = new FontFace(spec.family, `url(${staticFile(spec.file)})`, {
          weight: spec.weight,
          style: spec.style,
          display: 'block',
        });
        const loadedFace = await face.load();
        document.fonts.add(loadedFace);
      } catch (err) {
        console.warn(`[ShortStudio V3] Font load failed for ${spec.file}:`, err);
      }
    }),
  )
    .then(async () => {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }
      loaded = true;
    })
    .catch((err) => {
      console.warn('[ShortStudio V3] Font readiness warning:', err);
      loaded = true;
    });

  return pendingPromise;
}

export function useStudioFontsV3(): boolean {
  const [ready, setReady] = React.useState(loaded);

  React.useEffect(() => {
    if (loaded) {
      setReady(true);
      return;
    }
    const handle = delayRender('Loading ShortStudio V3 OFL fonts');
    ensureStudioFontsV3().finally(() => {
      setReady(true);
      continueRender(handle);
    });
  }, []);

  return ready;
}
