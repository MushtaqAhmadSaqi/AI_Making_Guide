from titles import *
from pathlib import Path
import subprocess,sys
dest=Path('../../out/distance-dial')/sys.argv[1]
dest.mkdir(exist_ok=True,parents=True)
for frame,name in [(81,'thumbnail'),(881,'cover-b')]:
 path=dest/(name+'.png')
 if path.exists():raise FileExistsError(path)
 data=subprocess.check_output(['cache/studio','2160',str(frame),str(frame+1),'1'])
 art=Image.frombytes('RGB',(2160,3840),data).resize((1080,1920),Image.Resampling.LANCZOS)
 im=Image.new('RGB',(1080,1920),'#070e17')
 delta=178 if frame==81 else 20
 im.paste(art,(0,delta))
 mask=Image.new('L',(1,1920));mask.putdata([int(255*max(1-go(y,595,859),go(y,1450,1710))) for y in range(1920)])
 im.paste((7,14,23),(0,0,1080,1920),mask.resize((1080,1920)))
 d=ImageDraw.Draw(im)
 def typeat(x,y,st,face,size,c):
  f=font(face,size)
  while f.getlength(st)>876:
   size-=1;f=font(face,size)
  d.text((x,y),st,anchor='ms',font=f,fill=c)
 if frame==81:
  typeat(539,339,'MY TRAVEL LOG','mono',42,muted)
  typeat(534,647,'1 day vs. 32','black',201,ink)
  typeat(539,778,'Which went farther?','serif',123,hot)
  typeat(540,1668,'SEP  –  DEC  2026','mono',39,muted)
 else:
  typeat(540,365,'TRAVEL DIARY','mono',39,muted)
  typeat(540,610,'Too close','black',164,ink)
  typeat(540,775,'to call?','serif',185,hot)
  typeat(265,1410,'32 days','bold',79,ink)
  typeat(800,1410,'1 day','bold',79,ink)
 im.save(path)
subprocess.run(['node','../../scripts/studio/thumb-check.mjs',dest,dest/'thumbnail.png',dest/'cover-b.png'],check=True)
