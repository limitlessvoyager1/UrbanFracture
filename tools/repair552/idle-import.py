from pathlib import Path
from PIL import Image
import hashlib,json
p=Path('source-art/repair552/gunner-idle.png');im=Image.open(p).convert('RGBA');assert im.size==(1536,1024)
target=Path('artwork/assets/repair552/gunner-idle.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
src='assets/repair552/gunner-idle.webp';reg=Path('source-art/repair538/assets.json');d=json.loads(reg.read_text(encoding='utf8'));d['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};reg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf8')
p=Path('dist/forest-downtown-art.js');s=p.read_text(encoding='utf8');assert 'idle552'not in s
s=s.replace('const sprites={};',"const sprites={},idle552=new Image();\n const idleReady552=new Promise((ok,fail)=>{idle552.onload=ok;idle552.onerror=()=>fail(new Error('Gunner552 neutral idle unavailable'));idle552.src='"+src+"';});")
s=s.replace('function idle(c,kind){',"function idle(c,kind){\n  if(kind==='gunner'&&idle552.naturalWidth){const k=.0759/1.32;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(idle552,-795.7539498721758*k,-948*k,1536*k,1024*k);c.restore();return true;}")
s=s.replace('root.ForestDowntownArt={','root.ForestDowntownArt={idle552,idleReady552,idleUnit552:{scale:.0759,legacyCallerScale:1.32,root:[795.7539498721758,948]},')
s=s.replace('Promise.all([root.PolishedSprites.ready,ready])','Promise.all([root.PolishedSprites.ready,ready,idleReady552])');p.write_text(s,encoding='utf8',newline='\n')
p=Path('dist/forest-grab501-view.js');s=p.read_text(encoding='utf8');old='c.drawImage(dog550,1086*n,0,1086,724,-500*.13,-604*.13,1086*.13,724*.13);';assert old in s
s=s.replace(old,"const dogScale552=.18,dogRoot552=[990,1014][n]-64/dogScale552;c.drawImage(dog550,1086*n,0,1086,724,-dogRoot552*dogScale552,-604*dogScale552,1086*dogScale552,724*dogScale552);")
p.write_text(s,encoding='utf8',newline='\n')
Path('source-art/repair552/gunner-scale.json').write_text(json.dumps({'idle':{'source':src,'scale':.0759,'legacyCallerScale':1.32,'root':[795.7539498721758,948],'reference':'Existing505 growl authored unit; closed-mouth idle counterpart'},'hold':{'source':'assets/repair550/gunner-hold.webp','scale':.18,'muzzleX':[990,1014],'rootY':604,'rootX':[990-64/.18,1014-64/.18],'reference':'Common body length ~180world units; source muzzle remains64world units ahead of actual Native root. No Native movement/collision changes.'},'status':'Rendered anatomical/contact acceptance required; no all-phase certification'},indent=2)+'\n',encoding='utf8')
print('Exact idle RGBA import and common-source Gunner idle/hold calibration; no Native changes')
