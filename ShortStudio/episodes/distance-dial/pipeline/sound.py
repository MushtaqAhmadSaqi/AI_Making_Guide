import wave,subprocess,glob
import numpy as np
from motion import *
sr=48000
def write(name,x):
 with wave.open('audio/'+name+'.wav','wb') as f:
  f.setparams((2,2,sr,0,'NONE',''));f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
m=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',glob.glob('audio/music-*.wav')[0],'-f','f32le','-']),'<f4').reshape(-1,2)
assert m.shape==(sr*36,2)
rng=np.random.default_rng(3201)
s=np.zeros(m.shape)
def add(at,x,pan=0):
 i=round(at*sr);s[i:i+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])
def stop(t,level,pan=0):
 a=np.arange(5400)/sr;noise=rng.normal(size=len(a));z=noise*.52+np.sin(2*np.pi*(850+rng.uniform(-100,100))*a)+np.sin(2*np.pi*2640*a)*.4
 add(t,level*z*(np.exp(-155*a)+.2*np.exp(-48*a))*(1-np.exp(-3000*a)),pan)
def hit(t):
 a=np.arange(sr)/sr;add(t,.134*np.sin(2*np.pi*(51*a-1.55*np.exp(-a*33)))*np.exp(-6*a)*(1-np.exp(-a*135)))
def air(t,d,g):
 a=np.linspace(0,1,int(d*sr));n=rng.normal(size=len(a));b=np.convolve(n,np.hanning(39)/19,'same')-np.convolve(n,np.hanning(130)/65,'same')
 add(t,g*b*np.sin(a*np.pi)**3)
for t in [.05,4.8,10.8,15.6,21.6,27.6,31.65]:hit(t);stop(t,.045)
for t in [4.8,10.8,15.6,21.6,27.6,31.65]:air(t-.58,.77,.092)
for j in range(44):stop(5.14+j*.092,.009,j/44-.5)
for j in range(32):stop(16.35+j*.107,.024,-.32)
for j in range(8):stop(22.52+j*.53,.046,.32)
air(29.96,2.2,.056);write('mechanism',s)
duck=np.ones(len(m))
for t in [4.8,10.8,15.6,21.6,27.6,31.65]:
 a=np.arange(-9600,19200)/sr;duck[int(t*sr)-9600:int(t*sr)+19200]-=.17*np.exp(-((a-.04)/.15)**2)
x=m*duck[:,None]+s
x[:720]*=np.linspace(0,1,720)[:,None];x[-24000:]*=np.linspace(1,0,24000)[:,None]
write('premix',x)
subprocess.run(['ffmpeg','-y','-v','error','-i','audio/premix.wav','-af','loudnorm=I=-14:TP=-2:LRA=10,aresample=48000','-c:a','pcm_s24le','audio/mix.wav'],check=True)
