"""Versioned import of TWO reviewed get-up bridge bodies; no dist writes."""
from pathlib import Path
from PIL import Image
from collections import deque
import numpy as np,json,hashlib
R=Path(__file__).resolve().parents[2];A=R/'source-art/forest504';raw=A/'getup-bridge-four-raw.png';v=np.array(Image.open(raw).convert('RGBA'));H,W=v.shape[:2];pack=Image.new('RGBA',(1600,600));rows=[]
for target,(index,seed) in enumerate([(0,(300,300)),(2,(400,800))]):
 left=(index%2)*(W//2);top=(index//2)*(H//2);right=left+W//2;bottom=top+H//2;x,y=seed;assert v[y,x,3]>=80
 mask=np.zeros((H,W),bool);mask[y,x]=True;q=deque([(y,x)])
 while q:
  yy,xx=q.popleft()
  for y2,x2 in [(yy,xx-1),(yy,xx+1),(yy-1,xx),(yy+1,xx)]:
   if 0<=y2<H and 0<=x2<W and not mask[y2,x2] and v[y2,x2,3]>=80:mask[y2,x2]=True;q.append((y2,x2))
 edge=mask.copy()
 for dy,dx in [(0,-1),(0,1),(-1,0),(1,0)]:edge|=np.roll(mask,(dy,dx),(0,1))&(v[:,:,3]>=16)
 # Wholeconnectedbody mayextendpastnominalcell; neverclipbodytogrid.
 ys,xs=np.nonzero(edge);box=[int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)];body=v.copy();body[~edge]=0;crop=Image.fromarray(body).crop(tuple(box));rootX=left+W/4;floor=box[3];dest=[round(400+box[0]-rootX),550+box[1]-floor];assert min(dest)>=0 and dest[0]+crop.width<=800 and dest[1]+crop.height<=600
 pack.paste(crop,(target*800+dest[0],dest[1]));rows.append({'id':['curl','side-prop'][target],'sourceIndex':index,'sourceSeed':seed,'sourceBounds':box,'sourceRoot':[rootX,floor],'rect':[target*800,0,800,600],'anchor':[400,550],'copiedRGBA_SHA256':hashlib.sha256(crop.tobytes()).hexdigest(),'selectedPixels':int(edge.sum()),'registration':'wholebodytranslationonly; one shared source unit borrowed fromretainedgetupstandingreference; finalactualpublishedproofrequired'})
asset=A/'getup-bridge-two.webp';pack.save(asset,lossless=True,method=6,exact=True)
with Image.open(asset) as check:assert check.convert('RGBA').tobytes()==pack.tobytes()
meta={'revision':'forest504-getup-bridge-v1','status':'candidate-OFF-actual-published-review-required','path':'source-art/forest504/getup-bridge-two.webp','source':'source-art/forest504/getup-bridge-four-raw.png','sourceSHA256':hashlib.sha256(raw.read_bytes()).hexdigest(),'sha256':hashlib.sha256(asset.read_bytes()).hexdigest(),'bytes':asset.stat().st_size,'scale':.22692889561270801,'frames':rows,'notSelected':{'1':'Carriedaccessorymissing;HOLD','3':'Near-duplicateof2;notclaimednewanimationphase'},'alphaImport':'Main4connected alpha>=80 plus1px alpha>=16 edge. CopiedselectedRGBAexact; no interpolation, limbwarp, perposescaling or Nativechange.'};(A/'getup-bridge-registration.json').write_text(json.dumps(meta,indent=2)+'\n');print(json.dumps({'bytes':meta['bytes'],'frames':rows}))

