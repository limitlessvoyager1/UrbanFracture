from pathlib import Path
from PIL import Image
import json,hashlib
p=Path('source-art/repair550/gunner-hold.png');im=Image.open(p).convert('RGBA');assert im.size==(2172,724),im.size
target=Path('artwork/assets/repair550/gunner-hold.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
src='assets/repair550/gunner-hold.webp';reg=Path('source-art/repair538/assets.json');d=json.loads(reg.read_text(encoding='utf-8'));d['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};reg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
v=Path('dist/forest-grab501-view.js');s=v.read_text(encoding='utf-8');assert 'dog550' not in s
s=s.replace('const front550=new Image();',"const front550=new Image(),dog550=new Image();\nS.ready=Promise.all([S.ready,new Promise((ok,fail)=>{dog550.onload=ok;dog550.onerror=()=>fail(new Error('Gunner550 hold art unavailable'));dog550.src='"+src+"';})]);")
s=s.replace("if(f===g.gunner125)return false;","""if(f===g.gunner125){
   if(q.phase!=='hold'||f.z||!dog550.naturalWidth)return false;
   const n=Math.floor((g.time-q.contact)*4.5)%2,scale=root.WrestlingArena?.ringScale(g,f.y)??1;
   c.save();c.translate(f.x-g.camera,f.y);c.scale(f.dir*scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(dog550,1086*n,0,1086,724,-500*.13,-604*.13,1086*.13,724*.13);c.restore();return true;
  }""")
s=s.replace('root.ForestGrabView501={front550,','root.ForestGrabView501={dog550,front550,')
v.write_text(s,encoding='utf-8',newline='\n')
Path('source-art/repair550/dog-registration.json').write_text(json.dumps({'source':src,'scale':.13,'cell':[1086,724],'root':[500,604],'muzzle':[[990,400],[1014,480]],'nativeHoldDistance':64,'scope':'Front ordinary Marcus hold while actual Native companion is grounded and biting. Fixed anatomical scale; physical dog location unchanged.'},indent=2)+'\n',encoding='utf-8')
print('Imported lossless two-phase grounded companion hold; Native position/timers/damage unchanged')
