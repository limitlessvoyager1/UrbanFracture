from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[2];base=root/'source-art/gunner505';out=base/'runtime';assets=out/'assets/gunner505';assets.mkdir(parents=True,exist_ok=True);r=json.loads((base/'registry.json').read_text());receipts=[];done={};sha=lambda x:hashlib.sha256(x).hexdigest()
for seq in [r.get('growl'),r.get('gait'),r.get('leap')]+[s for f in r['families'].values()for s in[f.get('standing'),f.get('ground'),f.get('groundRear'),f.get('release')]]:
 if not seq:continue
 for q in seq['frames']:
  old=q['path'];src=root/old
  if old not in done:
   im=Image.open(src).convert('RGBA');assert sha(src.read_bytes())==q['encodedSHA256'];target=assets/(src.stem+'.webp');im.save(target,'WEBP',lossless=True,quality=100,method=6,exact=True)
   decoded=Image.open(target).convert('RGBA');assert decoded.size==im.size;assert decoded.tobytes()==im.tobytes(),target
   done[old]=(target,sha(target.read_bytes()),sha(decoded.tobytes()));receipts.append(dict(source=old,sourceSHA256=sha(src.read_bytes()),target=target.relative_to(root).as_posix(),targetSHA256=sha(target.read_bytes()),dimensions=im.size,sourceDecodedRGBAHash=sha(im.tobytes()),targetDecodedRGBAHash=sha(decoded.tobytes()),pixelExact=True,sourceBytes=src.stat().st_size,targetBytes=target.stat().st_size))
  target,encoded,rgba=done[old];q['sourcePNG']=old;q['path']='assets/gunner505/'+target.name;q['localSource']=target.relative_to(root).as_posix();q['encodedSHA256']=encoded;q['decodedRGBAHash']=rgba;q['sourceBound']=False
r['runtimeExport']={'codec':'losslessWebP exactRGBA/no downsample','sourceRegistrySHA256':sha((base/'registry.json').read_bytes()),'status':'NOT APPROVED; all reviewflags remainfalse; root copies/versionedapproves only after actual QA'}
(out/'registry.json').write_text(json.dumps(r,indent=2));(out/'lossless-receipts.json').write_text(json.dumps(dict(pixelExact=True,totalBytes=sum(q['targetBytes']for q in receipts),sourceBytes=sum(q['sourceBytes']for q in receipts),files=receipts),indent=2));print(json.dumps(dict(files=len(receipts),bytes=sum(q['targetBytes']for q in receipts),pixelExact=True)))
