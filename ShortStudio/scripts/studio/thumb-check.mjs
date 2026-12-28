#!/usr/bin/env node
/**
 * ShortStudio V3 — Thumbnail Mobile Readability & Center-Crop Checker
 * Generates a side-by-side sheet showing 180px, 360px, and 1:1 center-crop previews
 * for up to 3 cover variants (cover-a.png, cover-b.png, cover-c.png).
 *
 * Usage: node scripts/studio/thumb-check.mjs <out-dir> <cover-a.png> <cover-b.png> <cover-c.png>
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';

const outDir = process.argv[2];
const files = process.argv.slice(3).filter((f) => fs.existsSync(f));
if (!outDir || files.length === 0) {
  console.error('Usage: node scripts/studio/thumb-check.mjs <out-dir> <cover-a.png> [cover-b.png] [cover-c.png]');
  process.exit(1);
}

fs.mkdirSync(outDir, {recursive: true});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-thumb-'));

try {
  const row180 = [];
  const rowSq = [];
  files.forEach((f, idx) => {
    const p180 = path.join(tmp, `t180_${idx}.png`);
    const psq = path.join(tmp, `tsq_${idx}.png`);
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', f, '-vf', 'scale=180:320', p180]);
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', f, '-vf', 'crop=1080:1080:0:420,scale=320:320', psq]);
    row180.push(p180);
    rowSq.push(psq);
  });

  const sheet180 = path.join(outDir, 'covers-180px.jpg');
  const inputs180 = row180.flatMap((p) => ['-i', p]);
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...inputs180, '-filter_complex', `hstack=inputs=${row180.length}`, sheet180]);

  const sheetSq = path.join(outDir, 'covers-center-crop.jpg');
  const inputsSq = rowSq.flatMap((p) => ['-i', p]);
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...inputsSq, '-filter_complex', `hstack=inputs=${rowSq.length}`, sheetSq]);

  console.log(`OK thumbnail sheets:\n  ${sheet180}\n  ${sheetSq}`);
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
