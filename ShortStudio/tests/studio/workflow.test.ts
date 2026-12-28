import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {lunarScale} from '../../src/studio/v3/core/lunar.ts';
import {validateCues,toSRT} from '../../src/studio/v3/core/captions.ts';
import {scope,parse,init,mark,inspect} from '../../scripts/studio/workflow.mjs';

test('routing dry runs only',()=>{
 const cases=[
  ['Make a 50-second short about a cloud weighing as much as 500 cars.','production'],
  ['Review the latest short for caption issues only.','review'],
  ['Write a prompt about Mars.','prompt'],
  ['Resume the interrupted episode.','resume'],
  ['Fix a build error in an unrelated component.','other'],
  ['Make a preview only for this video.','limited'],
  ['Write a script only for the next short.','limited']
 ];
 for(const [input,result] of cases)assert.equal(scope(input),result);
});
test('legacy constraints stay outside the read',()=>{
 const b=parse('Antigravity, make Episode 017, 55-second Reel\nVOICE START\nA: [quiet] Look up.\nB: Why?\nVOICE END\nA. Moon plate\n0–4 s Locked horizon\nCover B: coast\nhttps://example.org');
 assert.equal(b.episode,'017');
 assert.deepEqual(b.dialogue.map(l=>[l.speaker,l.text]),[['A','Look up.'],['B','Why?']]);
 assert.ok(b.durations.includes('55-second'));assert.equal(b.shots.length,1);assert.equal(b.covers.length,1);
 assert.deepEqual(b.assets,['A. Moon plate']);assert.deepEqual(b.sources,['https://example.org']);
 assert.throws(()=>parse('VOICE START\nA: no end'));
});
test('lunar scale and force have separate exponents',()=>{
 const a=lunarScale(1,244),b=lunarScale(.5,244);
 assert.equal(b.pixels/a.pixels,2);
 assert.equal(b.forcing/a.forcing,8);
 for(const d of [0,-1,NaN,Infinity])assert.throws(()=>lunarScale(d,244));
 assert.ok(Math.abs(Math.asin(1737/192200)/Math.asin(1737/384400)-b.width)<.0001);
});
test('reject broken times and carry subtitle rounding across minute',()=>{
 const cue={text:'Half the\ndistance?',start:59.9999,end:62,speaker:'A',emphasis:[]};
 assert.match(toSRT([cue]),/00:01:00,000/);
 assert.ok(toSRT([cue]).includes(cue.text));
 for(const start of [-2,NaN,62])assert.ok(validateCues([{...cue,start}]).length);
});
test('isolate ordered batches, resume lost files and protect existing masters',()=>{
 const root=process.cwd(), dir=fs.mkdtempSync(path.join(os.tmpdir(),'shortstudio-check-'));
 try{
  process.chdir(dir);fs.mkdirSync('episodes');fs.writeFileSync('source','Make episode 17 about clouds');
  const s=init('Cloud test','source').slug;
  assert.equal(s,'cloud-test');assert.equal(inspect(s).next,'research');
  assert.throws(()=>mark(s,'review',['source']));
  for(const stage of ['research','script','voice','assets','edit','preview','review']){
    fs.writeFileSync(stage,stage);
    mark(s,stage,[stage]);
  }
  assert.equal(inspect(s).next,'final');
  fs.writeFileSync('preview','');assert.equal(inspect(s).next,'preview');
  fs.writeFileSync('preview','preview');assert.equal(inspect(s).next,'final');
  fs.writeFileSync('master.mp4','preserved');
  assert.throws(()=>mark(s,'final',['master.mp4']));
  assert.equal(init('Cloud test','source').slug,s);
  fs.writeFileSync('edit','caption change');
  assert.equal(inspect(s).next,'edit');assert.ok(inspect(s).good.voice&&inspect(s).good.assets);
  mark(s,'edit',['edit']);assert.equal(inspect(s).next,'preview');
  fs.renameSync('voice','held');assert.equal(inspect(s).next,'voice');assert.ok(inspect(s).good.assets);
  fs.writeFileSync('voice','new voice');mark(s,'voice',['voice']);assert.equal(inspect(s).next,'edit');
  assert.equal(init('Cloud test','source',true).slug,'cloud-test-v2');
  fs.writeFileSync('new','Make episode 17 about fog');assert.throws(()=>init('fog','new'));
  fs.mkdirSync('src');fs.writeFileSync('src/index.jsx','<Composition id="Episode09Example"/>');
  fs.writeFileSync('reg','Produce Episode 9.');assert.throws(()=>init('different-topic','reg'),/Episode09Example/);
  const batch=spawnSync(process.execPath,[path.join(root,'scripts/studio/workflow.mjs'),'batch','test',s,'missing',s+'-v2']);
  assert.equal(batch.status,0);
  const list=JSON.parse(fs.readFileSync('episodes/test.batch.json','utf8'));
  assert.equal(list[0].next,'edit');assert.ok(list[1].blocker);assert.equal(list[2].next,'research');
  assert.equal(fs.readFileSync('master.mp4','utf8'),'preserved');
 }finally{process.chdir(root);fs.rmSync(dir,{recursive:true,force:true})}
});
