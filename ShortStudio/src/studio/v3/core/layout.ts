/**
 * ShortStudio V3 — Format, Safe Area & Typography Scale Constants
 */

export const FORMAT = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

export const SAFE = {
  xMin: 90,
  xMax: 920,
  yMin: 220,
  yMax: 1480,
  width: 830,
  height: 1260,
  centerX: 505,
  centerY: 850,
} as const;

export const TYPE_SCALE = {
  heroMin: 90,
  heroMax: 140,
  numberMin: 160,
  numberMax: 300,
  italicMin: 95,
  italicMax: 150,
  secondaryMin: 72,
  secondaryMax: 100,
  captionMin: 52,
  captionMax: 68,
  monoMin: 34,
  monoMax: 44,
} as const;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}

export interface SafeViolation {
  side: 'left' | 'right' | 'top' | 'bottom';
  px: number;
  label: string;
}

export function checkSafe(box: Box, safe = SAFE): SafeViolation[] {
  const out: SafeViolation[] = [];
  const name = box.label ?? 'element';
  if (box.x < safe.xMin) out.push({side: 'left', px: safe.xMin - box.x, label: name});
  if (box.x + box.width > safe.xMax) out.push({side: 'right', px: box.x + box.width - safe.xMax, label: name});
  if (box.y < safe.yMin) out.push({side: 'top', px: safe.yMin - box.y, label: name});
  if (box.y + box.height > safe.yMax) out.push({side: 'bottom', px: box.y + box.height - safe.yMax, label: name});
  return out;
}
