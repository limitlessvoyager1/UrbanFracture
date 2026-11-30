from pathlib import Path
from PIL import Image,ImageFilter,ImageChops
from collections import deque
import json,shutil,statistics,hashlib
R=Path(__file__).resolve().parents[2];S=R/'source-art/home434';O=R/'dist/assets/home434'
paths=json.loads((S/'input-paths.json').read_text());masters={}
for k,p in paths.items():
 target=S/(k+'.png')
 if not target.exists():shutil.copy2(p,target)
 masters[k]=Image.open(target).convert('RGBA')
def components(im):
 w,h=im.size;data=bytearray(im.getchannel('A').point(lambda a:255 if a>96 else 0).tobytes());out=[]
 for i,a in enumerate(data):
  if not a:continue
  data[i]=0;q=deque([i]);pixels=[];left=w;top=h;right=bottom=0
  while q:
   j=q.popleft();pixels.append(j);x=j%w;y=j//w;left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
   for n in (j-1,j+1,j-w,j+w):
    if n<0 or n>=w*h or abs(n%w-x)+abs(n//w-y)!=1 or not data[n]:continue
    data[n]=0;q.append(n)
  if len(pixels)>1000:out.append((len(pixels),(left,top,right+1,bottom+1),pixels))
 return sorted(out,reverse=True)
def isolate(im,component):
 _,bounds,pixels=component;mask=Image.new('L',im.size);b=bytearray(im.width*im.height)
 for i in pixels:b[i]=255
 mask.frombytes(bytes(b));mask=mask.filter(ImageFilter.MaxFilter(5));copy=im.copy();copy.putalpha(ImageChops.multiply(im.getchannel('A'),mask));return copy.crop(bounds)
def cells(im,cols,rows):
 out=[]
 for i in range(cols*rows):
  b=(round(i%cols*im.width/cols),round(i//cols*im.height/rows),round((i%cols+1)*im.width/cols),round((i//cols+1)*im.height/rows))
  cell=im.crop(b);out.append(isolate(cell,components(cell)[0]))
 return out
def head_x(im):
 a=im.getchannel('A');values=[]
 for y in range(round(im.height*.08),round(im.height*.18)):
  line=a.crop((0,y,im.width,y+1)).point(lambda x:255 if x>96 else 0).getbbox()
  if line:values.append((line[0]+line[2])/2)
 return statistics.median(values)
seat=masters['seats434'];seatRows=[]
for row in range(3):
 im=seat.crop((0,round(row*seat.height/3),seat.width,round((row+1)*seat.height/3)))
 comps=sorted(components(im)[:4],key=lambda x:x[1][0]);assert len(comps)==4
 seatRows.append([isolate(im,c) for c in comps])
data={'version':434,'sprites':{},'assets':{},'provenance':[]}
for key,walk,run,seatRow,old in [('default','defaultWalk434','defaultMove434',0,'default'),('pheasant-kimono','blackWalk434','blackMove434',1,'pheasant-kimono'),('pheasant-kimono-blue','blueWalk434','blueRunAlpha434',2,'pheasant-kimono-blue')]:
 original=Image.open(R/f'source-art/home433/{old}.png').convert('RGBA');idle=cells(original,5,2)[0]
 walks=cells(masters[walk],4,2);move=cells(masters[run],4,4);runs=move[8:];seats=seatRows[seatRow];stairs=[move[i] for i in [0,3,4,7]]
 heights=[im.height for im in walks];scale=216/statistics.median(heights);runScale=202/statistics.median(im.height for im in runs);seatScale=176/seats[1].height
 stairScale=216/statistics.median(im.height for im in stairs)
 poses=[idle]+walks+runs+seats+stairs;atlas=Image.new('RGBA',(2048,4096));x=y=8;rowH=0;frames=[]
 for i,im in enumerate(poses):
  if x+im.width+8>atlas.width:x=8;y+=rowH+8;rowH=0
  assert y+im.height+8<atlas.height
  atlas.alpha_composite(im,(x,y));rowH=max(rowH,im.height)
  family='idle' if i==0 else 'walk' if i<=8 else 'run' if i<=16 else 'seat' if i<=20 else 'stairs'
  size=216/idle.height if family=='idle' else scale if family=='walk' else runScale if family=='run' else stairScale if family=='stairs' else seatScale
  root=[head_x(im),im.height if family in ['idle','seat'] else statistics.median(heights) if family=='walk' else statistics.median(p.height for p in stairs) if family=='stairs' else statistics.median(p.height for p in runs)]
  hip=None
  if family=='seat':
   n=i-17;fx,fy=[(.50,.52),(.50,.54),(.64,.57),(.67,.58)][n];hip=[im.width*fx,im.height*fy]
  frames.append({'rect':[x,y,im.width,im.height],'root':root,'hip':hip,'scale':size,'family':family,'sourceSize':im.size});x+=im.width+8
 atlas=atlas.crop((0,0,2048,y+rowH+8));(S/'packed').mkdir(exist_ok=True);atlas.save(S/'packed'/(key+'.png'));path=O/(key+'.avif');atlas.save(path,format='AVIF',quality=64,speed=6)
 data['assets'][key]='assets/home434/'+path.name;data['sprites'][key]={'src':data['assets'][key],'frames':frames,'walkingHeights':heights,'walkingScale':scale,'runScale':runScale,'seatScale':seatScale}
 print(key,atlas.size,path.stat().st_size,'walk heights',heights)
upper=O/'upper.avif';masters['upper434'].convert('RGB').save(upper,format='AVIF',quality=60,speed=6);data['assets']['upper']='assets/home434/upper.avif'
for k,p in paths.items():
 target=S/(k+'.png');data['provenance'].append({'id':k,'path':target.relative_to(R).as_posix(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'dimensions':masters[k].size,'selected':k!='blueMove434','generator':'native built-in image_gen'})
for p in O.glob('*.avif'):data.setdefault('runtimeHashes',{})[p.relative_to(R/'dist').as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
(R/'dist/home434-data.js').write_text('globalThis.Home434Data='+json.dumps(data,separators=(',',':'))+';\n',encoding='utf-8')
(S/'provenance.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
print('runtimeBytes',sum(p.stat().st_size for p in O.glob('*')))
