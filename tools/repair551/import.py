from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
p=Path('source-art/repair551/marcus-turn.png');im=Image.open(p).convert('RGBA');assert im.size==(1536,1024)
a=np.array(im);frames=[]
for i in range(6):
 x0=i%3*512;y0=i//3*512;alpha=a[y0:y0+512,x0:x0+512,3];ys,xs=np.where(alpha>96)
 l=x0+int(xs.min());r=x0+int(xs.max())+1;t=y0+int(ys.min());b=y0+int(ys.max())+1
 assert min(l-x0,t-y0,x0+512-r,y0+512-b)>1,(i,'source clipped')
 fy,fx=np.where(alpha[max(0,b-y0-45):b-y0]>96);root=x0+(int(fx.min())+int(fx.max()))/2
 frames.append({'rect':[l,t,r-l,b-t],'root':[root-l,b-t],'opaqueHeight':b-t})
k=136/frames[5]['opaqueHeight']
for f in frames:f.update(scale=k,x=-f['root'][0]*k,y=-f['root'][1]*k,w=f['rect'][2]*k,h=f['rect'][3]*k)
target=Path('artwork/assets/repair551/marcus-turn.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
data={'src':'assets/repair551/marcus-turn.webp','frames':frames,'scaleRule':'one standing calibration136; full body authored turns; no pose normalization'}
Path('source-art/repair551/marcus-import.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf8')
reg=Path('source-art/repair538/assets.json');d=json.loads(reg.read_text(encoding='utf8'));d['assets'][data['src']]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};reg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf8')
v=Path('dist/legthrow-view286.js');s=v.read_text(encoding='utf8');assert 'const turn551Data=' not in s
block='const turn551Data='+json.dumps(data,separators=(',',':'))+",turn551Image=new Image();S.ready=Promise.all([S.ready,new Promise((ok,fail)=>{turn551Image.onload=ok;turn551Image.onerror=()=>fail(new Error('Marcus551 turn art unavailable'));turn551Image.src=turn551Data.src;})]);\nfunction turnDraw551(c,index){const q=turn551Data.frames[index];c.imageSmoothingEnabled=true;c.drawImage(turn551Image,...q.rect,q.x,q.y,q.w,q.h);return true;}\n"
s=s.replace('function reactionBody541(f,s){',block+'function reactionBody541(f,s){')
s=s.replace("const key=flint?'flint539/standing'", "const authored551=marcus&&turn551Image.naturalWidth&&s.frame>=31&&s.frame<40,ti551=s.frame<35?1:2;const key=authored551?'marcus551/'+ti551:flint?'flint539/standing'")
s=s.replace("if(flint)return r.FlintGripView539.body539(c,{...f},false);if(marcus)","if(authored551)return turnDraw551(c,ti551);if(flint)return r.FlintGripView539.body539(c,{...f},false);if(marcus)")
s=s.replace("q.reactionSource541=flint?", "q.authoredTurn551=!!authored551;q.reactionSource541=authored551?{src:turn551Data.src,index:ti551}:flint?")
s=s.replace('const widthScale=1-.55*Math.sin(Math.PI*s.spin),ca=', 'const widthScale=q.authoredTurn551?1:1-.55*Math.sin(Math.PI*s.spin),ca=')
s=s.replace('r.LegThrowView286={','r.LegThrowView286={turn551Data,turn551Image,turnDraw551,')
v.write_text(s,encoding='utf8',newline='\n');print(json.dumps({'imported':data['src'],'frames':6,'runtimeScope':'ordinary unarmed Marcus, Niko forward throw frames31-39 only','rgbaExact':True}))
