#!/usr/bin/env node
/**
 * ShortStudio V3 — Contact Sheet & Transition Seam Sheet Generator
 * Usage:
 *   node scripts/studio/contact-sheet.mjs <video.mp4> --out sheet.jpg [--grid 4x4] [--times 0.5,2.0,...] [--seams 1.2,3.4] [--fps 30] [--width 270]
 */
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';
const ffprobe = fs.existsSync(path.join(localBin, 'ffprobe')) ? path.join(localBin, 'ffprobe') : 'ffprobe';

import {fileURLToPath} from 'node:url';
const font=fileURLToPath(new URL('../../public/fonts/DMSans-Variable.ttf',import.meta.url));
const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--'));
if (!input || !fs.existsSync(input)) {
  console.error('Usage: node scripts/studio/contact-sheet.mjs <video.mp4> --out <out.jpg> [--grid 4x4 | --times t1,t2 | --seams s1,s2]');
  process.exit(1);
}

const getOpt = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const outPath = getOpt('--out', path.join(path.dirname(input), 'contact-sheet.jpg'));
const grid = getOpt('--grid', '4x4');
const timesOpt = getOpt('--times', '');
const seamsOpt = getOpt('--seams', '');
const fps = Number(getOpt('--fps', '30'));
const tileW = Number(getOpt('--width', '270'));

const probe = JSON.parse(
  execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', input], {encoding: 'utf8'}),
);
const duration = Number(probe.format?.duration || 1);
fs.mkdirSync(path.dirname(outPath), {recursive: true});

if (seamsOpt) {
  const seams = seamsOpt.split(',').map(Number).filter(Number.isFinite);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-seams-'));
  const frames = [];
  for (const s of seams) {
    for (const delta of [-6, 0, 6]) {
      const t = Math.max(0, Math.min(duration - 1 / fps, (Math.round(s * fps) + delta) / fps));
      const fPath = path.join(tmpDir, `f_${String(frames.length).padStart(3, '0')}.png`);
      const label = `${t.toFixed(2)}s ${delta >= 0 ? '+' : ''}${delta}f`;
      const vf = `scale=${tileW}:-1,drawtext=fontfile='${font}':text='${label}':x=6:y=6:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=3`;
      const res = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', (Math.floor(t*1e6)/1e6).toString(), '-i', input, '-frames:v', '1', '-vf', vf, fPath], {timeout: 15000});
      if (res.status !== 0) {
        execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', (Math.floor(t*1e6)/1e6).toString(), '-i', input, '-frames:v', '1', '-vf', `scale=${tileW}:-1`, fPath]);
      }
      frames.push(fPath);
    }
  }
  const cols = 6; // 2 seams per row (3 frames each)
  const rows = Math.ceil(frames.length / cols);
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', path.join(tmpDir, 'f_%03d.png'), '-vf', `tile=${cols}x${rows}`, '-frames:v', '1', outPath]);
  fs.rmSync(tmpDir, {recursive: true, force: true});
  console.log(`OK seam sheet: ${outPath} (${frames.length} frames, ${cols}x${rows})`);
  process.exit(0);
}

if (timesOpt) {
  const times = timesOpt.split(',').map(Number).filter(Number.isFinite);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-times-'));
  times.forEach((t, idx) => {
    const clamped = Math.max(0, Math.min(duration - 0.04, t));
    const fPath = path.join(tmpDir, `t_${String(idx).padStart(3, '0')}.png`);
    const vf = `scale=${tileW}:-1,drawtext=fontfile='${font}':text='${clamped.toFixed(2)}s':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=3`;
    const res = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', clamped.toFixed(3), '-i', input, '-frames:v', '1', '-vf', vf, fPath]);
    if (res.status !== 0) {
      execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', clamped.toFixed(3), '-i', input, '-frames:v', '1', '-vf', `scale=${tileW}:-1`, fPath]);
    }
  });
  const [colsStr, rowsStr] = grid.split('x');
  const cols = Number(colsStr) || Math.min(4, times.length);
  const rows = Number(rowsStr) || Math.ceil(times.length / cols);
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', path.join(tmpDir, 't_%03d.png'), '-vf', `tile=${cols}x${rows}`, '-frames:v', '1', outPath]);
  fs.rmSync(tmpDir, {recursive: true, force: true});
  console.log(`OK timed sheet: ${outPath} (${times.length} frames, ${cols}x${rows})`);
  process.exit(0);
}

const [colsStr, rowsStr] = grid.split('x');
const cols = Number(colsStr) || 4;
const rows = Number(rowsStr) || 4;
const total = cols * rows;
const fpsSample = (total / duration).toFixed(5);
const vf = `fps=${fpsSample},scale=${tileW}:-1,drawtext=fontfile='${font}':text=%{pts\\\\:flt}s:x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=3,tile=${cols}x${rows}`;
let res = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vf', vf, '-frames:v', '1', outPath]);
if (res.status !== 0) {
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vf', `fps=${fpsSample},scale=${tileW}:-1,tile=${cols}x${rows}`, '-frames:v', '1', outPath]);
}
console.log(`OK contact sheet: ${outPath} (${grid})`);
