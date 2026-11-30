from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
p=Path('source-art/repair544/bruno-walk.png');im=Image.open(p).convert('RGBA');a=np.array(im);W,H=im.size;frames=[]
for n in range(8):
 x0=n%4*W//4;x1=(n%4+1)*W//4;y0=n//4*H//2;y1=(n//4+1)*H//2;ys,xs=np.where(a[y0:y1,x0:x1,3]>96);l=x0+int(xs.min());rr=x0+int(xs.max())+1;t=y0+int(ys.min());b=y0+int(ys.max())+1
 fy,fx=np.where(a[b-int((b-t)*.2):b,x0:x1,3]>96);rx=x0+(int(fx.min())+int(fx.max()))/2;frames.append({'rect':[l,t,rr-l,b-t],'root':[rx-l,b-t]})
k=150/frames[0]['rect'][3]
for f in frames:f.update(x=-f['root'][0]*k,y=-f['root'][1]*k,w=f['rect'][2]*k,h=f['rect'][3]*k,scale=k)
target=Path('artwork/assets/repair544/bruno-walk.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes();d={'src':'assets/repair544/bruno-walk.webp','frames':frames,'scaleRule':'one150unit source standing scale; existing guard registration is149.35unit opaque height'}
Path('source-art/repair544/bruno-import.json').write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8');p=Path('source-art/repair538/assets.json');r=json.loads(p.read_text());r['assets'][d['src']]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':'source-art/repair544/bruno-walk.png','rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};p.write_text(json.dumps(r,indent=2)+'\n',encoding='utf-8')
p=Path('dist/enemy-feedback-view497.js');s=p.read_text(encoding='utf-8');assert 'const bruno544Data=' not in s
block='''
const bruno544Data=DATA,bruno544Image=new Image(),brunoReady544=new Promise(done=>{bruno544Image.onload=()=>done(true);bruno544Image.onerror=()=>done(false);bruno544Image.src=bruno544Data.src;});S.ready=Promise.all([S.ready,brunoReady544]);
function brunoGait544(f){return !!(f?.type==='enforcer'&&!f.baylor237&&!f.sterlingGuard152&&!f.casinoSecurity192&&!f.routeTruck197&&!f.npcIdentity&&!N.Workers233?.is(f)&&!f.weapon&&!f.heldWeapon248&&f.hp>0&&f.walk&&!f.down&&!f.flight&&!f.jump&&!f.stun&&!f.shock&&!f.hold&&!f.heldBy&&!f.pairVisual&&!f.grappleSession119?.active&&!f.forestLock125&&!f.dormant&&!f.guarding&&!f.blocking&&(!f.act||f.act.name==='enemyStep210'));}
function brunoDraw544(c,f){if(!brunoGait544(f)||!bruno544Image.naturalWidth)return false;const i=Math.floor((((f.walkPhase||0)%1)+1)%1*8),q=bruno544Data.frames[i];c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(bruno544Image,...q.rect,q.x,q.y,q.w,q.h);c.restore();f.realistic544={identity:'Bruno',family:'walk',index:i,source:bruno544Data.src};return true;}
'''.replace('DATA',json.dumps(d,separators=(',',':')))
s=s.replace('S.draw=function(c,f,t,k){\n delete f.canonicalBody539;',block+'\nS.draw=function(c,f,t,k){\n delete f.canonicalBody539;')
s=s.replace('()=>kevinDraw544(c,injured||f,t)||','()=>brunoDraw544(c,injured||f)||kevinDraw544(c,injured||f,t)||');s=s.replace('r.EnemyFeedbackView497={','r.EnemyFeedbackView497={bruno544Data,bruno544Image,brunoReady544,brunoGait544,')
p.write_text(s,encoding='utf-8',newline='\r\n')
