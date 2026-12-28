/**
 * ShortStudio V2 — Permanent Brand Tokens
 * Source of truth aligned with studio/brand/STYLE_BIBLE.md
 */

export const V2_COLORS = {
  spaceBlack: '#030710',
  midnightNavy: '#071426',
  white: '#F7FAFB',
  lime: '#C6FC75',
  limeDim: 'rgba(198, 252, 117, 0.16)',
  cyan: '#9CE4FA',
  cyanDim: 'rgba(156, 228, 250, 0.14)',
  grey: '#BAD1DC',
  amber: '#FFAD66',
  coral: '#FF725E',
  border: 'rgba(186, 209, 220, 0.16)',
  scrim: 'rgba(3, 7, 16, 0.68)',
} as const;

export const V2_FONTS = {
  heading: '"DM Sans", system-ui, -apple-system, sans-serif',
  italic: '"Fraunces", Georgia, serif',
  number: '"Inter", "DM Sans", system-ui, sans-serif',
  body: '"DM Sans", system-ui, -apple-system, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

export const V2_TYPE_SCALE = {
  headingMin: 88,
  headingMax: 118,
  italicMin: 100,
  italicMax: 145,
  numberMin: 160,
  numberMax: 340,
  captionMin: 54,
  captionMax: 72,
  labelMin: 34,
  labelMax: 44,
} as const;

export const V2_SAFE_ZONE = {
  width: 1080,
  height: 1920,
  left: 96,
  right: 140, // clears right action rail
  top: 220,
  bottom: 440, // clears bottom caption/handle chrome
  xMin: 96,
  xMax: 940,
  yMin: 220,
  yMax: 1480,
  contentWidth: 844,
  contentHeight: 1260,
  centerX: 518,
} as const;

export const V2_FORMAT = {
  width: 1080,
  height: 1920,
  fps: 30,
  seamFrames: 8,
  targetLufs: -14,
  maxTruePeakDb: -1.0,
} as const;
