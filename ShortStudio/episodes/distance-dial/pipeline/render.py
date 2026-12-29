import os,sys,subprocess,time,concurrent.futures as cf,shutil
from pathlib import Path
from titles import *
mode,version=sys.argv[1:3]
out=Path('../../out/distance-dial')/version
out.mkdir(exist_ok=True,parents=True)
cache=Path('cache')/version;cache.mkdir(exist_ok=True)
final=mode=='final'
W=1080 if final else 450;H=W*16//9
AA=1620 if final else 540
def run(args):subprocess.run(['ffmpeg','-nostdin','-v','error','-n',*map(str,args)],check=True)
def render(i):
 dst=cache/f'shot{i}.mov'
 if dst.exists():return dst
 tmp=dst.with_suffix('.partial.mov')
 start,end=[shots[i][k] for k in ('frame','exitFrame')]
 stamp=time.time()
 raw=subprocess.Popen(['cache/studio',str(AA),str(start),str(end),'1'],stdout=subprocess.PIPE)
 # The intermediate has a fixed matrix, so concatenating the cached shots keeps the grade intact.
 args=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv422p10le,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709' if final else 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-threads','2']
 args+=['-c:v','prores_ks','-profile:v','2'] if final else ['-c:v','libx264','-preset','veryfast','-crf','16']
 enc=subprocess.Popen(args+[str(tmp)],stdin=subprocess.PIPE)
 for f in range(start,end):
  im=Image.frombytes('RGB',(AA,AA*16//9),raw.stdout.read(AA*(AA*16//9)*3))
  im=compose(im.resize((W,H),Image.Resampling.LANCZOS),f)
  enc.stdin.write(im.tobytes())
  if f in [60,304,409,622,816,880,1034]:im.save(out/('still-%04d.png'%f),compress_level=2)
 enc.stdin.close()
 assert raw.wait()==enc.wait()==0
 tmp.rename(dst)
 print('Shot',i+1,'complete,',end-start,'frames,',round(time.time()-stamp,1),'seconds',flush=True)
 return dst
with cf.ThreadPoolExecutor(2) as pool: files=list(pool.map(render,range(len(shots))))
index=cache/'shots.txt';index.write_text(''.join(f"file '{p.name}'\n" for p in files))
inputs=['-f','concat','-safe','0','-i',index,'-i','audio/mix.wav','-map','0:v','-map','1:a']
if final:run(inputs+['-c:v','copy','-c:a','pcm_s24le',out/'master.mov'])
run(inputs+['-vf','format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709','-c:v','libx264','-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709','-crf',16 if final else 21,'-threads',4,'-preset','fast','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-ar',48000,'-b:a','224k' if final else '128k','-movflags','+faststart',out/(mode+'.mp4')])
