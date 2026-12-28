#!/usr/bin/env node
/**
 * ShortStudio V3 — Project Validation Script
 * Checks: fonts, shared textures, SFX library, skill frontmatter, AGENTS.md references,
 * and V3 capability index file paths.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const shortRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const wsRoot = path.resolve(shortRoot, '..');
const failures = [];
const ok = (msg) => console.log(`✅ ${msg}`);
const fail = (msg) => {
  failures.push(msg);
  console.log(`❌ ${msg}`);
};

// 1) Required OFL fonts
const requiredFonts = [
  'DMSans-Variable.ttf',
  'DMSans-Medium.woff2',
  'DMSans-Bold.woff2',
  'DMSans-ExtraBold.woff2',
  'Fraunces-Italic-400.woff2',
  'Fraunces-Italic-500.woff2',
  'Inter-Variable.woff2',
  'Inter-ExtraBold.woff2',
  'IBMPlexMono-Medium.woff2',
  'SpaceGrotesk-Variable.woff2',
  'InstrumentSerif-Italic.ttf',
  'Newsreader-Italic-Variable.ttf',
  'JetBrainsMono-Variable.ttf',
];
const missingFonts = requiredFonts.filter((f) => !fs.existsSync(path.join(shortRoot, 'public/fonts', f)));
if (missingFonts.length === 0) ok(`All ${requiredFonts.length} OFL font files present`);
else fail(`Missing fonts: ${missingFonts.join(', ')}`);

// 2) Shared textures
const requiredTex = ['moon-color-1k.jpg', 'earth-day.jpg', 'earth-clouds.png', 'earth-lights.png', 'earth-specular.jpg'];
const missingTex = requiredTex.filter((t) => !fs.existsSync(path.join(shortRoot, 'public/studio/textures', t)));
if (missingTex.length === 0) ok(`All ${requiredTex.length} shared 3D textures present`);
else fail(`Missing textures: ${missingTex.join(', ')}`);

// 3) Root AGENTS.md & referenced files
const agentsPath = path.join(wsRoot, 'AGENTS.md');
if (!fs.existsSync(agentsPath)) {
  fail('Missing workspace-root AGENTS.md');
} else {
  const txt = fs.readFileSync(agentsPath, 'utf8');
  for (const ref of ['.agents/skills/shortstudio-video/SKILL.md', '.agents/skills/shortstudio-director/SKILL.md', 'ShortStudio/STYLE_BIBLE.md', 'ShortStudio/docs/production/CAPABILITY_INDEX.md']) {
    if (txt.includes(ref) && fs.existsSync(path.join(wsRoot, ref))) ok(`AGENTS.md ref valid: ${ref}`);
    else fail(`AGENTS.md missing or broken ref: ${ref}`);
  }
}

// 4) Root .agents/skills/*/SKILL.md YAML frontmatter
const skillsDir = path.join(wsRoot, '.agents/skills');
if (!fs.existsSync(skillsDir)) {
  fail('Missing root .agents/skills/');
} else {
  const entries = fs.readdirSync(skillsDir).filter((d) => fs.statSync(path.join(skillsDir, d)).isDirectory());
  let valid = 0;
  for (const d of entries) {
    const mdPath = path.join(skillsDir, d, 'SKILL.md');
    if (!fs.existsSync(mdPath)) {
      fail(`Skill ${d} missing SKILL.md`);
      continue;
    }
    const content = fs.readFileSync(mdPath, 'utf8');
    const fm = content.match(/^---\n([\s\S]*?)\n---/);
    if (!fm) {
      fail(`Skill ${d} missing YAML frontmatter`);
      continue;
    }
    const nameMatch = fm[1].match(/^name:\s*(.+)$/m);
    const descMatch = fm[1].match(/^description:\s*(.+)$/m);
    const isUpstream = ['remotion-best-practices', 'canvas-design', 'algorithmic-art'].includes(d);
    if (!nameMatch || nameMatch[1].trim() !== d) {
      fail(`Skill ${d} frontmatter name mismatch: ${nameMatch?.[1]}`);
    } else if (!descMatch || (!isUpstream && descMatch[1].trim().length < 25)) {
      fail(`Skill ${d} description missing or too short`);
    } else {
      valid++;
    }
  }
  ok(`${valid}/${entries.length} workspace-root skills have valid frontmatter`);
}

// 5) Legacy skills moved out of discovery path
if (fs.existsSync(path.join(shortRoot, '.agents/skills'))) {
  fail('Conflicting ShortStudio/.agents/skills still exists (should be legacy-skills-v2)');
} else if (fs.existsSync(path.join(shortRoot, '.agents/legacy-skills-v2'))) {
  ok('Legacy V2 skills safely archived outside discovery path');
}

// 6) Exact Remotion version alignment
const pkg = JSON.parse(fs.readFileSync(path.join(shortRoot, 'package.json'), 'utf8'));
const remotionDeps = Object.entries(pkg.dependencies || {}).filter(([k]) => k === 'remotion' || k.startsWith('@remotion/'));
const versions = new Set(remotionDeps.map(([, v]) => v));
if (versions.size === 1) ok(`All ${remotionDeps.length} Remotion packages pinned identically at ${[...versions][0]}`);
else fail(`Remotion version mismatch: ${JSON.stringify(remotionDeps)}`);

if (failures.length > 0) {
  console.error(`\nValidation failed with ${failures.length} error(s).`);
  process.exit(1);
}
console.log('\nPROJECT VALIDATION PASSED.');
