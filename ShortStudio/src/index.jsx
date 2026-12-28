import React from 'react';
import {Composition,registerRoot,AbsoluteFill,useCurrentFrame} from 'remotion';
import {useStudioFontsV3} from './studio/v3/design/fonts.ts';

function Check(){
  useStudioFontsV3();
  const f=useCurrentFrame();
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 40%,#163d52,#071320 72%)',color:'white',fontFamily:'DM Sans',alignItems:'center',justifyContent:'center'}}>
    <svg width="750" height="750" viewBox="-375 -375 750 750">
      {[130,220,310].map((r,i)=>{
        const a=f/60*Math.PI*2*(3-i)+i*2;
        return <g key={r}><circle r={r} fill="none" stroke="#7ddae0" strokeOpacity=".45" strokeWidth="3"/><circle cx={r*Math.cos(a)} cy={r*Math.sin(a)} r={16+i*5} fill="#ccff82"/></g>
      })}
      <circle r="70" fill="#ffba61"/>
    </svg>
    <div style={{fontWeight:850,fontSize:126,letterSpacing:-6}}>ShortStudio</div>
    <div style={{color:'#ccff82',fontSize:34,letterSpacing:9}}>MOTION CHECK</div>
  </AbsoluteFill>
}
const Root=()=> <Composition id="StudioCheck" component={Check} width={1080} height={1920} fps={30} durationInFrames={60}/>;
registerRoot(Root);
