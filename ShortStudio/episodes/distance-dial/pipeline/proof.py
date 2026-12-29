import subprocess,sys
from PIL import Image
from titles import compose
name=sys.argv[1]; frames=[int(z) for z in sys.argv[2:]] or [53,131,215,310,385,507,628,737,812,878,966,1055]
sheet=Image.new('RGB',(1080,480*((len(frames)+3)//4)))
for j,f in enumerate(frames):
 raw=subprocess.check_output(['cache/studio','810',str(f),str(f+1),'1'])
 im=compose(Image.frombytes('RGB',(810,1440),raw),f)
 im.save('cache/'+name+'-%04d.png'%f)
 sheet.paste(im.resize((270,480),Image.Resampling.LANCZOS),((j%4)*270,(j//4)*480))
sheet.save('cache/'+name+'.jpg',quality=94)
