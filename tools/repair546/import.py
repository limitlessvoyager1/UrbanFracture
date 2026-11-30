from pathlib import Path
from PIL import Image
import json,numpy as np,hashlib,re
spec=[('bouncer','brick-walk',153),('boss','jackal-walk',140),('robber','jesse-walk',137),('security','otis-walk',155),('gangster','leroy-walk-v2',157)]
hands={'jackal-walk':[(160,232),(160,238),(152,235),(178,240),(156,238),(160,236),(163,235),(172,236)],'otis-walk':[(102,261),(109,268),(102,269),(205,244),(184,262),(191,268),(112,272),(128,268)]}
bank={};rp=Path('source-art/repair538/assets.json');reg=json.loads(rp.read_text())
for actor,name,height in spec:
 p=Path('source-art/repair546')/(name+'.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size;assert (W,H)==(1536,1024) and a[0,0,3]<=2;frames=[]
 for n in range(8):
  x0=n%4*384;y0=n//4*512;ys,xs=np.where(a[y0:y0+512,x0:x0+384,3]>96);l=x0+int(xs.min());r=x0+int(xs.max())+1;t=y0+int(ys.min());b=y0+int(ys.max())+1;assert len(xs)>1000
  fy,fx=np.where(a[b-int((b-t)*.2):b,x0:x0+384,3]>96);rx=x0+(int(fx.min())+int(fx.max()))/2;frames.append({'rect':[l,t,r-l,b-t],'root':[rx-l,b-t],'gutter':[l-x0,t-y0,x0+384-r,y0+512-b]})
 k=height/frames[0]['rect'][3]
 for n,f in enumerate(frames):
  f.update(x=-f['root'][0]*k,y=-f['root'][1]*k,w=f['rect'][2]*k,h=f['rect'][3]*k,scale=k)
  if name in hands:
   x,y=hands[name][n];f['hand']=[(x+n%4*384-f['rect'][0]-f['root'][0])*k,(y+n//4*512-f['rect'][1]-f['root'][1])*k]
 dst=Path('artwork/assets/repair546')/(name+'.webp');im.save(dst,lossless=True,exact=True);assert Image.open(dst).convert('RGBA').tobytes()==im.tobytes();src='assets/repair546/'+dst.name
 bank[actor]={'walk':{'src':src,'frames':frames,'logicalStandingHeight':height,'scaleRule':'one canonical standing scale across complete walk family','bakedFirearm':actor=='robber','cigar':actor=='gangster'}}
 reg['assets'][src]={'file':dst.as_posix(),'transferFile':dst.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest()}
rp.write_text(json.dumps(reg,indent=2)+'\n',encoding='utf-8');Path('source-art/repair546/import.json').write_text(json.dumps(bank,indent=2)+'\n',encoding='utf-8')
p=Path('dist/enemy-feedback-view497.js');s=p.read_text(encoding='utf-8');m=re.search(r'const extra545Data=(.*),extra545Images=',s);d=json.loads(m[1]);assert 'bouncer' not in d;d.update(bank);s=s[:m.start(1)]+json.dumps(d,separators=(',',':'))+s[m.end(1):]
s=s.replace("extra545Data[f?.type]&&!f.poolState193", "extra545Data[f?.type]&&!f.sterlingBoss195&&!f.dirk182&&!f.aidan204&&!f.colt204&&!f.gus&&!f.poolState193")
# Same authoritative props; only their hand registration is supplied by the new body.
needle="if(f.type==='cop'&&f.weapon==='baton'&&q.hand&&r.CombatView248)"
s=s.replace(needle,"if((f.type==='cop'&&f.weapon==='baton'||f.type==='security'&&(f.weapon==='baton'||!f.weapon)||f.type==='boss'&&['knife','pipe','bat','plank','stick','baton','chain','crowbar',null,undefined].includes(f.weapon))&&q.hand&&r.CombatView248)")
s=s.replace("r.CombatView248.weapon(c,'baton',.2,false,t);c.restore();const rad=3.5", "const kind=f.type==='boss'?(f.weapon||'knife'):'baton';if(f.type==='security'){c.rotate(1.2);c.scale(.5,.5);}r.CombatView248.weapon(c,kind,f.type==='security'?0:.2,false,t);c.restore();const rad=3.5")
p.write_text(s.rstrip()+'\n',encoding='utf-8',newline='\r\n')
