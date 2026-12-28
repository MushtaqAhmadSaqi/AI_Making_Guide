#!/usr/bin/env node
/**
 * ShortStudio V3 — Comprehensive Automated QA Gate
 * Checks: ffprobe resolution/fps/duration/codec, full decode, blackdetect & freezedetect
 * (honoring intentional dark/still windows), ebur128 loudness & true peak, audio stream,
 * caption validation, contact sheet, transition seam sheet, and 360px mobile frame.
 *
 * Usage:
 *   node scripts/studio/qa.mjs <video.mp4> [--expect-duration 25] [--fps 30] [--res 1080x1920]
 *     [--intentional-dark 12-15] [--seams 3.0,7.0,12.0,19.0] [--captions path/to/captions.json]
 */
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateCues} from '../../src/studio/v3/core/captions.ts';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';
const ffprobe = fs.existsSync(path.join(localBin, 'ffprobe')) ? path.join(localBin, 'ffprobe') : 'ffprobe';

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--'));
if (!input || !fs.existsSync(input)) {
  console.error('Usage: node scripts/studio/qa.mjs <video.mp4> [--expect-duration 25] [--fps 30] [--res 1080x1920] [--seams 3,7,12] [--captions path]');
  process.exit(1);
}

const getOpt = (flag, fallback = null) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const expectDur = getOpt('--expect-duration') ? Number(getOpt('--expect-duration')) : null;
const expectFps = getOpt('--fps') ? Number(getOpt('--fps')) : null;
const expectRes = getOpt('--res');
const seamsOpt = getOpt('--seams');
const captionsPath = getOpt('--captions');
const darkWindows = (getOpt('--intentional-dark', '') || '')
  .split(',')
  .filter(Boolean)
  .map((s) => s.split('-').map(Number));

const outDir = path.resolve(getOpt('--out-dir',path.dirname(input)));
fs.mkdirSync(outDir,{recursive:true});
const probe = JSON.parse(
  execFileSync(
    ffprobe,
    ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,nb_frames,color_space,color_transfer,color_primaries,duration', '-of', 'json', input],
    {encoding: 'utf8'},
  ),
);

const vid = probe.streams.find((s) => s.width);
const aud = probe.streams.find((s) => s.sample_rate);
const duration = Number(probe.format?.duration || 0);
const [fpsNum, fpsDen] = (vid?.r_frame_rate || '30/1').split('/').map(Number);
const fpsVal = fpsDen ? fpsNum / fpsDen : fpsNum;
const actualRes = vid ? `${vid.width}x${vid.height}` : 'none';
const checks = [];
const addCheck = (name, pass, detail) => checks.push({name, pass, detail});

addCheck('video-stream', Boolean(vid), `${actualRes} @ ${fpsVal.toFixed(2)}fps ${vid?.codec_name} (${vid?.pix_fmt})`);
if (expectRes) addCheck('resolution', actualRes === expectRes, `actual=${actualRes}, expected=${expectRes}`);
if (expectFps) addCheck('fps', Math.abs(fpsVal - expectFps) < 0.05, `actual=${fpsVal.toFixed(2)}, expected=${expectFps}`);
if (expectDur) addCheck('duration', Math.abs(duration - expectDur) < 0.25, `actual=${duration.toFixed(2)}s, expected=${expectDur}s`);
addCheck('audio-stream', Boolean(aud), aud ? `${aud.codec_name} ${aud.sample_rate}Hz ${aud.channels}ch` : 'MISSING');

const bytes=fs.readFileSync(input);
if(args.includes('--delivery')){
  addCheck('delivery-codecs',vid?.codec_name==='h264'&&vid.pix_fmt==='yuv420p'&&aud?.codec_name==='aac'&&aud.channels===2&&Number(aud.sample_rate)===48000,'H.264 yuv420p / AAC stereo 48k');
  addCheck('color',[vid?.color_space,vid?.color_transfer,vid?.color_primaries].every(c=>c==='bt709'),'Rec.709 matrix, transfer and primaries');
  addCheck('faststart',bytes.indexOf('moov')>0&&bytes.indexOf('moov')<bytes.indexOf('mdat'),'moov before mdat');
  addCheck('frame-count',Number(vid?.nb_frames)===Math.round((expectDur||duration)*fpsVal)&&Math.abs(Number(aud?.duration)-Number(vid?.duration))<0.08,vid?.nb_frames+' frames, A/V length within 80 ms');
}
// Full decode integrity check
const dec = spawnSync(ffmpeg, ['-v', 'error', '-i', input, '-f', 'null', '-'], {encoding: 'utf8'});
addCheck('decode', dec.status === 0 && !(dec.stderr || '').trim(), dec.status === 0 ? 'DECODE_OK' : (dec.stderr || '').trim().slice(0, 200));

