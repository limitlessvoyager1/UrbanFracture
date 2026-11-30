from pathlib import Path
import json,hashlib
from PIL import Image
root=Path('.');base=root/'source-art/gunner505';raw=base/'bruno-ground-rear-v2-raw.png';im=Image.open(raw).convert('RGBA');print(im.size)
sha=lambda b:hashlib.sha256(b).hexdigest();frames=[];receipts=[]
assert im.size==(2172,724)
for i in range(2):
 a=im.crop((i*1086,0,(i+1)*1086,724));before=a.tobytes();buf=bytearray(before)
 for n in range(0,len(buf),4):
  if buf[n+3]<16:buf[n:n+4]=b'\0\0\0\0'
 a=Image.frombytes('RGBA',a.size,bytes(buf));p=base/f'bruno-ground-rear-v2-{i}.png';a.save(p);web=base/'runtime/assets/gunner505'/f'bruno-ground-rear-v2-{i}.webp';a.save(web,'WEBP',lossless=True,quality=100,method=6,exact=True);d=Image.open(web).convert('RGBA');assert d.tobytes()==a.tobytes();assert all(buf[n:n+4]==before[n:n+4] for n in range(0,len(buf),4)if before[n+3]>=16)
 frames.append(dict(path='assets/gunner505/'+web.name,localSource=web.as_posix(),sourcePNG=p.as_posix(),width=a.width,height=a.height,encodedSHA256=sha(web.read_bytes()),decodedRGBAHash=sha(a.tobytes()),victimRoot=[650,605],dogRoot=[300,605],sourceVictimDir=1,sourceDogDir=1,sourceBound=False,rootKind='DECLARED common master floor roots; hip650/dog forepaw-support300, not perframe fit; actual Native contact review pending'))
 receipts.append(dict(source=p.as_posix(),target=web.as_posix(),sourceSHA256=sha(p.read_bytes()),targetSHA256=sha(web.read_bytes()),dimensions=a.size,sourceDecodedRGBAHash=sha(a.tobytes()),targetDecodedRGBAHash=sha(d.tobytes()),pixelExact=True,targetBytes=web.stat().st_size))
seq=dict(reviewed=False,sourceBound=False,frames=frames,scale=.16,fps=8,maxRootError=2,minFrames=2,minDistinct=2,support='Dog sitting/crouched floor-supported beside shoulder; victim true supine with bent legs; whole source unit, no reflection/warping',status='Correct source directions candidate; actual Native rear paired review required')
(base/'rear-ground-v2-registration.json').write_text(json.dumps(seq,indent=2));(base/'rear-ground-v2-lossless.json').write_text(json.dumps(dict(rawSHA256=sha(raw.read_bytes()),raw=raw.as_posix(),files=receipts,totalBytes=sum(q['targetBytes']for q in receipts),sourcePreservation='All raw RGBA with alpha>=16 retained exactly; low-alpha backing cleared only; no resize'),indent=2))
print(json.dumps(dict(frames=2,bytes=sum(q['targetBytes']for q in receipts),worldGapAtEnforcer1_853=350*.16*1.853)))
