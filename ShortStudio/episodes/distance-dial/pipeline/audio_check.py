"""Estimate soundtrack onset alignment and compare downmixed masters in one-second windows."""
import subprocess,sys,json
from pathlib import Path
import numpy as np
def mono(src):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',src,'-vn','-ac','1','-ar','12000','-f','f32le','-']),'<f4').astype('f8')
ref=mono('audio/mix.wav')
encoded=mono(sys.argv[1])
n=min(len(ref),len(encoded))
assert abs(len(encoded)-len(ref))<600
def corr(a,b):
 return np.dot(a,b)/(np.linalg.norm(a)*np.linalg.norm(b)+1e-12)
windows=[corr(ref[start:start+12000],encoded[start:start+12000]) for start in range(0,n-12000,12000) if np.max(abs(ref[start:start+12000]))>.01]
lags=[]
for at in (4.8,10.8,15.6,21.6,27.6,31.2):
 j=int(12000*at)
 seg=ref[j-1200:j+1200]
 c=np.correlate(encoded[j-1600:j+1600],seg,'valid')
 lags.append(int(np.argmax(c))-400)
result=dict(monoCorrelation=corr(ref[:n],encoded[:n]),minActiveSecondCorrelation=min(windows),cutLagSamplesAt12kHz=lags)
print(json.dumps(result,indent=2))
assert min(windows)>.9 and max(map(abs,lags))<40
