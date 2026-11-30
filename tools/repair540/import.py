from PIL import Image
from pathlib import Path
import numpy as np,json,hashlib
p=Path('source-art/repair538/pass4/niko-motion.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size
rows=[0,350,635,920,H];frames=[]
for n in range(16):
 x0=int(n%4*W/4);x1=int((n%4+1)*W/4);y0=rows[n//4];y1=rows[n//4+1]
 ys,xs=np.where(a[y0:y1,x0:x1,3]>96);assert len(xs)>3000,n
 assert xs.min()>2 and xs.max()<x1-x0-2 and ys.min()>2 and ys.max()<y1-y0-2,(n,'cell clipping')
 l=max(x0,x0+int(xs.min())-2);r=min(x1,x0+int(xs.max())+3);t=max(y0,y0+int(ys.min())-2);b=min(y1,y0+int(ys.max())+3)
 frames.append({'rect':[l,t,r-l,b-t],'ax':(r-l)/2,'ay':y0+int(ys.max())+1-t,'opaqueHeight':int(ys.max()-ys.min()+1)})
k=150/frames[0]['opaqueHeight']
for f in frames:
 f.update({'scale':k,'w':f['rect'][2]*k,'h':f['rect'][3]*k});f['ax']*=k;f['ay']*=k
out=Path('artwork/assets/repair540/nikoMotion.webp');im.save(out,lossless=True,exact=True);assert Image.open(out).convert('RGBA').tobytes()==im.tobytes()
registry=Path('source-art/repair538/assets.json');q=json.loads(registry.read_text());q['assets']['assets/repair540/nikoMotion.webp']={'file':out.as_posix(),'transferFile':out.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()};registry.write_text(json.dumps(q,indent=2)+'\n')
Path('source-art/repair538/pass4/motion-import.json').write_text(json.dumps({'src':'assets/repair540/nikoMotion.webp','frames':frames,'scaleRule':'one150unit standing anatomical scale; no per-pose height normalization'},indent=2)+'\n')
print('Imported16fullbody motion poses; common scale',k)

p=Path('source-art/repair538/pass4/marcus-leg-alpha.png');im=Image.open(p).convert('RGBA');a=np.array(im);assert im.size==(1536,1024) and a[0,0,3]==0
frames=[];k=136/482
for n in range(8):
 x0=n%4*384;y0=n//4*512;ys,xs=np.where(a[y0:y0+512,x0:x0+384,3]>96);assert len(xs)>15000
 assert xs.min()>2 and xs.max()<381 and ys.min()>2 and ys.max()<509,n
 l=x0+int(xs.min())-2;r=x0+int(xs.max())+3;t=y0+int(ys.min())-2;b=y0+int(ys.max())+3
 frames.append({'rect':[l,t,r-l,b-t],'ax':(x0+192-l)*k,'ay':(y0+int(ys.max())+1-t)*k,'w':(r-l)*k,'h':(b-t)*k,'scale':k})
out=Path('artwork/assets/repair540/marcusLeg.webp');im.save(out,lossless=True,exact=True);assert Image.open(out).convert('RGBA').tobytes()==im.tobytes()
Path('source-art/repair538/pass4/leg-import.json').write_text(json.dumps({'src':'assets/repair540/marcusLeg.webp','frames':frames},indent=2)+'\n')
q=json.loads(registry.read_text());q['assets']['assets/repair540/marcusLeg.webp']={'file':out.as_posix(),'transferFile':out.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()};registry.write_text(json.dumps(q,indent=2)+'\n')
print('Imported8fullbody injured-leg poses; common Marcus anatomical scale',k)
