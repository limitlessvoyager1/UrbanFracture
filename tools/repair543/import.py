from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
base=Path('source-art/repair538/pass7')
regpath=Path('source-art/repair538/assets.json')
reg=json.loads(regpath.read_text())
for name,cols,rows,height in [('niko',4,2,150),('marcus',2,4,136)]:
 p=base/(name+'-family.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size
 assert a[0,0,3]<=1
 frames=[]
 for n in range(8):
  x0=n%cols*W//cols;x1=(n%cols+1)*W//cols;y0=n//cols*H//rows;y1=(n//cols+1)*H//rows
  if name=='marcus':
   y0,y1=[(0,430),(0,430),(430,814),(430,806),(814,1020),(806,1020),(1020,H),(1020,H)][n]
  ys,xs=np.where(a[y0:y1,x0:x1,3]>96)
  l=x0+int(xs.min());t=y0+int(ys.min());r=x0+int(xs.max())+1;b=y0+int(ys.max())+1
  assert len(xs)>1000
  fy,fx=np.where(a[b-12:b,x0:x1,3]>96);root=x0+(int(fx.min())+int(fx.max()))/2
  frames.append({'rect':[l,t,r-l,b-t],'root':[root-l,b-t]})
 scale=height/frames[7]['rect'][3]
 for f in frames:
  f.update(x=-f['root'][0]*scale,y=-f['root'][1]*scale,w=f['rect'][2]*scale,h=f['rect'][3]*scale,scale=scale)
 out=Path('artwork/assets/repair543')/(name+'Family.webp');im.save(out,lossless=True,exact=True)
 assert Image.open(out).convert('RGBA').tobytes()==im.tobytes()
 src='assets/repair543/'+out.name
 reg['assets'][src]={'file':out.as_posix(),'transferFile':out.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
 (base/(name+'-import.json')).write_text(json.dumps({'src':src,'frames':frames,'scaleRule':'one standing frame7 anatomical scale; no pose-height normalization'},indent=2)+'\n')
regpath.write_text(json.dumps(reg,indent=2)+'\n')

