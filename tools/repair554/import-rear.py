from pathlib import Path
from PIL import Image
import json,hashlib,re
R=Path(__file__).resolve().parents[2]
source=R/'source-art/repair554/marcus-rear-ground.png';im=Image.open(source).convert('RGBA');assert im.size==(1536,1024)
H=lambda b:hashlib.sha256(b).hexdigest()
assetsPath=R/'source-art/repair538/assets.json';assets=json.loads(assetsPath.read_text())
base=json.loads((R/'source-art/repair552/registry552-clean.json').read_text());frames=[];supports=[]
for i in range(4):
 rect=[i%2*768,i//2*512,(i%2+1)*768,(i//2+1)*512];crop=im.crop(rect)
 assert crop.getpixel((500,40))[3]==0
 # Alpha and every selected RGBA byte are preserved; no matte removal or resizing.
 target=R/f'artwork/assets/repair554/marcus-rear-ground-{i}.webp';target.parent.mkdir(parents=True,exist_ok=True);crop.save(target,lossless=True,exact=True)
 assert Image.open(target).convert('RGBA').tobytes()==crop.tobytes()
 bbox=crop.getchannel('A').point(lambda a:255 if a>=160 else 0).getbbox();supports.append(bbox)
 logical='assets/gunner505/'+target.name;digest=H(target.read_bytes());assets['assets'][logical]={'file':target.relative_to(R).as_posix(),'transferFile':target.relative_to(R).as_posix(),'source':source.relative_to(R).as_posix(),'rawCrop':rect,'rgbaExact':True,'sha256':digest}
 frames.append({'path':logical,'width':768,'height':512,'encodedSHA256':digest,'decodedRGBAHash':H(crop.tobytes()),'sourceBound':False,'sourcePNG':source.relative_to(R).as_posix(),'rawCrop':rect,'victimRoot':[500,454],'dogRoot':[190,454],'sourceVictimDir':1,'sourceDogDir':1})
ground={'reviewed':True,'frames':frames,'scale':.2,'fps':8,'maxRootError':2,'minFrames':4,'minDistinct':4,'scope':'Provisional ordinary unarmed Marcus rear grounded maul; Native/Canvas registration and full artistic acceptance remain separate'}
base['families']['thug']['groundRear']=ground;base['sourceRevision554']='rear-ground candidate; exact original505 data and front552 preserved'
(R/'source-art/repair554/registry554.json').write_text(json.dumps(base,indent=2)+'\n')
(R/'source-art/repair554/import.json').write_text(json.dumps({'sourceSHA256':H(source.read_bytes()),'supportBounds160':supports,'rgbaExact':True,'status':'registration-not-yet-passed'},indent=2)+'\n')
assetsPath.write_text(json.dumps(assets,indent=2)+'\n')
p=R/'dist/gunner505-view.js';s=p.read_text();anchor='const images={},sequences=';assert s.count(anchor)==1
s=s.replace(anchor,'const rearGround554='+json.dumps(ground,separators=(',',':'))+';\nD.families.thug.groundRear=rearGround554;\n'+anchor)
s=s.replace('api.ground552=ground552;','api.ground552=ground552;api.rearGround554=rearGround554;');p.write_text(s,newline='\n')
print(json.dumps({'fourRearFramesImportedRGBAExact':True,'supportBounds160':supports,'registrationPending':True}))
