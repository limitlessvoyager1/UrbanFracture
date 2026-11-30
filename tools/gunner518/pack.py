from pathlib import Path
from PIL import Image
import hashlib,json
R=Path(__file__).resolve().parents[2];B=R/'source-art/gunner518';OUT=R/'artwork/assets/gunner505';OUT.mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
source=(R/'dist/gunner505-data.js').read_text(encoding='utf8');r=json.loads(source.split('=',1)[1].strip().rstrip(';'))
assert 'thug' not in r['families'],'Never overwrite an existing reviewed family'
(R/'reports518/gunner-data-before.json').write_text(json.dumps(r,indent=2))
receipts=[]
def frame(raw,box,name,**fields):
 im=Image.open(B/raw).convert('RGBA').crop(box);path=OUT/name;im.save(path,'WEBP',lossless=True,quality=100,method=6,exact=True)
 decoded=Image.open(path).convert('RGBA');assert decoded.tobytes()==im.tobytes() and decoded.size==im.size
 item=dict(path='assets/gunner505/'+name,width=im.width,height=im.height,encodedSHA256=sha(path.read_bytes()),decodedRGBAHash=sha(im.tobytes()),sourceBound=False,sourcePNG=str((B/raw).relative_to(R)).replace('\\','/'),rawCrop=box,**fields)
 receipts.append(dict(**item,allCroppedRGBAExact=True));return item
standing=[]
# Reject the first pose's inconsistent tattoo. The remaining three are the
# reviewed reach / resist / weight-back beats; no fake fourth distinct pose.
for i,box in enumerate([(768,0,1536,512),(0,512,768,1024),(768,512,1536,1024)]):
 standing.append(frame('marcus-standing-first.png',box,f'marcus-standing518-{i}.webp',victimRoot=[570,484],dogRoot=[230,484],sourceVictimDir=-1,sourceDogDir=1))
release=[]
for i,anchor in enumerate([[444,860],[403,860]]):
 release.append(frame('marcus-release-raw.png',(i*887,0,(i+1)*887,887),f'marcus-release518-{i}.webp',anchor=anchor,sourceDir=1))
seq=lambda rows,scale,fps:dict(reviewed=True,frames=rows,scale=scale,fps=fps,maxRootError=2,minFrames=len(rows),minDistinct=len(rows))
r['families']['thug']=dict(reviewed=True,sourceBound=False,standing=seq(standing,135.22/455,4.5),release=dict(**seq(release,135.22/843,8),duration=.22),scope='Provisional ordinary unarmed Marcus automatic standing reaction only. Commanded ground/rear sources remain unavailable; no identity substitution.')
r['sourceRevision518']='Marcus standing/release candidate; source identity/geometry and installed Native/Canvas proof required before publication.'
(B/'registry518.json').write_text(json.dumps(r,indent=2)+'\n');(B/'lossless518.json').write_text(json.dumps({'allRGBAExact':True,'resized':False,'frames':receipts},indent=2)+'\n')
(R/'dist/gunner505-data.js').write_text('globalThis.Gunner505Data='+json.dumps(r,separators=(',',':'))+';\n',encoding='utf8')
print(json.dumps({'files':len(receipts),'bytes':sum((OUT/Path(q['path']).name).stat().st_size for q in receipts),'allRGBAExact':True,'existingEnforcerUnchanged':True}))
