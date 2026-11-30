from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
p=Path('source-art/repair538/pass6/niko-punch.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size
assert W==H and a[0,0,3]==0
frames=[]
for n in range(4):
 x0=n%2*W//2;x1=(n%2+1)*W//2;y0=n//2*H//2;y1=(n//2+1)*H//2;ys,xs=np.where(a[y0:y1,x0:x1,3]>96)
 assert len(xs)>15000 and min(xs)>4 and max(xs)<x1-x0-4 and min(ys)>4 and max(ys)<y1-y0-4
 l=x0+int(xs.min())-2;r=x0+int(xs.max())+3;t=y0+int(ys.min())-2;b=y0+int(ys.max())+3;sole=y0+int(ys.max())+1
 fy,fx=np.where(a[sole-14:sole,x0:x1,3]>96);rootX=x0+(int(fx.min())+int(fx.max()))/2
 if n in [1,2]:
  py,px=np.where(a[y0:sole-int((sole-t)*.18),x0:x1,3]>96);right=int(px.max());mask=px>=right-15;hx=x0+float(px[mask].mean());hy=y0+float(py[mask].mean())
 elif n==3:
  top=y0+int(ys.min());py,px=np.where(a[top:top+24,x0:x1,3]>96);hx=x0+float(px.mean());hy=top+float(py.mean())
 else:hx=hy=None
 frames.append({'rect':[l,t,r-l,b-t],'root':[rootX-l,sole-t],'handSource':None if hx is None else [hx-l,hy-t],'opaqueHeight':int(ys.max()-ys.min()+1)})
k=150/frames[0]['opaqueHeight']
for f in frames:f.update({'scale':k,'w':f['rect'][2]*k,'h':f['rect'][3]*k,'x':-f['root'][0]*k,'y':-f['root'][1]*k,'hand':None if f['handSource'] is None else [(f['handSource'][0]-f['root'][0])*k,(f['handSource'][1]-f['root'][1])*k]})
assert frames[3]['hand'][1]<-180
out=Path('artwork/assets/repair542/nikoPunch.webp');im.save(out,lossless=True,exact=True);assert Image.open(out).convert('RGBA').tobytes()==im.tobytes()
Path('source-art/repair538/pass6/punch-import.json').write_text(json.dumps({'src':'assets/repair542/nikoPunch.webp','frames':frames,'scaleRule':'one150unit standing anatomical scale; measured sole root and source knuckles'},indent=2)+'\n')
rp=Path('source-art/repair538/assets.json');reg=json.loads(rp.read_text());reg['assets']['assets/repair542/nikoPunch.webp']={'file':out.as_posix(),'transferFile':out.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()};rp.write_text(json.dumps(reg,indent=2)+'\n')
