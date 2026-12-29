"""Decode both delivery files and reconcile frame positions with the source shots."""
import subprocess,json,sys
from pathlib import Path
import numpy as np
version=sys.argv[1]
folder=Path('../../out/distance-dial')/version
shots=json.load(open('storyboard/storyboard.json'))['shots']
def probe(p):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,nb_frames,r_frame_rate,codec_name,sample_rate,channels,duration,pix_fmt,color_space,color_primaries,color_transfer','-of','json',p]))['streams']
def samples(p):
 data=subprocess.check_output(['ffmpeg','-v','error','-xerror','-threads','3','-i',p,'-map','0:v','-vf','scale=90:160:flags=area,format=gray','-f','rawvideo','-'])
 return np.frombuffer(data,np.uint8).reshape(-1,160,90)
def test():
 log={}
 for filename in ('master.mov','final.mp4'):
  path=folder/filename;streams=probe(path);video,audio=streams[:2]
  assert int(video['nb_frames'])==1080 and video['r_frame_rate']=='30/1'
  assert (video['width'],video['height'])==(1080,1920)
  assert audio['sample_rate']=='48000' and abs(float(audio['duration'])-36)<.03
  assert all(video[x]=='bt709' for x in ['color_space','color_transfer','color_primaries'])
  log[filename]=streams
  if filename=='master.mov':assert video['codec_name']=='prores' and audio['codec_name']=='pcm_s24le'
 print('Reading master and delivery frame sequences',flush=True)
 a=samples(folder/'master.mov');b=samples(folder/'final.mp4')
 assert len(a)==len(b)==1080
 log['shots']=[]
 for j,shot in enumerate(shots):
  path=Path('cache')/version/f'shot{j}.mov';count=shot['exitFrame']-shot['frame']
  assert int(probe(path)[0]['nb_frames'])==count
  sec=slice(shot['frame'],shot['exitFrame'])
  err=np.abs(a[sec].astype(float)-b[sec]).mean(axis=(1,2))
  assert max(err)<4
  log['shots'].append(dict(first=sec.start,last=sec.stop-1,count=count,peakMeanLumaDeviation=round(float(max(err)),4)))
 for p in ['master.mov','final.mp4']:
  subprocess.run(['ffmpeg','-v','error','-xerror','-i',folder/p,'-map','0:a','-f','null','-'],check=True)
 print(log['shots']);(folder/'master-check.json').write_text(json.dumps(log,indent=2))
if __name__=='__main__':test()
