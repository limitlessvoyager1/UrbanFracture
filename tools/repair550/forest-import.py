from pathlib import Path
from PIL import Image
import hashlib,json
p=Path('source-art/repair550/forest-front-hold.png');im=Image.open(p).convert('RGBA');assert im.size==(1536,1024)
target=Path('artwork/assets/repair550/forest-front-hold.webp');im.save(target,lossless=True,exact=True)
assert Image.open(target).convert('RGBA').tobytes()==im.tobytes()
src='assets/repair550/forest-front-hold.webp';reg=Path('source-art/repair538/assets.json');d=json.loads(reg.read_text(encoding='utf-8'));d['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};reg.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
registration={'source':src,'scale':.385,'grid':[3,2],'cell':[512,512],'root':[130,480],'victimRoot':[245,480],'maxRootError':5,'scope':'Front ordinary unarmed Marcus hold/release only; dog rendered separately. Remaining throws/rear hold retain previous source.'}
Path('source-art/repair550/forest-registration.json').write_text(json.dumps(registration,indent=2)+'\n',encoding='utf-8')
v=Path('dist/forest-grab501-view.js');s=v.read_text(encoding='utf-8');assert 'front550' not in s
s=s.replace('const assets={};',"const assets={};\nconst front550=new Image();\nS.ready=Promise.all([S.ready,new Promise((ok,fail)=>{front550.onload=ok;front550.onerror=()=>fail(new Error('Forest550 front art unavailable'));front550.src='"+src+"';})]);")
s=s.replace('function paired(c,g,f){',"function frontEligible550(g){const q=g.forestGrab501;return eligible519(g)&&!q.rear&&['hold','escape'].includes(q.phase)&&Math.abs((q.victim.x-q.fromX)*q.dir-115*.385)<=5;}\nfunction paired(c,g,f){")
needle=' const [key,index]=pose;'
block="""
 const [key,index]=pose;
 if(frontEligible550(g)&&front550.naturalWidth){
  // The replacement contains two people, not the companion. Keep Native dog movement visible.
  if(f===g.gunner125)return false;
  if(f!==p)return true;
  const scale=root.WrestlingArena?.ringScale(g,q.groundY)??1;
  c.save();c.translate(q.fromX-g.camera,q.groundY);c.scale(q.dir*scale,scale);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const x of [0,(v.x-q.fromX)*q.dir]){c.fillStyle='#060b1699';c.beginPath();c.ellipse(x,2,24,5,0,0,2*Math.PI);c.fill();}
  c.drawImage(front550,512*(index%3),512*Math.floor(index/3),512,512,-130*.385,-480*.385,512*.385,512*.385);
  c.restore();return true;
 }
"""
assert needle in s;s=s.replace(needle,block).replace('root.ForestGrabView501={','root.ForestGrabView501={front550,frontEligible550,')
v.write_text(s,encoding='utf-8',newline='\n')
print('Imported exact RGBA high-resolution front hold/release with root guard; no Native changes')
