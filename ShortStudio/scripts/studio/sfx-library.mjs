#!/usr/bin/env node
/**
 * ShortStudio V3 — Procedural SFX & Domain Ambient Bed Generator
 * Creates cached 48 kHz stereo WAV assets inside public/studio/sfx/ using FFmpeg lavfi.
 * Zero copyrighted downloads, zero API cost.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'public/studio/sfx');
fs.mkdirSync(outDir, {recursive: true});

const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';

function gen(name, lavfiArgs, af) {
  const dest = path.join(outDir, `${name}.wav`);
  if (fs.existsSync(dest)) return;
  const cmd = ['-y', '-hide_banner', '-loglevel', 'error', ...lavfiArgs];
  if (af) cmd.push('-af', af);
  cmd.push('-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', dest);
  execFileSync(ffmpeg, cmd);
  console.log(`SFX OK: ${name}.wav`);
}

// One-shot SFX
gen('soft-whoosh', ['-f', 'lavfi', '-i', 'anoisesrc=d=0.65:c=pink:a=0.4:s=11'], 'bandpass=f=680:width_type=h:w=900,afade=t=in:st=0:d=0.22,afade=t=out:st=0.28:d=0.37,volume=0.55');
gen('sub-impact', ['-f', 'lavfi', '-i', 'sine=f=54:d=1.4'], 'afade=t=in:st=0:d=0.015,afade=t=out:st=0.08:d=1.32,lowpass=f=140,volume=0.72');
gen('clock-tick', ['-f', 'lavfi', '-i', 'sine=f=1420:d=0.06'], 'afade=t=in:st=0:d=0.002,afade=t=out:st=0.006:d=0.054,volume=0.42');
gen('glass-ting', ['-f', 'lavfi', '-i', 'sine=f=1760:d=1.2'], 'afade=t=in:st=0:d=0.005,afade=t=out:st=0.02:d=1.18,aecho=0.8:0.7:120:0.35,volume=0.28');
gen('shimmer', ['-f', 'lavfi', '-i', 'sine=f=880:d=2.2'], 'tremolo=f=5:d=0.45,afade=t=in:st=0:d=0.4,afade=t=out:st=0.9:d=1.3,aecho=0.8:0.8:180:0.4,volume=0.18');
gen('riser', ['-f', 'lavfi', '-i', 'anoisesrc=d=2.4:c=white:a=0.22:s=27'], 'highpass=f=320,lowpass=f=3600,afade=t=in:st=0:d=2.2,afade=t=out:st=2.2:d=0.2,volume=0.32');
gen('room-tone', ['-f', 'lavfi', '-i', 'anoisesrc=d=12:c=brown:a=0.12:s=33'], 'lowpass=f=240,volume=0.22');
gen('rain-bed', ['-f', 'lavfi', '-i', 'anoisesrc=d=16:c=pink:a=0.28:s=44'], 'highpass=f=550,lowpass=f=4800,volume=0.24');

// 9 Domain Ambient Beds (30s stereo pads — subtle harmonic drones, never overpowering dialogue)
const beds = [
  ['bed-space', 55, 82.41, 110, 'lowpass=f=480,aecho=0.8:0.85:420:0.45'],
  ['bed-discovery', 110, 164.81, 220, 'lowpass=f=680,aecho=0.8:0.8:300:0.38'],
  ['bed-suspense', 49, 51.91, 98, 'lowpass=f=340,tremolo=f=0.4:d=0.35'],
  ['bed-emotional', 130.81, 196.0, 246.94, 'lowpass=f=760,aecho=0.8:0.85:380:0.42'],
  ['bed-futuristic', 73.42, 146.83, 220, 'bandpass=f=360:width_type=h:w=520,tremolo=f=1.2:d=0.25'],
  ['bed-nature', 98, 146.83, 196, 'lowpass=f=540,aecho=0.8:0.75:280:0.35'],
  ['bed-physics', 65.41, 98, 130.81, 'lowpass=f=440,aecho=0.8:0.8:320:0.38'],
  ['bed-mystery', 61.74, 92.5, 116.54, 'lowpass=f=390,aecho=0.8:0.88:460:0.48'],
  ['bed-optimistic', 146.83, 220, 293.66, 'lowpass=f=880,aecho=0.8:0.82:320:0.4'],
];

for (const [name, f1, f2, f3, af] of beds) {
  const dest = path.join(outDir, `${name}.wav`);
  if (fs.existsSync(dest)) continue;
  execFileSync(ffmpeg, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'lavfi', '-i', `sine=f=${f1}:d=30`,
    '-f', 'lavfi', '-i', `sine=f=${f2}:d=30`,
    '-f', 'lavfi', '-i', `sine=f=${f3}:d=30`,
    '-filter_complex', `[0:a][1:a][2:a]amix=inputs=3:weights=0.5 0.3 0.2,${af},afade=t=in:st=0:d=1.2,afade=t=out:st=28.0:d=2.0,volume=0.35`,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', dest,
  ]);
  console.log(`BED OK: ${name}.wav`);
}

console.log(`All procedural SFX & domain beds ready in ${outDir}`);
