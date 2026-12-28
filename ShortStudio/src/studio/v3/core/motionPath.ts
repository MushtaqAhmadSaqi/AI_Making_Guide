/**
 * ShortStudio V3 — Deterministic Motion Paths
 * Pure quadratic/cubic Bezier & polyline evaluators with tangent angles.
 */

import {clamp01, lerp} from './easing.ts';

export interface Point2D {
  x: number;
  y: number;
}

export interface PathSample {
  x: number;
  y: number;
  dx: number;
  dy: number;
  angleDeg: number;
}

export function evalQuadraticBezier(p0: Point2D, p1: Point2D, p2: Point2D, rawT: number): PathSample {
  const t = clamp01(rawT);
  const mt = 1 - t;
  const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
  const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
  const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return {x, y, dx, dy, angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI};
}

export function evalCubicBezier(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D, rawT: number): PathSample {
  const t = clamp01(rawT);
  const mt = 1 - t;
  const x = mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x;
  const y = mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y;
  const dx =
    3 * mt * mt * (p1.x - p0.x) +
    6 * mt * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * mt * mt * (p1.y - p0.y) +
    6 * mt * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);
  return {x, y, dx, dy, angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI};
}

export function evalPolyline(points: readonly Point2D[], rawT: number): PathSample {
  if (points.length === 0) return {x: 0, y: 0, dx: 0, dy: 0, angleDeg: 0};
  if (points.length === 1) return {x: points[0].x, y: points[0].y, dx: 0, dy: 0, angleDeg: 0};
  const t = clamp01(rawT);
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    lengths.push(len);
    total += len;
  }
  if (total <= 1e-9) {
    return {x: points[0].x, y: points[0].y, dx: 0, dy: 0, angleDeg: 0};
  }
  const target = t * total;
  let accum = 0;
  for (let i = 0; i < lengths.length; i++) {
    const seg = lengths[i];
    if (accum + seg >= target || i === lengths.length - 1) {
      const localT = seg > 1e-9 ? clamp01((target - accum) / seg) : 0;
      const a = points[i];
      const b = points[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      return {
        x: lerp(a.x, b.x, localT),
        y: lerp(a.y, b.y, localT),
        dx,
        dy,
        angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
      };
    }
    accum += seg;
  }
  const last = points[points.length - 1];
  return {x: last.x, y: last.y, dx: 0, dy: 0, angleDeg: 0};
}
