from pathlib import Path
from PIL import Image
import json, shutil, hashlib
R=Path(__file__).resolve().parents[2]
source=Path('C:/Users/spiri/.codex/generated_images/01a1e2b8-57e5-70f1-98d6-60c1d6c8ca07/exec-30d01f09-c740-435b-a838-10e96a9f9993.png')
dest=R/'source-art/lab456';dest.mkdir(parents=True,exist_ok=True)
shutil.copyfile(source,dest/'gait-master.png')
im=Image.open(source).convert('RGBA'); w,h=im.size
# Import the 32 connected full figures; reject clipped/missing components and discard
# isolated generation specks. No pose synthesis, stretching, mirroring or limb edits.
a=bytearray(v>80 for v in im.getchannel('A').getdata());components=[]
for p in range(w*h):
 if not a[p]:continue
 a[p]=0;stack=[p];points=[]
 while stack:
  q=stack.pop();points.append(q);x,y=q%w,q//w
  for r in (q-1 if x else -1,q+1 if x<w-1 else -1,q-w,q+w):
   if 0<=r<w*h and a[r]:a[r]=0;stack.append(r)
 if len(points)>2000:components.append(points)
assert len(components)==32,len(components)
groups=[sorted([p for p in components if row*h/4<=min(p)//w<(row+1)*h/4],key=lambda p:min(q%w for q in p)) for row in range(4)]
assert all(len(g)==8 for g in groups)
atlas=Image.new('RGBA',(2048,960));frames=[[],[]];metrics=[]
for row,group in enumerate(groups):
 for col,points in enumerate(group):
  xs=[p%w for p in points];ys=[p//w for p in points];box=(min(xs),min(ys),max(xs)+1,max(ys)+1)
  crop=im.crop(box);mask=Image.new('L',crop.size);mp=mask.load()
  for p in points:mp[p%w-box[0],p//w-box[1]]=255
  crop.putalpha(mask)
  rootx=150+219*col;rooty=[223,444,663,872][row]
  dx,dy=col*256+128+box[0]-rootx,row*240+230+box[1]-rooty
  assert col*256<=dx and dx+crop.width<=(col+1)*256 and row*240<=dy and dy+crop.height<=(row+1)*240
  atlas.alpha_composite(crop,(dx,dy))
  frames[row//2].append({'rect':[col*256,row*240,256,240],'anchor':[col*256+128,row*240+230]})
  metrics.append({'row':row,'column':col,'alphaBounds':box,'sourceRoot':[rootx,rooty]})
runtime=R/'dist/assets/sprites/lab-gait456.webp';atlas.save(runtime,format='WEBP',quality=96,method=6)
data={'src':'assets/sprites/lab-gait456.webp','frames':frames,'walkFrames':8,'runFrames':8,'height':200}
p=R/'dist/lab-fighters166-data.js';s=p.read_text();a=s.index('window.NeonLabGait166Data=');s=s[:a]+'window.NeonLabGait166Data='+json.dumps(data,separators=(',',':'))+';\n';p.write_text(s)
(dest/'provenance.json').write_text(json.dumps({'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'method':'Built-in image generation; non-destructive fixed-cell import, common scale and baseline. Original166 artwork retained.','size':[w,h],'metrics':metrics},indent=2))
print(runtime.stat().st_size,data['height'])
