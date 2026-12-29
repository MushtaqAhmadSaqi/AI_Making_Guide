"""Fast previsualization of transforms before native scene evaluation."""
from geometry import *
import struct,numpy as np
objects=[];meshes=[]
class Part(dict):
 def __init__(self,n,i):
  self.i=i;self.name=n;self.scale=Vector();self.rotation_euler=Vector();self.location=(0,0,0);objects.append(self)
 def keyframe_insert(self,**kw):pass
 def __setattr__(self,k,v):
  if k=='location' and isinstance(v,tuple):v=Vector(*v)
  object.__setattr__(self,k,v)
class Vector:
 def __init__(self,x=0,y=0,z=0):self.x=x;self.y=y;self.z=z
def mesh(name,V,F,mat):
 tris=[(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)]
 meshes.append((V,tris,mat));return len(meshes)-1
construct(mesh,Part,None)
with open('cache/meshes.bin','wb') as out:
 def put(*v):out.write(struct.pack('<'+'i'*len(v),*v))
 put(len(meshes),len(objects))
 for v,tris,m in meshes:put(len(v),len(tris),m);out.write(np.array(v,'<f4').tobytes());out.write(np.array(tris,'<i4').tobytes())
 put(*[o.i for o in objects])
 for f in range(1080):
  t=f/30;a,e,w,(tx,ty,tz)=camera(t);out.write(struct.pack('<f',w))
  R=np.array([[cos(a),sin(a),0],[-sin(a)*sin(e),cos(a)*sin(e),cos(e)],[sin(a)*cos(e),-cos(a)*cos(e),sin(e)]])
  world=[]
  for j,o in enumerate(objects):
   rot=o.rotation_euler.z;z=o.location.z;k=1
   if ' | ' in o.name:
    i=j-len(objects)+128;k=max(.00001,fin(i,t)*o['km']*.097/.48)
   if j>=len(objects)-40:
    side=int(j>=len(objects)-8);idx=j-len(objects)+(8 if side else 40);k=max(.00001,layer(side,idx,t));z=.065+.097*sum(x*layer(side,l,t) for l,x in enumerate(stacks[side][:idx]))
   world.append([[cos(rot),-sin(rot),0,o.location.x-tx],[sin(rot),cos(rot),0,o.location.y-ty],[0,0,k,z-tz]])
  M=R@np.array(world);M[:,2,3]-=24;out.write(M.astype('<f4').tobytes())
