#!/usr/bin/env node
/**
 * ShortStudio V3 — Chroma-Key Subject Cutout Utility
 * Converts a generated #00FF00 green-screen portrait into a clean alpha PNG
 * with despill so foreground subjects layer cleanly over DepthTypography.
 *
 * Usage: node scripts/studio/cutout.mjs <input.png|jpg> <output.png> [--color 0x00ff00] [--similarity 0.28] [--blend 0.08]
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';

const args = process.argv.slice(2);
const input = args[0];
const output = args[1];
if (!input || !output || !fs.existsSync(input)) {
  console.error('Usage: node scripts/studio/cutout.mjs <input.png|jpg> <output.png> [--color 0x00ff00] [--similarity 0.28] [--blend 0.08]');
  process.exit(1);
}

const getOpt = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const color = getOpt('--color', '0x00ff00');
const similarity = getOpt('--similarity', '0.28');
const blend = getOpt('--blend', '0.08');

fs.mkdirSync(path.dirname(output), {recursive: true});
const vf = `format=rgba,colorkey=${color}:${similarity}:${blend},despill=type=green:mix=0.65:expand=0.1`;
execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vf', vf, '-frames:v', '1', output]);
console.log(`CUTOUT OK: ${output} (colorkey=${color}:${similarity}:${blend} + despill)`);
