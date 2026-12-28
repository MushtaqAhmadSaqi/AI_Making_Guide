#!/usr/bin/env node
// Run in ShortStudio. Paths in the ledger are relative to the app.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const read=f=>fs.readFileSync(f,'utf8');
const digest=data=>createHash('sha256').update(data).digest('hex');
const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const requireSlug=s=>{if(!s||slug(s)!==s) throw Error('Use a lowercase episode slug');return s};
const ledger=s=>'episodes/'+requireSlug(s)+'/status.json';
const save=(f,v)=>{
  fs.writeFileSync(f+'.tmp',JSON.stringify(v,null,2)+'\n');
  fs.renameSync(f+'.tmp',f);
};
export const stages=['research','script','voice','assets','edit','preview','review','final'];
const deps={research:[],script:['research'],voice:['script'],assets:['research'],edit:['voice','assets'],preview:['edit'],review:['preview'],final:['review']};
export function scope(s){
 if(/\b(write|create|give|draft|suggest)\b.{0,22}\bprompt\b/i.test(s))return 'prompt';
 if(/\b(script|thumbnail|voiceover|storyboard|preview|captions?)\s*[- ]?only\b/i.test(s)&&!/\b(review|inspect|critique)\b/i.test(s))return 'limited';
 if(/\b(review|inspect|critique|advice)\b/i.test(s)&&!/\b(make|produce|render|create)\b/i.test(s))return 'review';
 if(/\bresume\b/i.test(s)&&/episode|film|video|short/i.test(s))return 'resume';
 if(/\b(make|produce|render|create|generate|edit|improve|fix)\b[\s\S]*?\b(films?|animation|documentary|shorts?|videos?|reels?|episodes?|captions?)\b/i.test(s))return 'production';
 return 'other';
}
export function parse(raw){
 const outside=raw.replace(/VOICE\s+START\b[\s\S]*?\bVOICE\s+END/gi,'');
 const lines=outside.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const blocks=[...raw.matchAll(/VOICE\s+START\b([\s\S]*?)\bVOICE\s+END/gi)];
 if((raw.match(/VOICE\s+(START|END)\b/gi)||[]).length!==2*blocks.length)throw Error('Unpaired VOICE markers');
 const dialogue=blocks.flatMap(([,body])=>{
  let speaker='narrator';
  return body.split(/\r?\n/).flatMap(line=>{
   const directions=line.match(/\[[^\]]+\]/g)||[];
   const clean=line.replace(/\[[^\]]+\]/g,'').replace(/^[\s*#>-]+|[\s*#-]+$/g,'');
   const m=clean.match(/^([\w .()-]{1,40}):\s*(.*)$/);
   if(m)speaker=m[1].trim();
   const text=(m?m[2]:clean).trim();
   return text?[{speaker,text,directions}]:[];
  });
 });
 return {scope:scope(raw),episode:raw.match(/\b(?:episode|ep|id)[\s:#.-]+([A-Z]*-?\d[\w-]*)/i)?.[1],
   durations:raw.match(/\b\d+(?:\.\d+)?(?:[–-]\d+)?[ -]?(?:s|seconds?|secs?)\b/ig)||[],
   constraints:lines.filter(l=>/language|duration|format|must|avoid|never|only|do not|voice|audience/i.test(l)),
   sources:outside.match(/https?:\/\/[^\s)]+/g)||[],
   assets:lines.filter(l=>/^(?:(?:asset|image|prompt)\s+)?[a-z][.):\s-]/i.test(l)),
   shots:lines.filter(l=>/^(?:shot\s+\d+\s*)?\[?\d{1,2}(?::\d{2})?(\.\d+)?s?\s*[-–—]/i.test(l)),
   covers:lines.filter(l=>/cover|thumbnail/i.test(l)),directions:raw.match(/\[[^\]]+\]/g)||[],dialogue};
}
function fingerprint(file){
 if(path.isAbsolute(file)||file.split('/').includes('..')||!fs.realpathSync(file).startsWith(fs.realpathSync('.')+path.sep))throw Error('Use local relative files');
 if(!fs.statSync(file).size||!fs.statSync(file).isFile())throw Error('Missing or empty artifact '+file);
 return digest(fs.readFileSync(file));
}
export function inspect(s){
 const info=JSON.parse(read(ledger(s)));
 const good={};
 for(const stage of stages){
  const step=info.done[stage];
  good[stage]=Boolean(step&&deps[stage].every(d=>good[d]&&step.inputs[d]===digest(JSON.stringify(info.done[d])))&&
    Object.keys(step.files).length&&Object.entries(step.files).every(([file,h])=>fs.existsSync(file)&&fs.statSync(file).size>0&&fs.statSync(file).isFile()&&fingerprint(file)===h));
 }
 return {...info,good,next:stages.find(x=>!good[x])||'verified'};
}
export function init(topic,file,revision=false){
 const base=requireSlug(slug(topic)),raw=read(file),input=digest(raw),parsed=parse(raw);
 const previous=fs.readdirSync('episodes').filter(n=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n));
 const ids=fs.existsSync('src/index.jsx')?[...read('src/index.jsx').matchAll(/\bid=["'](Episode(\d+)[^"']*)["']/g)]:[];
 const matches=previous.filter(n=>n===base||n.startsWith(base+'-v')||(parsed.episode&&Number(n.split('-')[0])===Number(parsed.episode)));
 for(const [,id,num] of ids)if(parsed.episode&&Number(num)===Number(parsed.episode))matches.push(id);
 for(const n of previous.filter(n=>fs.existsSync(ledger(n)))){
   const saved=JSON.parse(read(ledger(n)));
   if(!saved.input||!saved.parsed)continue;
   if(saved.input===input&&!revision)return inspect(n);
   if(parsed.episode&&parsed.episode===saved.parsed.episode&&!matches.includes(n))matches.push(n);
 }
 if(matches.length&&!revision)throw Error('Check existing ID/topic or use --revision: '+matches);
 let s=base,v=1;
 while(['episodes','out','public/episodes','src/episodes'].some(dir=>fs.existsSync(dir+'/'+s)))s=base+'-v'+(++v);
 const dir='episodes/'+s;
 fs.mkdirSync(dir);
 fs.writeFileSync(dir+'/brief.txt',raw,{flag:'wx'});
 const tools=Object.fromEntries(['node','ffmpeg','ffprobe','say','edge-tts'].map(k=>[k,spawnSync('which',[k]).status===0]));
 save(ledger(s),{slug:s,version:v,input,parsed,matches,tools,assumptions:[],done:{},next:'research',blocker:null});
 return inspect(s);
}
export function mark(s,stage,files){
 const info=inspect(s);
 if(!stages.includes(stage)||!files.length||deps[stage].some(d=>!info.good[d]))throw Error('Check stage, prerequisites and artifacts');
 if(stage==='research')files=[...files,'episodes/'+s+'/brief.txt'];
 if(stage==='final'){
   const qa=files.find(f=>f.endsWith('qa-report.json'));
   if(!qa)throw Error('Need QA record');
   const report=JSON.parse(read(qa));
   if(!report.total||report.passed!==report.total||!files.some(f=>f.endsWith('.mp4')&&path.resolve(f)===path.resolve(report.file)&&fingerprint(f)===report.sha256))throw Error('Master QA mismatch');
 }
 info.done[stage]={files:Object.fromEntries(files.map(f=>[f,fingerprint(f)])),inputs:Object.fromEntries(deps[stage].map(k=>[k,digest(JSON.stringify(info.done[k]))]))};
 delete info.good;
 info.blocker=null;
 save(ledger(s),info);
 const result=inspect(s);
 info.next=result.next;
 save(ledger(s),info);
 return result;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const [cmd,s,...args]=process.argv.slice(2);
 if(cmd==='parse')console.log(JSON.stringify(parse(read(s)),null,2));
 else if(cmd==='batch'){
   const file='episodes/'+requireSlug(s)+'.batch.json';
   const list=fs.existsSync(file)?JSON.parse(read(file)):args.map(slug=>({slug:requireSlug(slug)}));
   if(!list.length)throw Error('Provide episode slugs in order');
   save(file,list.map(({slug})=>{try{const {next,blocker}=inspect(slug);return {slug,next,blocker}}catch(e){return {slug,blocker:e.message}}}));
 }else{
   if(cmd==='block'){const state=JSON.parse(read(ledger(s)));state.blocker=args.join(' ');save(ledger(s),state)}
   if(!['init','mark','resume','block'].includes(cmd))throw Error('init | parse | mark | resume | block | batch');
   const {slug,next,good,blocker}=cmd==='init'?init(s,args[0],args.includes('--revision')):cmd==='mark'?mark(s,args[0],args.slice(1)):inspect(s);
   console.log({slug,next,good,blocker});
 }
}
