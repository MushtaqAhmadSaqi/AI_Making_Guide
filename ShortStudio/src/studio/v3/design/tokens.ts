/**
 * ShortStudio V3 — Design Tokens, Domain Themes & Font Pairings
 * Canonical visual identity aligned with ShortStudio/STYLE_BIBLE.md
 */

export const V3_COLORS = {
  obsidian: '#050709',
  midnight: '#08111E',
  ivory: '#F7F4ED',
  lime: '#C6FC75',
  cyan: '#9CE4FA',
  amber: '#FFB36B',
  coral: '#FF735F',
  muted: 'rgba(247, 244, 237, 0.72)',
  subtle: 'rgba(247, 244, 237, 0.45)',
  hairline: 'rgba(247, 244, 237, 0.16)',
  scrimDark: 'rgba(5, 7, 9, 0.78)',
} as const;

export type FontPairingName = 'core' | 'archival' | 'ai' | 'emotional';

export interface FontPairing {
  name: FontPairingName;
  display: string;
  expressive: string;
  numeric: string;
  body: string;
  mono: string;
}

export const V3_FONTS = {
  dmSans: '"DM Sans", system-ui, -apple-system, sans-serif',
  fraunces: '"Fraunces", Georgia, serif',
  inter: '"Inter", "DM Sans", system-ui, sans-serif',
  ibmPlexMono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  instrumentSerif: '"Instrument Serif", Georgia, serif',
  spaceGrotesk: '"Space Grotesk", "DM Sans", system-ui, sans-serif',
  newsreader: '"Newsreader", Georgia, serif',
  jetbrainsMono: '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace',
} as const;

export const FONT_PAIRINGS: Record<FontPairingName, FontPairing> = {
  core: {
    name: 'core',
    display: V3_FONTS.dmSans,
    expressive: V3_FONTS.fraunces,
    numeric: V3_FONTS.inter,
    body: V3_FONTS.dmSans,
    mono: V3_FONTS.ibmPlexMono,
  },
  archival: {
    name: 'archival',
    display: V3_FONTS.dmSans,
    expressive: V3_FONTS.instrumentSerif,
    numeric: V3_FONTS.inter,
    body: V3_FONTS.dmSans,
    mono: V3_FONTS.ibmPlexMono,
  },
  ai: {
    name: 'ai',
    display: V3_FONTS.spaceGrotesk,
    expressive: V3_FONTS.spaceGrotesk,
    numeric: V3_FONTS.inter,
    body: V3_FONTS.dmSans,
    mono: V3_FONTS.jetbrainsMono,
  },
  emotional: {
    name: 'emotional',
    display: V3_FONTS.inter,
    expressive: V3_FONTS.newsreader,
    numeric: V3_FONTS.inter,
    body: V3_FONTS.dmSans,
    mono: V3_FONTS.ibmPlexMono,
  },
};

export type DomainName =
  | 'astronomy'
  | 'biology'
  | 'ai'
  | 'psychology'
  | 'physics'
  | 'climate'
  | 'history'
  | 'future'
  | 'emotional';

export type GradePreset =
  | 'neutral'
  | 'moonlight'
  | 'golden-hour'
  | 'lab-cool'
  | 'memory-warm'
  | 'suspense-teal';

export interface DomainTheme {
  domain: DomainName;
  accent: string;
  secondary: string;
  grade: GradePreset;
  motionPreset:
    | 'editorial'
    | 'scientific'
    | 'emotional'
    | 'energetic'
    | 'mechanical'
    | 'organic'
    | 'suspense'
    | 'reflective';
  soundProfile: string;
  pairing: FontPairingName;
}

export const DOMAIN_THEMES: Record<DomainName, DomainTheme> = {
  astronomy: {
    domain: 'astronomy',
    accent: V3_COLORS.cyan,
    secondary: V3_COLORS.lime,
    grade: 'moonlight',
    motionPreset: 'scientific',
    soundProfile: 'space',
    pairing: 'core',
  },
  biology: {
    domain: 'biology',
    accent: V3_COLORS.lime,
    secondary: V3_COLORS.cyan,
    grade: 'neutral',
    motionPreset: 'organic',
    soundProfile: 'nature',
    pairing: 'core',
  },
  ai: {
    domain: 'ai',
    accent: V3_COLORS.cyan,
    secondary: V3_COLORS.amber,
    grade: 'lab-cool',
    motionPreset: 'mechanical',
    soundProfile: 'futuristic',
    pairing: 'ai',
  },
  psychology: {
    domain: 'psychology',
    accent: V3_COLORS.amber,
    secondary: V3_COLORS.ivory,
    grade: 'memory-warm',
    motionPreset: 'reflective',
    soundProfile: 'emotional',
    pairing: 'emotional',
  },
  physics: {
    domain: 'physics',
    accent: V3_COLORS.lime,
    secondary: V3_COLORS.coral,
    grade: 'suspense-teal',
    motionPreset: 'scientific',
    soundProfile: 'physics',
    pairing: 'core',
  },
  climate: {
    domain: 'climate',
    accent: V3_COLORS.cyan,
    secondary: V3_COLORS.coral,
    grade: 'golden-hour',
    motionPreset: 'editorial',
    soundProfile: 'nature',
    pairing: 'core',
  },
  history: {
    domain: 'history',
    accent: V3_COLORS.amber,
    secondary: V3_COLORS.ivory,
    grade: 'memory-warm',
    motionPreset: 'editorial',
    soundProfile: 'mystery',
    pairing: 'archival',
  },
  future: {
    domain: 'future',
    accent: V3_COLORS.lime,
    secondary: V3_COLORS.cyan,
    grade: 'lab-cool',
    motionPreset: 'energetic',
    soundProfile: 'futuristic',
    pairing: 'ai',
  },
  emotional: {
    domain: 'emotional',
    accent: V3_COLORS.amber,
    secondary: V3_COLORS.ivory,
    grade: 'memory-warm',
    motionPreset: 'emotional',
    soundProfile: 'emotional',
    pairing: 'emotional',
  },
};

export const V3_SPACING = {
  s1: 8,
  s2: 16,
  s3: 24,
  s4: 32,
  s6: 48,
  s8: 64,
  s12: 96,
} as const;
