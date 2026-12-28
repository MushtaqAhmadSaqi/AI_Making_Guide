import React from 'react';
import {fitFontSize} from '../core/textFit.ts';
import {SAFE} from '../core/layout.ts';
import {V3_COLORS} from '../design/tokens.ts';

// Call after useStudioFontsV3. Author line breaks when units or clauses must stay together.
export function MeasuredLines({text,y,size,min=size,x=SAFE.centerX,width=SAFE.width,weight=800,
  color=V3_COLORS.ivory,italic=false,opacity=1,reveal=1}:{
  text:string;y:number;size:number;min?:number;x?:number;width?:number;weight?:number;
  color?:string;italic?:boolean;opacity?:number;reveal?:number;
}){
  const family=italic?'Fraunces':'DM Sans';
  const ctx=document.createElement('canvas').getContext('2d')!;
  function metrics(t:string,s:number){
    ctx.font=(italic?'italic ':'')+weight+' '+s+'px "'+family+'"';
    const m=ctx.measureText(t);
    return Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
  }
  if(![...document.fonts].some(f=>f.family.replace(/["']/g,'')===family&&f.status==='loaded')) throw Error('Missing font '+family);
  const lines=text.split('\n');
  const fits=lines.map(l=>fitFontSize(l,metrics,width,1,min,size));
  const fontSize=Math.min(...fits.map(r=>r.fontSize));
  const w=Math.max(...lines.map(l=>metrics(l,fontSize)));
  if(!text.trim()||lines.length>2||w>width+1||x-w/2<SAFE.xMin||x+w/2>SAFE.xMax||
      y<SAFE.yMin||y+fontSize*1.1*lines.length>SAFE.yMax)throw Error('Unsafe text: '+text+' '+w);
  return <div style={{position:'absolute',top:y,left:x-width/2,width,fontSize,fontFamily:family,
    fontStyle:italic?'italic':'normal',fontWeight:weight,lineHeight:1.1,whiteSpace:'pre',textAlign:'center',
    color,opacity,clipPath:reveal<1?'inset(0 '+(100-100*reveal)+'% 0 0)':undefined,
    textShadow:'0 3px 12px #03102066'}}>{text}</div>
}
