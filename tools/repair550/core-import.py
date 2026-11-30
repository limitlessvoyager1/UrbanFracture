"""Technical lossless atlas import; source art is retained unchanged."""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
p=Path('source-art/repair550/talon-core.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size
frames=[]
for i in range(8):
 x0=i%4*W//4;x1=(i%4+1)*W//4;y0=i//4*H//2;y1=(i//4+1)*H//2
 yy,xx=np.where(a[y0:y1,x0:x1,3]>96);l=x0+int(xx.min());rr=x0+int(xx.max())+1;t=y0+int(yy.min());b=y0+int(yy.max())+1
 assert min(l-x0,t-y0,x1-rr,y1-b)>1,(i,'cropped source')
 fy,fx=np.where(a[b-max(1,int((b-t)*.2)):b,x0:x1,3]>96)
 left=max(x0,l-2);top=max(y0,t-2);right=min(x1,rr+2);bottom=min(y1,b+2)
 frames.append(dict(rect=[left,top,right-left,bottom-top],ax=x0+(int(fx.min())+int(fx.max()))/2-left,ay=b-top,opaqueHeight=b-t))
scale=171/frames[7]['opaqueHeight']
for f in frames:f['scale']=scale
target=Path('artwork/assets/repair550/talon-core.webp');im.save(target,lossless=True,exact=True)
assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
src='assets/repair550/talon-core.webp';mapping=dict(zip([14,15,40,41,42,39,24],frames[:7]))
data={'src':src,'frames':mapping,'standingHeight':171,'calibration':frames[7]}
Path('source-art/repair550/talon-core-import.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
reg=Path('source-art/repair538/assets.json');d=json.loads(reg.read_text(encoding='utf-8'));d['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};reg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
view=Path('dist/pcbi-view316.js');s=view.read_text(encoding='utf-8');assert 'core550Data' not in s
literal=json.dumps(data,separators=(',',':'))
s=s.replace('const sources=[','const core550Data='+literal+';const sources=[core550Data.src,')
s=s.replace('frame=q.frames[p.index],im=frameImage(f,frame,q);','core=f.type===\'talon\'&&core550Data.frames[p.index],frame=core||q.frames[p.index],im=core?images[core550Data.src]:frameImage(f,frame,q);')
s=s.replace('c.scale(q.scale,q.scale);','c.scale(frame.scale||q.scale,frame.scale||q.scale);')
s=s.replace('frame.sockets.weaponTip&&frame.sockets.hand','frame.sockets?.weaponTip&&frame.sockets?.hand')
# Headshots use the same newly installed idle identity rather than the old body.
s=s.replace('f=q.frames[q.animations.idle[0]],im=frameImage(e,f,q);','f=e.type===\'talon\'?core550Data.frames[14]:q.frames[q.animations.idle[0]],im=e.type===\'talon\'?images[core550Data.src]:frameImage(e,f,q);')
s=s.replace("const crop=[(e.type==='leopard'?0:f.rect[0])+f.ax-23,(e.type==='leopard'?0:f.rect[1])+f.opaqueBounds[1],46,52];","const crop=f.scale?[f.rect[0]+f.ax-23*q.scale/f.scale,f.rect[1],46*q.scale/f.scale,52*q.scale/f.scale]:[(e.type==='leopard'?0:f.rect[0])+f.ax-23,(e.type==='leopard'?0:f.rect[1])+f.opaqueBounds[1],46,52];")
s=s.replace('r.PCBI316View={','r.PCBI316View={core550Data,')
view.write_text(s,encoding='utf-8',newline='\n')
print(json.dumps({'imported':src,'nativeStates':list(mapping),'rgbaExact':True,'scale':scale}))
