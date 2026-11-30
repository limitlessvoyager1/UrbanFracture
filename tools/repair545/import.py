from pathlib import Path
from PIL import Image
import json,numpy as np,hashlib
base=Path('source-art/repair545');spec=[('biker','walk','frankie-walk',138),('biker','combat','frankie-combat',138),('cop','walk','carmen-walk',133),('sato','walk','saito-walk',136),('akari','walk','akari-walk',131)]
hands={'frankie-walk':[(190,230),(196,240),(191,236),(253,245),(185,250),(206,248),(207,251),(216,243)],'frankie-combat':[(171,221),(111,184),(135,81),(305,120),(366,116),(326,228),(199,235),(186,222)],'carmen-walk':[(174,220),(182,237),(200,242),(234,233),(156,243),(245,237),(188,239),(210,234)]}
data={};rp=Path('source-art/repair538/assets.json');reg=json.loads(rp.read_text())
for actor,family,name,target in spec:
 p=base/(name+'.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size;assert W==1536 and H==1024 and a[0,0,3]<=2;frames=[]
 for n in range(8):
  x0=n%4*384;y0=n//4*512;x1=x0+384
  if name=='frankie-combat' and n==4:x1=400
  if name=='frankie-combat' and n==5:x0=400
  ys,xs=np.where(a[y0:y0+512,x0:x1,3]>96);l=x0+int(xs.min());r=x0+int(xs.max())+1;t=y0+int(ys.min());b=y0+int(ys.max())+1;assert len(xs)>1000
  fy,fx=np.where(a[b-int((b-t)*.2):b,x0:x1,3]>96);rx=x0+(int(fx.min())+int(fx.max()))/2;frames.append({'rect':[l,t,r-l,b-t],'root':[rx-l,b-t],'gutter':[l-x0,t-y0,x1-r,y0+512-b]})
 k=target/frames[0]['rect'][3]
 for n,f in enumerate(frames):
  f.update(x=-f['root'][0]*k,y=-f['root'][1]*k,w=f['rect'][2]*k,h=f['rect'][3]*k,scale=k)
  if name in hands:
   hx,hy=hands[name][n];f['hand']=[(hx+n%4*384-f['rect'][0]-f['root'][0])*k,(hy+n//4*512-f['rect'][1]-f['root'][1])*k]
 dst=Path('artwork/assets/repair545')/(name+'.webp');im.save(dst,lossless=True,exact=True);assert Image.open(dst).convert('RGBA').tobytes()==im.tobytes();src='assets/repair545/'+dst.name
 data.setdefault(actor,{})[family]={'src':src,'frames':frames,'scaleRule':'One canonical standing anatomical scale per family, never per-pose height normalization','logicalStandingHeight':target}
 reg['assets'][src]={'file':dst.as_posix(),'transferFile':dst.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest()}
rp.write_text(json.dumps(reg,indent=2)+'\n',encoding='utf-8');(base/'import.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')

