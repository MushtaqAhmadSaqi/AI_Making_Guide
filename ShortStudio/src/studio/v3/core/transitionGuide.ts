/**
 * ShortStudio V3 — Narrative Transition Selection Guide
 * Maps scene-to-scene relationships to motivated cinematic transitions.
 */

export type TransitionId =
  | 'hard-cut'
  | 'atmospheric-dissolve'
  | 'push-through'
  | 'shape-match'
  | 'color-match'
  | 'motion-match'
  | 'foreground-wipe'
  | 'subject-mask'
  | 'focus-rack'
  | 'light-bloom'
  | 'shadow-sweep'
  | 'typography-through'
  | 'time-jump'
  | 'diagram-morph'
  | 'three-d-camera'
  | 'j-cut'
  | 'l-cut'
  | 'seamless-loop';

export interface TransitionQuery {
  relationship: string;
  sharedShape?: boolean;
  sharedColor?: boolean;
  motionVector?: boolean;
  audioLead?: 'incoming' | 'outgoing' | 'none';
  isLoopEnd?: boolean;
  isDiagramEvolution?: boolean;
  isTemporalJump?: boolean;
  isSpacePush?: boolean;
}

export interface TransitionRule {
  id: TransitionId;
  useWhen: string;
  avoidWhen: string;
  defaultFrames: number;
}

export const TRANSITION_RULES: readonly TransitionRule[] = [
  {id: 'shape-match', useWhen: 'Adjacent scenes share a circular/geometric silhouette (eye→lens, moon→cup, ball→planet)', avoidWhen: 'No clear anchor geometry exists', defaultFrames: 14},
  {id: 'push-through', useWhen: 'Geographic/scale entry moving from macro or wide into interior detail', avoidWhen: 'Consecutive shots have opposite scale directions', defaultFrames: 16},
  {id: 'motion-match', useWhen: 'Outgoing and incoming subjects share direction & speed (12% partial travel, mirrored power4)', avoidWhen: 'Scene needs calm stillness', defaultFrames: 10},
  {id: 'color-match', useWhen: 'Dominant hue bridges two unrelated environments seamlessly', avoidWhen: 'High-contrast tonal break is desired', defaultFrames: 14},
  {id: 'foreground-wipe', useWhen: 'A real foreground pillar, silhouette, or shadow passes the lens', avoidWhen: 'No motivated foreground object exists', defaultFrames: 12},
  {id: 'subject-mask', useWhen: 'Revealing the next scene inside a keyed person/object contour', avoidWhen: 'Edges are noisy or hair cutout is rough', defaultFrames: 14},
  {id: 'focus-rack', useWhen: 'Optical depth shift between foreground quote and background world', avoidWhen: 'Fast energetic montage', defaultFrames: 12},
  {id: 'light-bloom', useWhen: 'Warm emotional revelation (amber glow max 0.35 opacity — never white flash)', avoidWhen: 'Repeated back-to-back or in clinical diagrams', defaultFrames: 16},
  {id: 'shadow-sweep', useWhen: 'Day-to-night, darkening crisis, or eclipse transitions', avoidWhen: 'Optimistic upbeat cuts', defaultFrames: 16},
  {id: 'typography-through', useWhen: 'Zooming through a hero word counter into the next full-bleed plate', avoidWhen: 'Used more than once per episode', defaultFrames: 18},
  {id: 'time-jump', useWhen: 'Pause, speed ramp, or jump-cut in elapsed clock time', avoidWhen: 'Continuous real-time dialogue', defaultFrames: 12},
  {id: 'diagram-morph', useWhen: 'One scientific plot or cross-section evolves into the next state', avoidWhen: 'Switching to live-action/photo plate', defaultFrames: 14},
  {id: 'three-d-camera', useWhen: 'Flying a single Three.js camera between two framed orbital targets', avoidWhen: 'Two separate WebGL contexts (exceeds RAM budget)', defaultFrames: 24},
  {id: 'atmospheric-dissolve', useWhen: 'Quiet reflective mood shift between compatible palettes', avoidWhen: 'Fast narrative twist', defaultFrames: 18},
  {id: 'j-cut', useWhen: 'Incoming narration/ambience leads the picture by 6–15 frames', avoidWhen: 'Hard comedic/shock beats', defaultFrames: 10},
  {id: 'l-cut', useWhen: 'Outgoing voice/music lingers under incoming visual payoff', avoidWhen: 'Abrupt silence beat before climax', defaultFrames: 10},
  {id: 'hard-cut', useWhen: 'Crisp cut on spoken consonant or visual punchline (workhorse of cinema)', avoidWhen: 'Mid-syllable without motivation', defaultFrames: 0},
  {id: 'seamless-loop', useWhen: 'Ending frame matches opening composition/lighting for replay loop', avoidWhen: 'Narrative requires stark finality', defaultFrames: 12},
];

export const EXAMPLE_MATCH_PAIRS: readonly {from: string; to: string; primary: TransitionId}[] = [
  {from: 'Human eye', to: 'Camera lens', primary: 'shape-match'},
  {from: 'Moon', to: 'Coffee cup', primary: 'shape-match'},
  {from: 'Cricket ball', to: 'Planet Earth', primary: 'shape-match'},
  {from: 'Clock', to: 'Orbital diagram', primary: 'shape-match'},
  {from: 'Water droplet', to: 'Ocean', primary: 'push-through'},
  {from: 'Neural signal', to: 'Digital data', primary: 'color-match'},
  {from: 'Printed photograph', to: 'Childhood scene', primary: 'push-through'},
];

export function selectTransition(q: TransitionQuery): TransitionId[] {
  const ranked: TransitionId[] = [];
  const push = (id: TransitionId) => {
    if (!ranked.includes(id)) ranked.push(id);
  };
  const rel = q.relationship.toLowerCase();

  if (q.isLoopEnd) push('seamless-loop');
  if (q.sharedShape) push('shape-match');
  if (q.isDiagramEvolution) push('diagram-morph');
  if (q.isTemporalJump || rel.includes('time') || rel.includes('pause') || rel.includes('clock')) push('time-jump');
  if (q.isSpacePush || rel.includes('droplet') || rel.includes('ocean') || rel.includes('photo') || rel.includes('zoom')) {
    push('push-through');
  }
  if (q.motionVector) push('motion-match');
  if (q.sharedColor || rel.includes('neural') || rel.includes('digital')) push('color-match');
  if (q.audioLead === 'incoming') push('j-cut');
  if (q.audioLead === 'outgoing') push('l-cut');
  if (rel.includes('eye') || rel.includes('lens') || rel.includes('moon') || rel.includes('cup') || rel.includes('orbit')) {
    push('shape-match');
  }
  if (rel.includes('memory') || rel.includes('reflect')) push('atmospheric-dissolve');
  if (rel.includes('reveal') || rel.includes('warm')) push('light-bloom');
  push('hard-cut');
  return ranked;
}
