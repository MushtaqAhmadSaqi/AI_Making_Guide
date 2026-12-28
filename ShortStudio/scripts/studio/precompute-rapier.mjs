#!/usr/bin/env node
/**
 * ShortStudio V3 — Deterministic Rapier 3D Drop Cache Generator
 * Usage:
 *   node scripts/studio/precompute-rapier.mjs [--out episodes/tools-check/rapier-cache.json] [--height 1.25] [--gravity 9.81] [--restitution 0.28] [--frames 120]
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {precomputeRapierDrop} from '../../src/studio/v3/physics/rapierDrop.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const getOpt = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const outRel = getOpt('--out', 'episodes/tools-check/rapier-cache.json');
const startBottomHeightM = Number(getOpt('--height', '1.25'));
const gravity = Number(getOpt('--gravity', '9.81'));
const restitution = Number(getOpt('--restitution', '0.28'));
const totalFrames = Number(getOpt('--frames', '120'));
const fps = Number(getOpt('--fps', '30'));

const cache = await precomputeRapierDrop({
  startBottomHeightM,
  gravity,
  restitution,
  totalFrames,
  fps,
});

const outPath = path.resolve(root, outRel);
fs.mkdirSync(path.dirname(outPath), {recursive: true});
fs.writeFileSync(outPath, JSON.stringify(cache, null, 2));

const delta = Math.abs(cache.firstImpactSec - cache.analyticFirstImpactSec);
console.log(`RAPIER CACHE OK: ${outPath}`);
console.log(`  Analytic first impact: ${cache.analyticFirstImpactSec.toFixed(4)}s`);
console.log(`  Rapier first impact:   ${cache.firstImpactSec.toFixed(4)}s (frame ${cache.firstImpactFrame}, diff=${(delta * 1000).toFixed(1)}ms)`);
console.log(`  Rapier second impact:  ${cache.secondImpactSec ?? 'none'}s (frame ${cache.secondImpactFrame ?? 'none'})`);
if (delta > 1 / fps) {
  console.error(`ERROR: Rapier impact diverged from analytic solution by ${delta.toFixed(4)}s (> 1 frame)`);
  process.exit(1);
}
