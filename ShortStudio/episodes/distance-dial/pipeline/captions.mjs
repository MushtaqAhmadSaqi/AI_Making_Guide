import {toSRT,validateCues} from '../../../src/studio/v3/core/captions.ts';
import fs from 'node:fs';
const shots=JSON.parse(fs.readFileSync('storyboard/storyboard.json')).shots;
const lines=['Can one day beat 32 days\nof travel combined?', '88 days of recorded travel\nadded up to 458.37 km.', 'The median daily distance\nwas 3.09 km.', 'The 32 shortest days\nadded up to 52.88 km.', 'Eight activities on October 20\nadded up to 54.84 km.', 'One day beat all 32 combined.', 'October 20 came out ahead\nby 1.96 km.'];
const cues=shots.map(({start,end},i)=>({start,end,text:lines[i],speaker:'screen',emphasis:[]}));
const problems=validateCues(cues,{maxCps:20,maxCharsPerLine:32});
if(problems.length)throw Error(JSON.stringify(problems));
fs.writeFileSync('captions.json',JSON.stringify(cues,null,2));
fs.writeFileSync('../../out/distance-dial/captions.srt',toSRT(cues),{flag:'wx'});
