/**
 * ShortStudio V3 — Central Motion Presets
 * Every preset codifies timing, easing, magnitude, camera behavior, use cases & mistakes.
 */

import {EASE, type EaseFn} from './easing.ts';

export type MotionPresetName =
  | 'editorial'
  | 'scientific'
  | 'emotional'
  | 'energetic'
  | 'mechanical'
  | 'organic'
  | 'suspense'
  | 'reflective';

export interface MotionPreset {
  name: MotionPresetName;
  entryFrames: number;
  exitFrames: number;
  ease: EaseFn;
  easeName: string;
  magnitudePx: number;
  scaleFrom: number;
  camera: string;
  useCases: readonly string[];
  mistakes: readonly string[];
}

export const MOTION_PRESETS: Record<MotionPresetName, MotionPreset> = {
  editorial: {
    name: 'editorial',
    entryFrames: 14,
    exitFrames: 10,
    ease: EASE.editorialOut,
    easeName: 'editorialOut',
    magnitudePx: 34,
    scaleFrom: 0.985,
    camera: 'slowDolly (2–4% push over shot) or stillness',
    useCases: ['Documentary headlines', 'Magazine splits', 'Opening hooks'],
    mistakes: ['Bouncing text', 'Over-long slide distances (>90px)'],
  },
  scientific: {
    name: 'scientific',
    entryFrames: 12,
    exitFrames: 9,
    ease: EASE.scientific,
    easeName: 'scientific',
    magnitudePx: 22,
    scaleFrom: 0.96,
    camera: 'topDown, orbit, or locked tripod for exact comparisons',
    useCases: ['Orbits', 'Cross-sections', 'Counters', 'Vector diagrams'],
    mistakes: ['Elastic overshoot distorting real values', 'Handheld shake on data'],
  },
  emotional: {
    name: 'emotional',
    entryFrames: 22,
    exitFrames: 18,
    ease: EASE.gentle,
    easeName: 'gentle',
    magnitudePx: 18,
    scaleFrom: 1.0,
    camera: 'quiet slowDolly or held framing',
    useCases: ['Human memories', 'Ending reflections', 'Fraunces Italic quotes'],
    mistakes: ['Fast snappy cuts', 'Flashy transitions breaking intimacy'],
  },
  energetic: {
    name: 'energetic',
    entryFrames: 9,
    exitFrames: 7,
    ease: EASE.power4Out,
    easeName: 'power4Out',
    magnitudePx: 52,
    scaleFrom: 0.92,
    camera: 'pushThrough or whip motionMatch',
    useCases: ['Escalating countdowns', 'Future tech reveals', 'Rapid montage beats'],
    mistakes: ['Using energetic timing on every scene without rest beats'],
  },
  mechanical: {
    name: 'mechanical',
    entryFrames: 8,
    exitFrames: 6,
    ease: EASE.snappy,
    easeName: 'snappy',
    magnitudePx: 26,
    scaleFrom: 0.97,
    camera: 'locked tracking along axis',
    useCases: ['AI interfaces', 'Clocks', 'Telemetry', 'Precise engineering'],
    mistakes: ['Floaty drift that weakens precision feel'],
  },
  organic: {
    name: 'organic',
    entryFrames: 18,
    exitFrames: 14,
    ease: EASE.editorialInOut,
    easeName: 'editorialInOut',
    magnitudePx: 24,
    scaleFrom: 0.98,
    camera: 'gentle parallax drift across atmospheric planes',
    useCases: ['Biology', 'Water', 'Weather', 'Rain & clouds'],
    mistakes: ['Linear robotic movement on living subjects'],
  },
  suspense: {
    name: 'suspense',
    entryFrames: 20,
    exitFrames: 12,
    ease: EASE.suspense,
    easeName: 'suspense',
    magnitudePx: 14,
    scaleFrom: 1.03,
    camera: 'ultra-slow push-in leading into stillness before reveal',
    useCases: ['Countdowns', 'Unknown discoveries', 'Pre-revelation silence'],
    mistakes: ['Cutting away before tension settles'],
  },
  reflective: {
    name: 'reflective',
    entryFrames: 26,
    exitFrames: 20,
    ease: EASE.gentle,
    easeName: 'gentle',
    magnitudePx: 12,
    scaleFrom: 1.0,
    camera: 'held wide plate matching opening composition',
    useCases: ['Psychological questions', 'Closing loops', 'Open ethical dilemmas'],
    mistakes: ['Crowded multi-card endings', 'Abrupt music cutoffs'],
  },
};
