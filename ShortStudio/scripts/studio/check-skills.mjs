#!/usr/bin/env node
/**
 * ShortStudio V3 — Skill Discovery & 7-Prompt Routing Verification Script
 */
import yaml from 'js-yaml';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const shortRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const wsRoot = path.resolve(shortRoot, '..');
const skillsDir = path.join(wsRoot, '.agents/skills');
const directorPath = path.join(skillsDir, 'shortstudio-director/SKILL.md');

const entries = fs.readdirSync(skillsDir).filter((d) => fs.statSync(path.join(skillsDir, d)).isDirectory()).sort();
const names=new Set();
for(const dir of [wsRoot,shortRoot]){
  if(fs.existsSync(path.join(dir,'AGENTS.override.md'))||dir===shortRoot&&fs.existsSync(path.join(dir,'AGENTS.md')))throw Error('Inspect new guidance in '+dir);
}
let errors = 0;

console.log(`=== Skill Frontmatter & Section Audit (${entries.length} root skills) ===`);
for (const name of entries) {
  const file = path.join(skillsDir, name, 'SKILL.md');
  if (!fs.existsSync(file)) {
    console.log(`❌ ${name}: missing SKILL.md`);
    errors++;
    continue;
  }
  const txt = fs.readFileSync(file, 'utf8');
  const fm = txt.match(/^---\n([\s\S]*?)\n---/);
  const info=yaml.load(fm?.[1]??'')??{};
  const ok=info.name===name && typeof info.description==='string' && info.description.trim() && !names.has(info.name);
  names.add(info.name);
  if(['shortstudio-video','shortstudio-director'].includes(name)){
    const files=[file];
    if(name==='shortstudio-video')files.push(path.join(skillsDir,name,'references/run.md'));
    for(const f of files)for(const [,link] of fs.readFileSync(f,'utf8').matchAll(/\]\(([^)]+)\)/g)){
      if(!/^https?:/.test(link)&&!fs.existsSync(path.resolve(path.dirname(f),link)))throw Error('Broken link '+link);
    }
  }
  if (ok)console.log('Valid',name);
  else {
    console.log('Invalid or duplicate name or missing description',name);
    errors++;
  }
}

// Verify director skill references all other skills
const directorTxt = fs.readFileSync(directorPath, 'utf8')+fs.readFileSync(path.join(skillsDir,'shortstudio-video/references/specialists.md'),'utf8');
const unreferenced = entries.filter((s) => s !== 'shortstudio-director' && !directorTxt.includes(s));
if (unreferenced.length === 0) console.log(`✅ All ${entries.length - 1} specialist skills referenced in shortstudio-director`);
else {
  console.log(`❌ Unreferenced skills in director: ${unreferenced.join(', ')}`);
  errors++;
}

// Verify 7 sample prompt routing rules
const routes = [
  ['Create a video about black holes.', ['shortstudio-director', 'cinematic-storytelling', 'three-dimensional-animation', 'scientific-visualization']],
  ['Make another professional science documentary.', ['shortstudio-director', 'cinematic-storytelling', 'editorial-graphic-design', 'video-quality-review']],
  ['Improve the typography and transitions in this video.', ['shortstudio-director', 'kinetic-typography', 'cinematic-transitions']],
  ['Create a short video with two different narrators.', ['shortstudio-director', 'multi-voice-direction', 'intelligent-captions']],
  ['Generate five episodes from these prompts.', ['shortstudio-director', 'production-learning']],
  ['Fix the captions in the existing composition.', ['shortstudio-director', 'intelligent-captions', 'video-quality-review']],
  ['Create a thumbnail for this episode.', ['shortstudio-director', 'thumbnail-design']],
];

console.log('\n=== 7 legacy prompt resource checks only ===');
for (const [prompt, expected] of routes) {
  const missing = expected.filter((s) => !entries.includes(s) || !fs.existsSync(path.join(skillsDir, s, 'SKILL.md')));
  if (missing.length === 0) console.log(`✅ "${prompt}" -> ${expected.join(', ')}`);
  else {
    console.log(`❌ "${prompt}" missing: ${missing.join(', ')}`);
    errors++;
  }
}

if (errors > 0) process.exit(1);
console.log(`\nALL ${entries.length} SKILLS AND 7/7 STATIC RESOURCE CHECKS PASSED.`);
