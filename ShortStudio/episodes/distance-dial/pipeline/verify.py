from motion import *
import struct,numpy as np,sys,hashlib
from pathlib import Path
from collections import defaultdict
if len(sys.argv)>1:
 raw=Path(sys.argv[1]).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==stats['sha256']
 d=defaultdict(float)
 for t in json.loads(raw)['semanticSegments']:
  if t.get('activity'):d[t['startTime'][:10]]+=t['activity']['distanceMeters']/1000
 assert len(d)==88 and all(abs(d[r['date']]-r['km'])<1e-9 for r in days)
 print('Independent raw sum',sum(d.values()))
v=sorted(d['km'] for d in days)
assert sum(v[:32])<v[-1]<sum(v[:33])
assert [round(z,2) for z in [sum(v),(v[43]+v[44])/2,sum(v[:32]),v[-1],v[-1]-sum(v[:32])]]==[458.37,3.09,52.88,54.84,1.96]
with open('cache/meshes.bin','rb') as f:
 n,o=struct.unpack('<ii',f.read(8));heights=[]
 for i in range(n):
  nv,nt,material=struct.unpack('<iii',f.read(12))
  vs=np.frombuffer(f.read(nv*12),'<f4').reshape(-1,3);heights.append(np.ptp(vs[:,2]));f.seek(nt*12,1)
 ids=np.frombuffer(f.read(o*4),'<i4');m=np.frombuffer(f.read(),'<f4').reshape(1080,1+12*o)[:,1:].reshape(1080,o,3,4)
 sizes=np.linalg.norm(m[:,:,:,2],axis=2)*np.array(heights)[ids]
 for frame,values in [(310,[row['km'] for row in days]),(815,stacks[0]+stacks[1]),(1079,stacks[0]+stacks[1])]:
  j=-128 if frame==310 else -40
  err=max(abs(sizes[frame,j:][:len(values)]/.097-values))
  print('Frame',frame,'max distance error in km',err)
  assert err<.00005
sh=json.load(open('storyboard/storyboard.json'))['shots']
assert all(u['exitFrame']==w['frame'] for u,w in zip(sh,sh[1:])) and sh[-1]['exitFrame']==1080
print('Verified ranks, sums, 7 consecutive scenes, fin and stack dimensions.')
assert len(sh)==7 and sh[0]['frame']==0
for i,num in [(1,sum(v)),(2,(v[43]+v[44])/2),(3,sum(v[:32])),(4,v[-1]),(6,v[-1]-sum(v[:32]))]:
 assert sh[i]['headline']==f'{num:.2f} km'
from motion import tally
for i in [1,3,4]:
 assert f"{tally((sh[i]['exitFrame']-1)/30,i):.2f} km"==sh[i]['headline']
print("Confirmed headline and settled counter values agree with the daily data.")
