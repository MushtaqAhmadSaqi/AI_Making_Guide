#!/usr/bin/env node
/**
 * ShortStudio V3 — Multi-Voice Cached Narration Pipeline
 * Usage:
 *   node scripts/studio/voice.mjs <dialogue.json> [--only <lineId>] [--offline]
 *
 * Outputs next to dialogue.json (and cached clips under public/episodes/<slug>/audio/voice/):
 *   - voice-timeline.json (exact ffprobe durations, speaker metadata, absolute start/end)
 *   - captions.json       (Cue[] via core/captions.ts)
 *   - captions.srt        (SRT export)
 */
import crypto from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {cuesFromSegments, toSRT} from '../../src/studio/v3/core/captions.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const localBin = path.join(os.homedir(), '.local', 'bin');
const edgeTts = fs.existsSync(path.join(localBin, 'edge-tts')) ? path.join(localBin, 'edge-tts') : 'edge-tts';
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';
const ffprobe = fs.existsSync(path.join(localBin, 'ffprobe')) ? path.join(localBin, 'ffprobe') : 'ffprobe';

const args = process.argv.slice(2);
const dialoguePath = args.find((a) => !a.startsWith('--'));
if (!dialoguePath || !fs.existsSync(dialoguePath)) {
  console.error('Usage: node scripts/studio/voice.mjs <dialogue.json> [--only <lineId>] [--offline]');
  process.exit(1);
}

const getOpt = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};

const onlyId = getOpt('--only');
const offline = args.includes('--offline');

const voiceCfg = JSON.parse(fs.readFileSync(path.join(root, 'studio/voices.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(dialoguePath, 'utf8'));
const slug = spec.slug || path.basename(path.dirname(path.resolve(dialoguePath)));
if(!/^[a-z0-9][a-z0-9_-]*$/i.test(slug))throw Error('Invalid voice slug');
const cacheDir = path.join(root, 'public/episodes', slug, 'audio/voice');
fs.mkdirSync(cacheDir, {recursive: true});

function applyPronunciation(text) {
  let out = text;
  for (const [term, spoken] of Object.entries(voiceCfg.pronunciation || {})) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\b${escaped}\\b`, 'g'), spoken);
  }
  return out;
}

function probeDuration(file) {
  const raw = execFileSync(
    ffprobe,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file],
    {encoding: 'utf8'},
  ).trim();
  return Number(raw) || 0;
}

let cursor = Number(spec.startOffsetSec ?? 0.25);
const timeline = [];
const segments = [];

for (const line of spec.lines || []) {
  const role = voiceCfg.roles[line.speaker] || voiceCfg.roles.narrator;
  const emotion = line.emotion || role.defaultEmotion || 'neutral';
  const prosody = voiceCfg.emotionProsody[emotion] || voiceCfg.emotionProsody.neutral;
  const spokenText = applyPronunciation(line.text);
  if(!spokenText.trim()||/\[[^\]]*\]/.test(spokenText))throw Error('Check blank line or stage directions in '+line.id);
  function take(local){
    const provider=local?'macos-say-offline':role.provider;
    const voiceId=local?(role.offlineFallback||'Daniel'):role.voiceId;
    const hash=crypto.createHash('sha1')
      .update([provider,voiceId,prosody.rate,prosody.pitch,prosody.volume,spokenText].join('|'))
      .digest('hex').slice(0,12);
    const clipMp3=path.join(cacheDir,hash+'.mp3');
    const info={provider,voiceId,hash,clipMp3};
    if(fs.existsSync(clipMp3)&&onlyId!==line.id){
      try{if(probeDuration(clipMp3)>0){console.log('CACHE',line.id,voiceId);return info;}}catch{}
    }
    const tmp=fs.mkdtempSync(path.join(cacheDir,'.take-'));
    try{
      const dest=path.join(tmp,'speech.mp3');
      if(local){
        const aiff=path.join(tmp,'speech.aiff');
        execFileSync('say',['-v',voiceId,'-o',aiff,spokenText]);
        execFileSync(ffmpeg,['-v','error','-i',aiff,'-ar','48000','-ac','1','-b:a','128k',dest]);
      }else{
        if(provider!=='edge-tts')throw Error('Unsupported provider '+provider);
        const res=spawnSync(edgeTts,['--voice',voiceId,'--rate='+prosody.rate,'--pitch='+prosody.pitch,
          '--volume='+prosody.volume,'--text',spokenText,'--write-media',dest,'--no-progress'],{timeout:60000});
        if(res.status!==0||!fs.existsSync(dest)||!fs.statSync(dest).size){
          console.warn('Speech unavailable. Using separate offline cache for '+line.id);
          return take(true);
        }
      }
      if(!(probeDuration(dest)>0))throw Error('No speech duration for '+line.id);
      fs.renameSync(dest,clipMp3);
      console.log('GEN',line.id,provider,voiceId);
      return info;
    }finally{fs.rmSync(tmp,{recursive:true,force:true});}
  }
  const {provider,voiceId,hash,clipMp3}=take(offline);
  const relClip = path.relative(path.join(root,'public'),clipMp3).split(path.sep).join('/');
  const durationSec = probeDuration(clipMp3);
  const overlapSec = Number(line.overlapMs ?? 0) / 1000;
  const startSec = Math.max(0, Number(line.startSec ?? cursor - overlapSec));
  const endSec = Number((startSec + durationSec).toFixed(3));
  const pauseSec = Number(line.pauseAfterMs ?? 320) / 1000;

  timeline.push({
    id: line.id,
    speaker: line.speaker,
    roleLabel: role.label,
    voiceId, provider,
    emotion,
    text: line.text,
    captionText: line.captionText ?? line.text,
    emphasis: line.emphasis ?? [],
    file: relClip,

    hash,
    startSec: Number(startSec.toFixed(3)),
    endSec,
    durationSec: Number(durationSec.toFixed(3)),
    pan: role.pan ?? 0,
    eqFilter: role.eqFilter ?? '',
  });

  if (line.includeInCaptions !== false) {
    segments.push({
      speaker: line.speaker,
      text: line.captionText ?? line.text,
      start: startSec,
      end: endSec,
      emphasis: line.emphasis ?? [],
    });
  }

  cursor = endSec + pauseSec;
}

const outDir = path.dirname(path.resolve(dialoguePath));
const cues = cuesFromSegments(segments, {maxCharsPerLine: 30, maxLines: 2, minDurationSec: 0.8});
fs.writeFileSync(
  path.join(outDir, 'voice-timeline.json'),
  JSON.stringify({slug, totalDurationSec: Number(cursor.toFixed(3)), lines: timeline}, null, 2),
);
fs.writeFileSync(path.join(outDir, 'captions.json'), JSON.stringify(cues, null, 2));
fs.writeFileSync(path.join(outDir, 'captions.srt'), toSRT(cues, 30));

console.log(`OK voice-timeline.json (${timeline.length} lines, ~${cursor.toFixed(2)}s), captions.json (${cues.length} cues), captions.srt`);
