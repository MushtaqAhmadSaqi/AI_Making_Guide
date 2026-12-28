import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('./ShortStudio/',import.meta.url)));
function run(cmd,args,quiet=false){
 const win=process.platform==='win32' && cmd==='npm';
 const result=spawnSync(cmd,args,{shell:win,stdio:quiet?'pipe':'inherit',encoding:'utf8'});
 if(result.status!==0){console.error('Failed:',cmd,...args,result.error?.message||result.stderr||'','See START HERE.txt');process.exit(1)}
 return result.stdout;
}
if(Number(process.versions.node.split('.')[0])<26)throw Error('Install Node.js 26 or later with npm and reopen your terminal.');
if(!fs.existsSync('../.agents/skills/shortstudio-video/SKILL.md'))throw Error('Missing .agents folder. Download the full repository, including hidden files.');
run('npm',['--version']);
for(const tool of ['ffmpeg','ffprobe'])console.log(run(tool,['-version'],true).split('\n')[0]);
const filters=run('ffmpeg',['-hide_banner','-filters'],true);
for(const name of ['drawtext','loudnorm','sidechaincompress'])if(!filters.includes(name))throw Error('FFmpeg is missing '+name+'. Install a full build.');
if(!fs.existsSync('node_modules'))run('npm',['ci','--no-audit','--no-fund']);
else console.log('Preserving existing node_modules. Use a fresh extraction if installation was interrupted.');
run(process.execPath,['scripts/studio/check-skills.mjs']);
for(const task of ['v3:validate','typecheck','v3:typecheck','v3:test'])run('npm',['run',task]);
run(process.execPath,['scripts/studio/sfx-library.mjs']);
fs.mkdirSync('out',{recursive:true});
const video='out/setup-check.mp4';
if(!fs.existsSync(video))run('npm',['run','smoke']);
else console.log('Checking the existing sample.');
const data=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_streams','-of','json',video],true)).streams[0];
if(data.width!==540||data.height!==960||Number(data.nb_read_frames)!==60||data.codec_name!=='h264')throw Error('Sample validation failed. Try a fresh extraction.');
console.log('Ready! Open ShortStudio/out/setup-check.mp4 and check the moving dots. Keep the repository root open in your AI editor.');
