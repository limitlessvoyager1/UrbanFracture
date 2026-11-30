from pathlib import Path
from PIL import Image
import json,hashlib
p=Path('source-art/repair551/forest-rear-hold-v2.png');im=Image.open(p).convert('RGBA');assert im.size==(1536,1024)
target=Path('artwork/assets/repair551/forest-rear-hold.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
src='assets/repair551/forest-rear-hold.webp';reg=Path('source-art/repair538/assets.json');d=json.loads(reg.read_text(encoding='utf8'));d['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};reg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf8')
# Measured boot-center roots. Whole paired cells translate together; never stretch bodies.
roots=[[195,480],[193,480],[220,480],[190,488],[216,488],[209,488]]
registration={'src':src,'scale':.385,'roots':roots,'victimRoots':[[295,480],[299,480],[314,480],[305,488],[316,488],[319,488]],'scope':'ordinary unarmed Marcus rear hold/release only; actual Native companion rendered separately; contact review required'}
Path('source-art/repair551/rear-import.json').write_text(json.dumps(registration,indent=2)+'\n',encoding='utf8')
v=Path('dist/forest-grab501-view.js');s=v.read_text(encoding='utf8');assert 'rear551' not in s
s=s.replace('const front550=new Image(),dog550=new Image();',"const front550=new Image(),dog550=new Image(),rear551=new Image();\nconst rearRoots551="+json.dumps(roots)+";\nS.ready=Promise.all([S.ready,new Promise((ok,fail)=>{rear551.onload=ok;rear551.onerror=()=>fail(new Error('Forest551 rear art unavailable'));rear551.src='"+src+"';})]);")
s=s.replace('function paired(c,g,f){',"function rearEligible551(g){const q=g.forestGrab501;return eligible519(g)&&q.rear&&['hold','escape'].includes(q.phase)&&Math.abs((q.victim.x-q.fromX)*q.dir-41)<=5;}\nfunction paired(c,g,f){")
s=s.replace('if(frontEligible550(g)&&front550.naturalWidth){','const rearArt551=rearEligible551(g)&&rear551.naturalWidth;\n if(rearArt551||frontEligible550(g)&&front550.naturalWidth){')
s=s.replace('c.drawImage(front550,512*(index%3),512*Math.floor(index/3),512,512,-130*.385,-480*.385,512*.385,512*.385);',"const root551=rearArt551?rearRoots551[index]:[130,480];\n  c.drawImage(rearArt551?rear551:front550,512*(index%3),512*Math.floor(index/3),512,512,-root551[0]*.385,-root551[1]*.385,512*.385,512*.385);")
s=s.replace('root.ForestGrabView501={','root.ForestGrabView501={rear551,rearRoots551,rearEligible551,')
v.write_text(s,encoding='utf8',newline='\n');print('Imported exact RGBA rear hold/release candidate with measured boot roots; Native unchanged')