// Black frame detection (excluding intentional windows)
const blk = spawnSync(ffmpeg, ['-hide_banner', '-i', input, '-vf', 'blackdetect=d=0.25:pic_th=0.98', '-f', 'null', '-'], {encoding: 'utf8'});
const rawBlacks = [...(blk.stderr || '').matchAll(/black_start:([0-9.]+)\s+black_end:([0-9.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const unexpectedBlacks = rawBlacks.filter(([s, e]) => !darkWindows.some(([a, b]) => s >= a - 0.1 && e <= b + 0.1));
addCheck('black-frames', blk.status===0 && unexpectedBlacks.length === 0, unexpectedBlacks.length === 0 ? 'none unexpected' : JSON.stringify(unexpectedBlacks));

// Freeze detection (> 3.0s truly static pixels)
const frz = spawnSync(ffmpeg, ['-hide_banner', '-i', input, '-vf', 'freezedetect=n=-60dB:d=3.0', '-f', 'null', '-'], {encoding: 'utf8'});
const freezeStarts = [...(frz.stderr || '').matchAll(/freeze_start:\s*([0-9.]+)/g)].map((m) => Number(m[1]));
const ends=[...(frz.stderr||'').matchAll(/freeze_end:\s*([0-9.]+)/g)].map(m=>Number(m[1]));
const holds=getOpt('--intentional-still','').split(',').filter(Boolean).map(s=>s.split('-').map(Number));
const freezes=freezeStarts.map((t,i)=>[t,ends[i]??duration]);
const unexpected=freezes.filter(([start,end])=>!holds.some(([a,b])=>start>=a-1/fpsVal&&end<=b+1/fpsVal));
addCheck('freeze-frames', frz.status===0 && unexpected.length===0,
  'Detected '+JSON.stringify(freezes)+' reviewed windows '+JSON.stringify(holds));

// EBU R128 loudness & true peak
let lufs = null;
let peakDb = null;
if (aud) {
  const ebu = spawnSync(ffmpeg, ['-hide_banner', '-nostats', '-i', input, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'});
  const iMatches = (ebu.stderr || '').match(/I:\s*(-?[0-9.]+)\s*LUFS/g) || [];
  const tpMatches = (ebu.stderr || '').match(/Peak:\s*(-?[0-9.]+)\s*dBFS/g) || [];
  if (iMatches.length) lufs = Number(iMatches[iMatches.length - 1].match(/-?[0-9.]+/)[0]);
  if (tpMatches.length) peakDb = Number(tpMatches[tpMatches.length - 1].match(/-?[0-9.]+/)[0]);
  addCheck('loudness-lufs', lufs !== null && lufs >= -15.5 && lufs <= -12.5, `I=${lufs} LUFS (target -14 ±1.5)`);
  addCheck('true-peak', peakDb !== null && peakDb <= -1.0, `TP=${peakDb} dBFS (target <= -1.0)`);
}

// Caption validation if supplied
let captionIssues = [];
if(captionsPath&&!fs.existsSync(captionsPath))addCheck('captions',false,'Missing cue file');
if (captionsPath && fs.existsSync(captionsPath)) {
  const cues = JSON.parse(fs.readFileSync(captionsPath, 'utf8'));
  captionIssues = validateCues(cues, {maxCharsPerLine: 32, maxLines: 2, minDurationSec: 0.75, maxCps: 20});
  addCheck('caption-range', cues.length>0&&cues.every(c=>c.end<=duration+1/fpsVal),'Nonempty and inside runtime');
  if(args.includes('--continuous'))addCheck('caption-gaps',cues.length>0&&cues[0].start<=1/fpsVal&&duration-cues.at(-1).end<0.08&&cues.every((c,i)=>!i||c.start-cues[i-1].end<=1/fpsVal),'Continuous speech coverage');
  addCheck('captions', captionIssues.length === 0, captionIssues.length === 0 ? `${cues.length} cues valid` : `${captionIssues.length} issues: ${captionIssues.map((i) => i.code).join(',')}`);
}

// Visual sheets
const contactSheet = path.join(outDir, 'contact-sheet.jpg');
execFileSync('node', [path.join(scriptDir, 'contact-sheet.mjs'), input, '--out', contactSheet, '--grid', '4x4']);

let seamSheet = null;
if (seamsOpt) {
  seamSheet = path.join(outDir, 'transition-sheet.jpg');
  execFileSync('node', [path.join(scriptDir, 'contact-sheet.mjs'), input, '--out', seamSheet, '--seams', seamsOpt, '--fps', String(expectFps || 30)]);
}

const mobileFrame = path.join(outDir, 'mobile-360px.jpg');
const midT = Math.max(0.1, duration * 0.12).toFixed(2);
execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', midT, '-i', input, '-vf', 'scale=360:-1', '-frames:v', '1', mobileFrame]);

const passed = checks.filter((c) => c.pass).length;
const report = {
  file: path.relative(process.cwd(),input),
  sha256:createHash('sha256').update(bytes).digest('hex'),
  checkedAt: new Date().toISOString(),
  sizeMB: Number(((probe.format?.size || 0) / 1048576).toFixed(2)),
  durationSec: Number(duration.toFixed(3)),
  resolution: actualRes,
  fps: Number(fpsVal.toFixed(2)),
  lufs,
  truePeakDb: peakDb,
  passed,
  total: checks.length,
  checks,
  captionIssues,
  sheets: {contactSheet, seamSheet, mobileFrame},
};

fs.writeFileSync(path.join(outDir, 'qa-report.json'), JSON.stringify(report, null, 2));
const md = [
  `# QA Report — ${path.basename(input)}`,
  '',
  `- **File:** \`${report.file}\` (${report.sizeMB} MB)`,
  `- **Format:** \`${report.resolution}\` @ \`${report.fps} fps\`, \`${report.durationSec}s\``,
  `- **Loudness:** \`${lufs ?? 'n/a'} LUFS\` | **True Peak:** \`${peakDb ?? 'n/a'} dBFS\``,
  `- **Checks Passed:** **${passed}/${checks.length}**`,
  '',
  '| Check | Status | Detail |',
  '| --- | --- | --- |',
  ...checks.map((c) => `| ${c.name} | ${c.pass ? 'PASS' : 'FAIL'} | ${c.detail} |`),
  '',
  `- Contact sheet: \`${contactSheet}\``,
  seamSheet ? `- Transition seam sheet: \`${seamSheet}\`` : '',
  `- Mobile 360px preview: \`${mobileFrame}\``,
].filter(Boolean).join('\n');
fs.writeFileSync(path.join(outDir, 'qa-report.md'), md + '\n');
console.log(md);
if (passed < checks.length) process.exitCode = 1;
