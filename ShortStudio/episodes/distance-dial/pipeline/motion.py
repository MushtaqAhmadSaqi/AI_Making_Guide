import math,json
from math import radians as rad,sin,cos,pi
days=json.load(open('data/processed/days.json'))
stats=json.load(open('data/analysis/stats.json'))
short=sorted(days,key=lambda r:r['km'])[:32]
stacks=[[r['km'] for r in short],stats['peak_segments_km']]
def ease(x):
 x=max(0,min(1,x));return x*x*(3-2*x)
def go(t,a,b):return ease((t-a)/(b-a))
def layer(side,j,t):
 t0,step,rise=((16.10,.107,.33),(22.04,.53,.58))[side]
 return go(t,t0+j*step,t0+j*step+rise)
def fin(i,t):
 if t<4.8:return .65+.35*go(t,0,1.7) if i==20 else 1
 return go(t,4.8+i*.046,5.32+i*.046)*(1-go(t,14.8+(days[i]['rank_ascending']<=32)*.58,15.68+(days[i]['rank_ascending']<=32)*.58))
def tally(t,scene):
 if scene==1:return sum(r['km']*fin(i,t) for i,r in enumerate(days))
 side=scene-3;return sum(v*layer(side,j,t) for j,v in enumerate(stacks[side]))
# time, azimuth from front, elevation, horizontal field, target depth, height, x
views=[
[(0,-33,12,6.65,-2.4,2.08,0),(2.4,-13,12,8.42,-1.85,2.43,0),(4.8,9,17,9.6,-1,2.18,0)],
[(4.8,9,27,9.6,0,1.35,0),(7.5,34,49,10.45,0,.74,0),(10.8,52,41,10.7,0,.66,0)],
[(10.8,-69,10,3.2,0,.9,0),(15.6,-32,16,4.65,0,.83,0)],
[(15.6,-21,17,8.5,0,1.7,0),(18.7,-11,11,9.35,0,2.27,0),(21.6,-6,8,9.8,0,2.5,0),(25.3,6,7,9.8,0,2.52,0),(27.6,10,6,9.8,0,2.52,0)],
[(27.6,0,3,3.55,0,5.12,0),(30.22,0,2,3.92,0,5.07,0),(32.1,0,5,9.64,0,2.48,0),(36,0,5.5,10.1,0,2.45,0)]]
def camera(t):
 keys=next(v for v in reversed(views) if v[0][0]<=t)
 for a,b in zip(keys,keys[1:]):
  if t<=b[0]: break
 u=(t-a[0])/(b[0]-a[0]);u=.45*u+.55*ease(u) if b[0]!=32.1 else ease(u)
 az,el,w,y,z,x=[p+(q-p)*u for p,q in zip(a[1:],b[1:])]
 if 10.8<=t<15.6:
  x=3.36*sin(rad(az));y=-3.36*cos(rad(az))
 # Offset the optical centre above the lower legend, preserving the measuring plane.
 if t<4.8:z-=.13
 elif t<10.8:z-=.5
 elif 15.6<=t<27.6:z-=.55
 elif t>=30.22:z-=.41*go(t,30.22,32.1)
 return rad(az),rad(el),w,(x,y,z)
