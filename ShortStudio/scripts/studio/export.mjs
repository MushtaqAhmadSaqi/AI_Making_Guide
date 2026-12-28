#!/usr/bin/env node
// Test and review renders with a measured mix. The timeline is authoritative.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {inspect} from './workflow.mjs';

const [slug,id,mode,folder]=process.argv.slice(2);
if(![slug,id,folder].every(s=>s&&/^[A-Za-z0-9-]+$/.test(s))||!['preview','final','clean'].includes(mode))throw Error('export.mjs slug CompositionID preview|final|clean revision-folder');
const ep='episodes/'+slug, out='out/'+slug+'/'+folder;
const plan=JSON.parse(fs.readFileSync(ep+'/timeline.json'));
const audio='public/'+ep+'/mix.wav', captions=ep+'/captions.json';
const full=mode!=='preview';
const file=out+'/'+mode+'.mp4';
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const run=(cmd,params)=>execFileSync(cmd,params,{stdio:'inherit'});
const state=inspect(slug);
if(state.blocker||!state.good[full?'review':'edit'])throw Error('Resolve blockers and verify '+(full?'review':'edit')+' checkpoint');
const key=JSON.stringify([mode,id,state.done[full?'review':'edit'],sha(audio),sha(captions),sha(ep+'/timeline.json'),sha(import.meta.filename)]);
const stamp=out+'/build.json';
if(fs.existsSync(stamp)){
 const saved=JSON.parse(fs.readFileSync(stamp));
 if(saved.key===key&&fs.existsSync(file)&&sha(file)===saved.sha256&&fs.existsSync(out+'/qa-report.json')&&sha(out+'/qa-report.json')===saved.qa){
  console.log('Reused verified '+file);process.exit(0);
 }
}
if(fs.existsSync(file))throw Error('Preserved existing export. Choose a new revision folder.');
fs.mkdirSync(out,{recursive:true});
const tmp=fs.mkdtempSync(out+'/render-');
const video=tmp+'/picture.mp4';
run('node_modules/.bin/remotion',['render','src/index.jsx',id,video,'--is-production=false','--muted','--codec=h264','--pixel-format=yuv420p','--color-space=bt709','--gl=angle','--crf=17',...(full?['--concurrency=1']:['--scale=0.5','--concurrency=2']),...(mode==='clean'?['--props={"clean":true}']:[])]);
run('ffmpeg',['-v','error','-n','-i',video,'-i',audio,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-ar','48000','-ac','2','-b:a','192k','-movflags','+faststart',file]);
const times=[...plan.shots.slice(1).map(s=>s.frame),plan.reveal].filter(Number.isFinite).sort((a,b)=>a-b).map(f=>f/plan.fps);
run('npm',['run','v3:qa','--',file,'--expect-duration',String(plan.frames/plan.fps),'--fps',String(plan.fps),'--res',full?'1080x1920':'540x960','--delivery',...(times.length?['--seams',times.join(',')]:[]),...(mode==='clean'?[]:['--captions',captions,...(plan.continuous?['--continuous']:[])])]);
fs.writeFileSync(stamp,JSON.stringify({key,sha256:sha(file),qa:sha(out+'/qa-report.json')},null,2));
