from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
base=Path('source-art/repair544');regpath=Path('source-art/repair538/assets.json');reg=json.loads(regpath.read_text());data={}
hands={'walk':[(197,234),(201,234),(197,245),(277,230),(182,234),(232,252),(197,250),(212,242)],'combat':[(169,236),(111,223),(120,164),(311,187),(347,134),(190,173),(181,217),(175,216)]}
for name,cols,rows,stand in [('walk',4,2,0),('combat',4,2,0),('reaction',2,4,7)]:
 p=base/('kevin-'+name+'.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size;frames=[]
 assert a[0,0,3]<=1
 for n in range(8):
  x0=n%cols*W//cols;x1=(n%cols+1)*W//cols;y0=n//cols*H//rows;y1=(n//cols+1)*H//rows
  ys,xs=np.where(a[y0:y1,x0:x1,3]>96);l=x0+int(xs.min());rr=x0+int(xs.max())+1;t=y0+int(ys.min());b=y0+int(ys.max())+1
  assert len(xs)>1000 and l>=x0 and rr<=x1
  fy,fx=np.where(a[max(t,b-int((b-t)*.2)):b,x0:x1,3]>96);rx=x0+(int(fx.min())+int(fx.max()))/2
  if name=='reaction' and n in [4,5]:rx=(l+rr)/2
  frames.append({'rect':[l,t,rr-l,b-t],'root':[rx-l,b-t],'gutter':[l-x0,t-y0,x1-rr,y1-b]})
 k=136/frames[stand]['rect'][3]
 for n,f in enumerate(frames):
  f.update(x=-f['root'][0]*k,y=-f['root'][1]*k,w=f['rect'][2]*k,h=f['rect'][3]*k,scale=k)
  if name in hands:
   x,y=hands[name][n];f['hand']=[(x+n%cols*(W//cols)-f['rect'][0]-f['root'][0])*k,(y+n//cols*(H//rows)-f['rect'][1]-f['root'][1])*k]
 target=Path('artwork/assets/repair544')/('kevin-'+name+'.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes();src='assets/repair544/'+target.name
 data[name]={'src':src,'frames':frames,'scaleRule':'one136-unit standing anatomical scale per authored family; grounded boots or body center for lying poses'}
 reg['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
regpath.write_text(json.dumps(reg,indent=2)+'\n',encoding='utf-8');(base/'import.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
