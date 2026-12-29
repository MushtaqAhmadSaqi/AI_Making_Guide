from motion import *
def construct(mesh,link,keys):
 def lathe(name,prof,mat,n=256):
  v=[];f=[]
  for r,z in prof:
   for i in range(n):
    a=2*pi*i/n;v.append((r*cos(a),r*sin(a),z))
  for j in range(len(prof)-1):
   for i in range(n):
    k=j*n+i;l=j*n+(i+1)%n;f.append((k,l,l+n,k+n))
  return link(name,mesh(name,v,f,mat))
 def ring(name,r,z,w,h,mat,n=256):
  b=min(.018,w*.28,h*.29)
  return lathe(name,[(r-w,z),(r-b,z),(r,z+b),(r,z+h-b),(r-b,z+h),(r-w+b,z+h),(r-w,z+h-b),(r-w,z)],mat,n)
 ring('Turntable',4.36,-.64,4.359,.55,0)
 ring('Lower lip',4.21,-.72,4.20,.11,2)
 ring('Bright bevel',4.389,-.555,.085,.055,1)
 ring('Copper inlay',4.38,-.474,.065,.025,6)
 ring('Upper bezel',4.4,-.214,.146,.145,1)
 ring('Face',4.24,-.104,4.239,.104,0)
 ring('Outer scale',4.20,-.008,.437,.027,2)
 ring('Pinstripe',4.237,-.01,.021,.035,6)
 ring('Inner scale',2.951,0,.028,.028,1)
 ring('Inset',2.83,0,2.829,.019,2)
 ring('Recess',2.695,.012,2.694,.045,0)
 ring('Index',2.618,.053,.017,.017,6)
 ring('Crown',.655,.054,.654,.078,1,128)
 ring('Hub',.603,.13,.602,.057,2,128)
 ring('Axle',.263,.185,.262,.072,6,96)
 ring('Axle detail',.19,.251,.189,.026,0,96)
 def block(name,w,d,h,b,mat,rounds=3):
  # Horizontal section of a filleted precision extrusion
  pts=[];faces=[];n=4*(rounds+1);b=min(b,h*.43,w*.2,d*.2)
  for z,inset in [(0,b),(.29*b,.29*b),(b,0),(h-b,0),(h-.29*b,.29*b),(h,b)]:
   for j in range(4):
    sx,sy=[(1,1),(-1,1),(-1,-1),(1,-1)][j]
    for k in range(rounds+1):
     a=(j+k/rounds)*pi/2
     r=min(.105,d*.19,w*.21)
     pts.append((sx*(w/2-r)+(r-inset)*cos(a),sy*(d/2-r)+(r-inset)*sin(a),z))
  for j in range(5):
   for i in range(n):
    k=j*n+i;l=j*n+(i+1)%n;faces.append((k,l,l+n,k+n))
  faces.extend([tuple(reversed(range(n))),tuple(range(5*n,6*n))])
  return mesh(name,pts,faces,mat)
 def markers(name,N,r,z,w,d,h,mat):
  v=[];f=[]
  for i in range(N):
   a=i*2*pi/N
   for l in [0,h]:
    for x,y in [(-w,-d),(w,-d),(w,d),(-w,d)]:
     v.append((cos(a)*x/2+sin(a)*(r-y/2),sin(a)*x/2-cos(a)*(r-y/2),z+l))
   for face in [(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:f.append(tuple(i*8+j for j in face))
  link(name,mesh(name,v,f,mat))
 markers('Fluting',300,4.363,-.416,.049,.062,.19,5)
 markers('Minute engraving',352,4.092,.021,.011,.109,.009,5)
 markers('Day engraving',88,4.016,.022,.022,.254,.015,7)
 markers('Inner divisions',88,2.51,.059,.017,.079,.014,1)
 markers('Anchor studs',11,2.37,.059,.072,.072,.021,6)
 # Unit meshes shared by the 88 chronological fins
 profiles={m:block('Fin',.18,.71,.48,.014,m) for m in (3,4,5)}
 def keys(o,values):
  last=None
  for frame,value in values:
   o.scale.z=max(.00001,value);o.keyframe_insert(data_path='scale',index=2,frame=frame+1)
 for i,row in enumerate(days):
  a=(i-20)*pi/44;r=3.36;m=4 if i==20 else 3 if row['rank_ascending']<=32 else 5
  o=link(row['date']+' | %.3f km'%row['km'],profiles[m]);o.location=(r*sin(a),-r*cos(a),0);o.rotation_euler.z=a;o['km']=row['km']
  frames={0,143,144,444,490,1080,*range(144+int(i*1.38),164+int(i*1.38),2),*range(444,491,2)}
  if i==20:frames.update(range(0,60,2))
  keys(o,[(f,row['km']*.097/.48*fin(i,f/30)) for f in sorted(frames)])
 for side,distances in enumerate(stacks):
  z=.065
  for j,v in enumerate(distances):
   h=v*.097
   name=('20 Oct • activity %02d'%(j+1)) if side else ('Rank %02d • '%(j+1)+short[j]['date'])
   o=link(name,block(name,1.16,1.22,h,.018,3+side,6));o.location=((-1,1)[side]*.92,0,z);o['km']=v
   # Anchor each advancing section to the preceding face
   lo=int(30*((22.04+.53*j) if side else (16.1+.107*j)))-1
   for f in [0,*range(lo,lo+24),1080]:
    o.location.z=.065+.097*sum(x*layer(side,k,f/30) for k,x in enumerate(distances[:j]))
    o.keyframe_insert(data_path='location',index=2,frame=f+1)
    keys(o,[(f,layer(side,j,f/30))])
   z+=h
