from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib,re
spec=[('talon','talon-walk',171),('jaguar','jaguar-walk-v2',167.4320241691843),('gus','gus-walk',150),('aidan','aidan-walk-v2',136),('colt','colt-walk',155)]
hands={'gus':[(150,253),(151,254),(144,251),(181,249),(245,231),(279,217),(309,200),(317,202)],'aidan':[(171,220),(185,223),(236,218),(266,175),(273,170),(287,168),(177,216),(197,219)]}
bank={};rp=Path('source-art/repair538/assets.json');registry=json.loads(rp.read_text(encoding='utf-8'))
for actor,name,height in spec:
 source=Path('source-art/repair547')/(name+'.png');im=Image.open(source).convert('RGBA');a=np.array(im);W,H=im.size;frames=[]
 for i in range(8):
  x0=i%4*W//4;x1=(i%4+1)*W//4;y0=i//4*H//2;y1=(i//4+1)*H//2
  ys,xs=np.where(a[y0:y1,x0:x1,3]>96);assert len(xs)>1000
  l=x0+int(xs.min());r=x0+int(xs.max())+1;t=y0+int(ys.min());b=y0+int(ys.max())+1
  assert min(l-x0,t-y0,x1-r,y1-b)>1,(actor,i,'clipped source')
  fy,fx=np.where(a[b-max(1,int((b-t)*.2)):b,x0:x1,3]>96);root=x0+(int(fx.min())+int(fx.max()))/2
  crop=[max(x0,l-2),max(y0,t-2),min(x1,r+2),min(y1,b+2)]
  frames.append({'rect':[crop[0],crop[1],crop[2]-crop[0],crop[3]-crop[1]],'root':[root-crop[0],b-crop[1]],'opaqueHeight':b-t,'opaqueBounds':[l,t,r,b],'gutter':[l-x0,t-y0,x1-r,y1-b]})
 scale=height/frames[0]['opaqueHeight']
 for i,f in enumerate(frames):
  f.update(x=-f['root'][0]*scale,y=-f['root'][1]*scale,w=f['rect'][2]*scale,h=f['rect'][3]*scale,scale=scale)
  if actor in hands:
   x,y=hands[actor][i];x+=i%4*W//4;y+=i//4*H//2;f['hand']=[(x-f['rect'][0]-f['root'][0])*scale,(y-f['rect'][1]-f['root'][1])*scale]
 target=Path('artwork/assets/repair550')/(actor+'-walk.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
 src='assets/repair550/'+target.name;bank[actor]={'src':src,'frames':frames,'standingHeight':height,'bakedWeapon':actor in ['jaguar','colt'],'source':source.as_posix()}
 registry['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':source.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
rp.write_text(json.dumps(registry,indent=2)+'\n',encoding='utf-8');Path('source-art/repair550/import.json').write_text(json.dumps(bank,indent=2)+'\n',encoding='utf-8')
p=Path('dist/enemy-feedback-view497.js');s=p.read_text(encoding='utf-8');assert 'const gait550Data='not in s
block='''
const gait550Data=DATA,gait550Images={},gait550Ready=Promise.all(Object.entries(gait550Data).map(([id,d])=>new Promise(done=>{const im=gait550Images[id]=new Image();im.onload=()=>done(true);im.onerror=()=>done(false);im.src=d.src;})));S.ready=Promise.all([S.ready,gait550Ready]);
function identity550(f){if(f?.type==='enforcer'&&f.gus219)return'gus';if(f?.type==='knifeThug'&&f.aidan204)return f.aidanVariant221==='regular'?'aidan':null;if(f?.type==='robber'&&f.colt204)return'colt';if(['talon','jaguar'].includes(f?.type)&&f.pcbi316?.id===f.type)return f.type;return null;}
function selection550(f){const id=identity550(f);if(!id||!f.walk||f.hp<=0||f.down||f.flight||f.jump||f.stun||f.shock||f.hold||f.heldBy||f.pairVisual||f.grappleSession119?.active||f.forestLock125||f.leg286||f.reverse285||f.niko283||f.dormant||f.fleeing||f.guarding||f.blocking||f.pcbiAboard316||f.heldWeapon248||N.Continuity296?.paired(f))return null;const a=f.act;if(a&&!a.step209&&!['enemyStep210','copDash'].includes(a.name)&&!['step','pause','ready'].includes(a.kind212))return null;return{id,index:Math.floor((((f.walkPhase||0)%1)+1)%1*8)};}
function gait550(c,f,t){const pick=selection550(f);if(!pick)return false;const d=gait550Data[pick.id],q=d.frames[pick.index],im=gait550Images[pick.id];if(!im?.naturalWidth)return false;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,...q.rect,q.x,q.y,q.w,q.h);const kind=pick.id==='gus'&&f.weapon==='crowbar'?'crowbar':pick.id==='aidan'&&f.weapon==='knife'?'knife':null;if(kind&&q.hand&&r.CombatView248){c.save();c.translate(...q.hand);if(kind==='crowbar')c.scale(.83,.83);r.CombatView248.weapon(c,kind,kind==='crowbar'?-.82:.08,false,t);c.restore();const rad=3.3,k=q.scale;c.drawImage(im,q.rect[0]+(q.hand[0]-q.x-rad)/k,q.rect[1]+(q.hand[1]-q.y-rad)/k,rad*2/k,rad*2/k,q.hand[0]-rad,q.hand[1]-rad,rad*2,rad*2);}c.restore();f.gait550={...pick,source:d.src};return true;}
'''.replace('DATA',json.dumps(bank,separators=(',',':')))
s=s.replace('S.draw=function(c,f,t,k){',block+'\nS.draw=function(c,f,t,k){').replace('()=>extraDraw545(c,injured||f,t)','()=>gait550(c,injured||f,t)||extraDraw545(c,injured||f,t)').replace('r.EnemyFeedbackView497={','r.EnemyFeedbackView497={gait550Data,gait550Images,gait550Ready,identity550,selection550,gait550,')
p.write_text(s,encoding='utf-8',newline='\n');print(json.dumps({'imported':list(bank),'frames':40,'rgbaExact':True}))
