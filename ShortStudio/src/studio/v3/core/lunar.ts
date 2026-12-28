import {inverseCube} from './physics.ts';
export function lunarScale(relativeDistance:number,initialDiameter:number){
  if(!Number.isFinite(relativeDistance)||relativeDistance<=0||!Number.isFinite(initialDiameter)||initialDiameter<=0)
    throw Error('Invalid lunar dimensions');
  return {pixels:initialDiameter/relativeDistance, width:1/relativeDistance, forcing:inverseCube(relativeDistance)};
}
