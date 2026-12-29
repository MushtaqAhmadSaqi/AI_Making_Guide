import functools
from PIL import Image,ImageDraw,ImageFont
from motion import *
shots=json.load(open('storyboard/storyboard.json'))['shots']
palette=json.load(open('config/design-tokens.json'))
ink,cool,hot,muted=[palette[k] for k in ('ink','cool','hot','muted')]
@functools.lru_cache(180)
def font(kind,px):
 file={'serif':'InstrumentSerif-Italic','mono':'JetBrainsMono-Variable'}.get(kind,'DMSans-Variable')
 f=ImageFont.truetype('../../public/fonts/'+file+'.ttf',px)
 if kind=='mono':f.set_variation_by_axes([530])
 elif kind!='serif':f.set_variation_by_axes([40,{'bold':780,'black':880,'body':550}[kind]])
 return f
@functools.lru_cache(4)
def scrim(w,h,strong):
 alpha=Image.new('L',(1,h));alpha.putdata([round(240*max(go(i/h,.61,.735) if strong else 0,1.0*go(i/h,.61,.744),(.94 if strong else .52)*(1-go(i/h,.285,.38)))) for i in range(h)])
 return alpha.resize((w,h)),Image.new('RGB',(w,h),'#060e18')
def compose(im,f,cover=False):
 t=f/30;i=max(k for k,s in enumerate(shots) if s['frame']<=f);s=shots[i];u=t-s['start'];end=s['end']-t
 w,h=im.size;scale=w/1080
 alpha,dark=scrim(w,h,i in [2,5]);im.paste(dark,mask=alpha)
 overlay=Image.new("RGBA",im.size);draw=ImageDraw.Draw(overlay)
 def p(v):return round(v*scale)
 def color(c,a=1):return (*bytes.fromhex(c[1:]),round(255*a))
 def txt(x,y,string,kind,size,c=ink,limit=815,align='ls',a=1):
  ft=font(kind,p(size))
  if ft.getlength(string)>p(limit):ft=font(kind,max(9,int(ft.size*p(limit)/ft.getlength(string))))
  draw.text((p(x),p(y)),string,fill=color(c,a),font=ft,anchor=align)
  return ft.getlength(string)/scale
 def stroke(x,y,X,Y,c=ink,thick=2,a=1):draw.line((p(x),p(y),p(X),p(Y)),fill=color(c,a),width=max(1,p(thick)))
 def dot(x,y,r,c,a=1):draw.ellipse((p(x-r),p(y-r),p(x+r),p(y+r)),fill=color(c,a))
 a=go(u,-.1,.23) if i else 1
 b=go(end,0,.24) if i<6 else 1
 accent=cool if i in [1,2,3] else hot
 y=262+(1-a)*24-18*(1-b)
 dot(111,y-12,8,accent,a*b);txt(140,y,s['label'],'mono',35,muted,a=a*b)
 k=go(u,-.06,.30) if i else 1;off=42*(1-k)-22*(1-b)
 if i in (0,5):
  txt(94,409+off,s['headline'],'bold',129,ink,a=k*b)
  j=go(u,.02,.48) if not cover else 1
  if i==0:j=.58+.42*j
  txt(99,538+(1-j)*30,s['italic'],'serif',161,accent,a=j*b)
 else:
  value=s['headline'].split()[0]
  if i in (1,3,4):value='%.2f'%tally(t,i)
  size=164 if i==1 else 184
  length=txt(89,451+off,value,'black',size,ink,620,a=k*b)
  txt(112+length,451+off,'km','serif',124,accent,175,a=k*b)
  if i==6:txt(105,566+off,'farther','serif',124,hot,a=k*b)
 if i==5:
  # Project both actual top edges, then mark the excess at equal scale
  az,el,width,target=camera(t)
  heights=[960-(.065+sum(v)*.097-target[2])*1080/width*cos(el) for v in stacks]
  yt,yb=heights[1],heights[0];v=go(u,.24,.8)*go(end,1.05,1.34)
  stroke(403,yb,555,yb,cool,3,v);stroke(525,yt,676,yt,hot,3,v)
  stroke(540,yb,540,yb+(yt-yb)*v,ink,3,v)
  dot(540,yb,5,cool,v);dot(540,yt,5,hot,v)
  for j,(x,lab,col) in enumerate([(273,'32 days',cool),(798,'1 day',hot)]):
   txt(x,822,lab,'bold',58,col,247,'ms',v)
 appear=go(u,.16,.53)*b if not cover else 1
 if i==2:
  # The split is by rank, with exactly 44 values on each side.
  amount=go(u,.4,2.25)*b
  for tick in range(88):
   x=104+tick*9.22
   stroke(x,528,x,528-amount*(37 if tick in [43,44] else 21),cool if tick<44 else ink,4,amount)
  txt(104,587,'44 shorter','mono',34,cool,310,a=amount)
  txt(906,587,'44 longer','mono',34,ink,310,'rs',amount)
 if i==5:
  for x,lab,col in [(284,'52.88 km',cool),(776,'54.84 km',hot)]:
   txt(x,1417,lab,'bold',68,col,350,'ms',appear)
 else:
  main=s['footer']
  if i==1:
   total=sum(fin(j,t)>0 for j in range(len(days)))
   main=f'{total} days with recorded travel'
  if i==3:
   count=sum(layer(0,j,t)>.01 for j in range(32))
   main=('Adding the distances' if count<2 else '%d days combined'%count)
  if i==4:
   count=sum(layer(1,j,t)>.01 for j in range(8))
   main='The first activity' if count<2 else str(count)+' activities in one day'
  if i==6:
   txt(100,1395,'than the 32 shortest days','bold',59,ink,815,a=appear)
   txt(100,1465,'combined.','bold',59,ink,815,a=appear)
  else:
   txt(99,1407+(1-appear)*18,main,'bold',61,ink,820,a=appear)
   extra=['DISTANCE IN KILOMETRES','ONE FIN PER RECORDED DAY','88 RECORDED DAYS','SHORTEST TO LONGEST','LONGEST RECORDED DAY'][i]
   txt(103,1470,extra,'mono',34,muted,815,a=appear)
 # Delicate graduated playback line
 for q in range(7):
  x=101+q*118;l=102*go(t,shots[q]['start'],shots[q]['end'])
  stroke(x,1520,x+102,1520,muted,3,.32)
  if l:stroke(x,1520,x+l,1520,accent,4)
 im.paste(overlay,(0,0),overlay)
 return im
