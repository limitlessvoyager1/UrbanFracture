from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[2];base=root/'source-art/gunner505';sha=lambda b:hashlib.sha256(b).hexdigest()
def frame(raw,box,name,**meta):
 im=Image.open(base/raw).convert('RGBA').crop(box);px=im.load()
 for y in range(im.height):
  for x in range(im.width):
   if px[x,y][3]<16:px[x,y]=(0,0,0,0)
 p=base/name;im.save(p);return dict(path=p.relative_to(root).as_posix(),raw=raw,rawCrop=box,width=im.width,height=im.height,encodedSHA256=sha(p.read_bytes()),decodedRGBAHash=sha(im.tobytes()),sourceBound=False,**meta)
stand=[]
for i,(raw,col,hx) in enumerate([('bruno-standing-base-raw.png',0,645),('bruno-standing-inbetweens-raw.png',0,645),('bruno-standing-base-raw.png',1,638),('bruno-standing-inbetweens-raw.png',1,638)]):stand.append(frame(raw,(col*887,0,(col+1)*887,887),f'bruno-standing-{i}.png',victimRoot=[hx,750],dogRoot=[hx-381,750],sourceDogDir=1,sourceVictimDir=-1))
ground=[frame('bruno-ground-floor-raw.png',(i*1086,0,(i+1)*1086,724),f'bruno-ground-{i}.png',victimRoot=[550,640],dogRoot=[422,640],sourceDogDir=1,sourceVictimDir=-1)for i in range(2)]
p=base/'growl.png';original=base/'growl-import-original.png'
if not original.exists():original.write_bytes(p.read_bytes())
im=Image.open(original).convert('RGBA');before=im.tobytes();data=bytearray(before);changed=0
for n in range(0,len(data),4):
 if data[n+3]==0 and any(data[n:n+3]):data[n:n+3]=b'\x00\x00\x00';changed+=1
canonical=Image.frombytes('RGBA',im.size,bytes(data));assert canonical.getchannel('A').tobytes()==im.getchannel('A').tobytes()
for n in range(0,len(data),4):
 if data[n+3]>0:assert data[n:n+4]==before[n:n+4]
canonical.save(p);(base/'growl-invisible-rgb-normalization.json').write_text(json.dumps(dict(scope='NEW505import only; original retained, frozen499/500 untouched',originalSHA256=sha(original.read_bytes()),canonicalSHA256=sha(p.read_bytes()),alphaUnchanged=True,allPositiveAlphaRGBAUnchanged=True,fullyInvisibleRGBPixelsCleared=changed),indent=2));im=canonical;growl=dict(path=p.relative_to(root).as_posix(),width=im.width,height=im.height,encodedSHA256=sha(p.read_bytes()),decodedRGBAHash=sha(im.tobytes()),anchor=[795.7539498721758,948],sourceBound=False)
seq=lambda frames,scale,fps:dict(reviewed=False,frames=frames,scale=scale,fps=fps,maxRootError=2)
gait=[]
if (base/'gunner-gait-four-raw.png').exists():
 for i in range(4):
  x=(i%2)*768;y=(i//2)*512;raw=Image.open(base/'gunner-gait-four-raw.png').convert('RGBA').crop((x,y,x+768,y+512));a=raw.getchannel('A').point(lambda v:255 if v>=128 else 0);bounds=a.getbbox();gait.append(frame('gunner-gait-four-raw.png',(x,y,x+768,y+512),f'gunner-gait-{i}.png',anchor=[315,bounds[3]-1],observedOpaqueBounds=bounds,rootKind='declared commonmaster X; measured opaque soleY; no perframe sizing'))
release=[]
if (base/'bruno-release-raw.png').exists():
 for i in range(2):
  x=i*887;raw=Image.open(base/'bruno-release-raw.png').convert('RGBA').crop((x,0,x+887,887));alpha=raw.getchannel('A').point(lambda v:255 if v>=128 else 0)
  # Homologous nearboot support centers, not a per-frame body size fit.
  near=[(352,469),(204,320)][i];sole=alpha.crop((near[0],0,near[1]+1,887)).getbbox()[3]-1;anchor=[sum(near)/2+135*(149.35/610)/.22,sole]
  release.append(frame('bruno-release-raw.png',(x,0,x+887,887),f'bruno-release-{i}.png',anchor=anchor,sourceDir=-1,observedNearBootSpan=near,rootKind='nearboot homologousfloor registration, common .22 exportunit'))
leap=[]
if (base/'gunner-leap-two-raw.png').exists():
 for i in range(2):leap.append(frame('gunner-leap-two-raw.png',(i*1086,0,(i+1)*1086,724),f'gunner-leap-{i}.png',anchor=[500,620],rootKind='declared airborne logicalfloor root; Nativez applied once'))
r=dict(revision='gunner505-paired-candidate-v1',status='DISABLED UNREGISTERED SOURCE CANDIDATE; not reviewed readiness',sourceImport='One unit per exportmaster; no per-frame resizing, stretching or painted overlays. Cropwholepairedimages; alpha<16 transparentbacking cleared only, all otherRGBA identical.',growl=seq([growl],.17632850241545894*1.32*.32609589041095893,1),gait=seq(gait,.16698,4),leap=seq(leap,.13,2),families={'enforcer':dict(reviewed=False,sourceBound=False,standing=seq(stand,149.35/610,8),ground=seq(ground,.16,8),release=dict(**seq(release,.22,8),duration=.22))},registration=dict(standing='Source610px fullhumanunit→149.35local. Dog1.32 already represented by wholepairsize/relativebodyproportions; never multiplyagain.',ground='Separate2172×724 exportmaster has ~150px head/~110px glove vsstanding~100/~75; one .16unit keepshead~24local/glove~18, physically comparableto standing. Bodylength~168local vsstanding149crouched; actual500 montage required, not bbox-only approval.',roots='Standing canonical nearboot floorregistration; sourcepairrootdelta381px. Ground hip/floorroot550,640 andpaw-supportmidpoint422,640 measured fromsourcegrid; delta128px. No Native victim translation.'),holds=['No sequence reviewed/ready yet','Whole2second actualpaint temporalproof required','175/177 require exactgroundrootalignment; standing177legs nevergrounded','Commanded leap/return and victimrelease sources pending'])
r['families']['enforcer']['standing'].update(minFrames=4,minDistinct=4)
r['families']['enforcer']['ground'].update(minFrames=2,minDistinct=2)
r['families']['enforcer']['release'].update(minFrames=2,minDistinct=2)
r['gait'].update(minFrames=4,minDistinct=4)
r['leap'].update(minFrames=2,minDistinct=2)
r['growl'].update(minFrames=1,minDistinct=1)
r['holds']=['All sequences remain unreviewed/inactive untilactual500 phasedpaint approval','Full sourceNativegeometryhook proof required; controlledplacement is notcontrollerpath','Standing177legs retainsactualForest-held owner; no forcedground','Rear-ground correctedindependentdirection candidate pendingregistration']
r['paintProxySource']={'file':'dist/game360.js','sha256':sha((root/'dist/game360.js').read_bytes()),'allowedExtraOwnKeys':['grounded114'],'rule':'exact authored drawActor shallowcopy condition/value; Native original always resolved'}
(base/'registry.json').write_text(json.dumps(r,indent=2));(base/'raw-pins.json').write_text(json.dumps([dict(path=p.relative_to(root).as_posix(),sha256=sha(p.read_bytes()))for p in sorted(base.glob('*raw.png'))],indent=2))
