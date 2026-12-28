#!/usr/bin/env node
/**
 * ShortStudio V3 — Professional FFmpeg Audio Mixer
 * - Per-line loudness pre-normalization (-18 LUFS)
 * - Exact adelay placement + subtle speaker stereo pan
 * - Music / ambience ducking via sidechaincompress keyed by voice bus
 * - Silence windows (intentional beats before big reveals)
 * - Two-pass EBU R128 loudnorm to I=-14 LUFS, TP=-1.5 dBTP, 48 kHz stereo
 *
 * Usage: node scripts/studio/mix.mjs <mix-spec.json>
 */
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';

const specPath = process.argv[2];
if (!specPath || !fs.existsSync(specPath)) {
  console.error('Usage: node scripts/studio/mix.mjs <mix-spec.json>');
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const durationSec = Number(spec.durationSec || 30);
const targetLufs = Number(spec.targetLufs ?? -14);
const targetTp = Number(spec.targetTruePeak ?? -1.5);
const outWav = path.resolve(root, spec.outWav);
fs.mkdirSync(path.dirname(outWav), {recursive: true});

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-mix-'));

try {
  // 1) Load voice timeline if referenced
  let voiceLines = spec.voices || [];
  if (spec.voiceTimeline) {
    const vt = JSON.parse(fs.readFileSync(path.resolve(root, spec.voiceTimeline), 'utf8'));
    voiceLines = vt.lines;
  }

  // 2) Build voice bus (each line pre-normalized to -18 LUFS + speaker EQ + pan + adelay)
  const voiceWav = path.join(tmpDir, 'voice-bus.wav');
  if (voiceLines.length === 0) {
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', `anullsrc=r=48000:cl=stereo`, '-t', String(durationSec), voiceWav]);
  } else {
    const inputs = [];
    const filters = [];
    const labels = [];
    voiceLines.forEach((v, idx) => {
      const relative=v.file?.startsWith('episodes/')&&spec.voiceTimeline?'public/'+v.file:v.file;
      const file=relative&&fs.existsSync(path.resolve(root,relative))?path.resolve(root,relative):v.absFile;
      if(!file||!fs.existsSync(file))throw Error('Missing voice '+v.file);
      if(v.endSec>durationSec+0.001)throw Error('Voice extends past mix '+v.file);
      inputs.push('-i', file);
      const delayMs = Math.max(0, Math.round(Number(v.startSec || 0) * 1000));
      const pan = Math.max(-0.5, Math.min(0.5, Number(v.pan ?? 0)));
      const lGain = (1 - Math.max(0, pan) * 0.35).toFixed(3);
      const rGain = (1 - Math.max(0, -pan) * 0.35).toFixed(3);
      const eq = v.eqFilter ? `${v.eqFilter},` : '';
      filters.push(
        `[${idx}:a]${eq}loudnorm=I=-18:TP=-2.0:LRA=7,aformat=sample_rates=48000:channel_layouts=stereo,pan=stereo|c0=${lGain}*c0|c1=${rGain}*c1,adelay=${delayMs}|${delayMs},apad=whole_dur=${durationSec}[v${idx}]`,
      );
      labels.push(`[v${idx}]`);
    });
    const mixFilter = `${filters.join(';')};${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${durationSec}[vout]`;
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', mixFilter, '-map', '[vout]', '-ar', '48000', '-ac', '2', voiceWav]);
  }

  // 3) Build ambience/music bed + silence windows
  const bedWav = path.join(tmpDir, 'bed-bus.wav');
  const bedFile = spec.bed?.file ? path.resolve(root, spec.bed.file) : null;
  if(bedFile&&!fs.existsSync(bedFile))throw Error('Missing bed '+bedFile);
  if (bedFile) {
    const vol = Number(spec.bed.volume ?? 0.24);
    const muteExprs = (spec.bed.silenceWindows || [])
      .map(([a, b]) => `volume=enable='between(t,${a},${b})':volume=0`)
      .join(',');
    const muteChain = muteExprs ? `,${muteExprs}` : '';
    execFileSync(ffmpeg, [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-stream_loop', '-1', '-i', bedFile,
      '-af', `aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${durationSec},volume=${vol}${muteChain},afade=t=in:st=0:d=0.6,afade=t=out:st=${Math.max(0, durationSec - 1.2)}:d=1.2`,
      '-ar', '48000', '-ac', '2', bedWav,
    ]);
  } else {
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(durationSec), bedWav]);
  }

  // 4) Build SFX bus
  const sfxWav = path.join(tmpDir, 'sfx-bus.wav');
  const sfxList = spec.sfx || [];
  if (sfxList.length === 0) {
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(durationSec), sfxWav]);
  } else {
    const inputs = [];
    const filters = [];
    const labels = [];
    sfxList.forEach((s, idx) => {
      const file = path.resolve(root, s.file);
      inputs.push('-i', file);
      const delayMs = Math.max(0, Math.round(Number(s.timeSec || 0) * 1000));
      const vol = Number(s.volume ?? 0.35);
      const trim = s.durationSec ? `atrim=0:${s.durationSec},afade=t=out:st=${Math.max(0, s.durationSec - 0.15)}:d=0.15,` : '';
      filters.push(
        `[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,${trim}volume=${vol},adelay=${delayMs}|${delayMs},apad=whole_dur=${durationSec}[s${idx}]`,
      );
      labels.push(`[s${idx}]`);
    });
    const f = `${filters.join(';')};${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${durationSec}[sout]`;
    execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', f, '-map', '[sout]', '-ar', '48000', '-ac', '2', sfxWav]);
  }

  // 5) Sidechain duck bed under voice bus, then combine with SFX
  const preMaster = path.join(tmpDir, 'premaster.wav');
  const scFilter = [
    '[0:a]asplit=2[vkey][vmain]',
    '[1:a][vkey]sidechaincompress=threshold=0.04:ratio=6:attack=25:release=320:makeup=1[bed_duck]',
    `[vmain][bed_duck][2:a]amix=inputs=3:normalize=0:duration=longest,atrim=0:${durationSec},alimiter=limit=0.92[out]`,
  ].join(';');
  execFileSync(ffmpeg, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', voiceWav, '-i', bedWav, '-i', sfxWav,
    '-filter_complex', scFilter, '-map', '[out]', '-ar', '48000', '-ac', '2', preMaster,
  ]);

  // 6) Two-pass EBU R128 loudnorm -> exact -14 LUFS / <= -1.5 dBTP
  const pass1 = spawnSync(ffmpeg, [
    '-hide_banner', '-nostats', '-i', preMaster,
    '-af', `loudnorm=I=${targetLufs}:TP=${targetTp}:LRA=11:print_format=json`,
    '-f', 'null', '-',
  ], {encoding: 'utf8'});
  const jsonMatch = (pass1.stderr || '').match(/\{[\s\S]*\}/);
  let normFilter = `loudnorm=I=${targetLufs}:TP=${targetTp}:LRA=11`;
  if (jsonMatch) {
    const m = JSON.parse(jsonMatch[0]);
    normFilter = `loudnorm=I=${targetLufs}:TP=${targetTp}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  }
  execFileSync(ffmpeg, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', preMaster,
    '-af', normFilter,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav,
  ]);

  // 7) Measure final master loudness with ebur128
  const meas = spawnSync(ffmpeg, ['-hide_banner', '-nostats', '-i', outWav, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'});
  const txt = meas.stderr || '';
  const iMatches = txt.match(/I:\s*(-?[0-9.]+)\s*LUFS/g) || [];
  const tpMatches = txt.match(/Peak:\s*(-?[0-9.]+)\s*dBFS/g) || [];
  const finalLufs = iMatches[iMatches.length - 1] || 'n/a';
  const finalPeak = tpMatches[tpMatches.length - 1] || 'n/a';
  console.log(`MASTER OK: ${outWav} (${durationSec}s, 48kHz stereo)`);
  console.log(`  Loudness: ${finalLufs} | True Peak: ${finalPeak}`);
} finally {
  fs.rmSync(tmpDir, {recursive: true, force: true});
}
