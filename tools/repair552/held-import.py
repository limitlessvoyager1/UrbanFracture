from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
p=Path('source-art/repair552/niko-held.png');im=Image.open(p).convert('RGBA');assert im.size==(1536,1024);a=np.array(im);frames=[]
for i,hand in enumerate([[434,350],[419,380]]):
 x0=i*768;z=a[:,x0:x0+768,3];ys,xs=np.where(z>96);l=x0+int(xs.min());r=x0+int(xs.max())+1;t=int(ys.min());b=int(ys.max())+1;assert min(l-x0,t,x0+768-r,1024-b)>1
 fy,fx=np.where(z[b-40:b]>96);root=x0+(int(fx.min())+int(fx.max()))/2;frames.append({'rect':[l,t,r-l,b-t],'root':[root-l,b-t],'opaqueHeight':b-t,'handSource':[x0+hand[0],hand[1]]})
k=150/frames[0]['opaqueHeight']
for f in frames:f.update(scale=k,x=-f['root'][0]*k,y=-f['root'][1]*k,w=f['rect'][2]*k,h=f['rect'][3]*k,hand=[(f['handSource'][0]-f['rect'][0]-f['root'][0])*k,(f['handSource'][1]-f['rect'][1]-f['root'][1])*k])
target=Path('artwork/assets/repair552/niko-held.webp');im.save(target,lossless=True,exact=True);assert Image.open(target).convert('RGBA').tobytes()==im.tobytes();src='assets/repair552/niko-held.webp'
regPath=Path('source-art/repair538/assets.json');reg=json.loads(regPath.read_text(encoding='utf8'));reg['assets'][src]={'file':target.as_posix(),'transferFile':target.as_posix(),'source':p.as_posix(),'rgbaExact':True,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()};regPath.write_text(json.dumps(reg,indent=2)+'\n',encoding='utf8')
data={'src':src,'frames':frames,'maxHandAdjustment':14,'scaleRule':'one150unit standing calibration; fixed source anatomy, bounded14unit local hand adjustment only'}
Path('source-art/repair552/niko-held-import.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf8')
print(json.dumps(data))
