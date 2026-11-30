from pathlib import Path
from PIL import Image
import hashlib,json
source=Path('source-art/repair552/marcus-ground-v4.png');im=Image.open(source).convert('RGBA');assert im.size==(1536,1024)
regPath=Path('source-art/repair538/assets.json');reg=json.loads(regPath.read_text(encoding='utf8'));frames=[]
for i in range(4):
 rect=[i%2*768,i//2*512,(i%2+1)*768,(i//2+1)*512];crop=im.crop(rect);p=Path('artwork/assets/repair552')/('marcus-ground552-'+str(i)+'.webp');crop.save(p,lossless=True,exact=True);assert Image.open(p).convert('RGBA').tobytes()==crop.tobytes()
 logical='assets/gunner505/'+p.name;digest=hashlib.sha256(p.read_bytes()).hexdigest();reg['assets'][logical]={'file':p.as_posix(),'transferFile':p.as_posix(),'source':source.as_posix(),'rawCrop':rect,'rgbaExact':True,'sha256':digest}
 frames.append({'path':logical,'width':768,'height':512,'encodedSHA256':digest,'decodedRGBAHash':hashlib.sha256(crop.tobytes()).hexdigest(),'sourceBound':False,'sourcePNG':source.as_posix(),'rawCrop':rect,'victimRoot':[500,464],'dogRoot':[190,464],'sourceVictimDir':-1,'sourceDogDir':1})
ground={'reviewed':True,'frames':frames,'scale':.20,'fps':8,'maxRootError':2,'minFrames':4,'minDistinct':4,'scope':'Provisional ordinary unarmed Marcus front grounded maul only; Native/Canvas evidence and full artistic acceptance separate','floorRegistration':'Common source464; high-alpha support pixels460..466, <=1.2world units at ordinary Marcus scale. Whole cells translate together; no per-frame resizing.'}
regPath.write_text(json.dumps(reg,indent=2)+'\n',encoding='utf8')
p=Path('dist/gunner505-view.js');s=p.read_text(encoding='utf8');assert 'const ground552='not in s
old='const S=r.PolishedSprites,N=r.NeonCombat,D=r.Gunner505Data;';assert old in s
s=s.replace(old,'const S=r.PolishedSprites,N=r.NeonCombat,D=JSON.parse(JSON.stringify(r.Gunner505Data));')
needle='const images={},sequences=';assert needle in s
block='const ground552='+json.dumps(ground,separators=(',',':'))+";\nif(D.revision!=='gunner505-paired-candidate-v1'||D.families.thug.ground||D.families.thug.groundRear)throw Error('Gunner552 expected unchanged Marcus ground prerequisite');\nD.families.thug.ground=ground552;D.sourceRevision552='Marcus front ground four-beat cloth-contact candidate; rear remains unavailable';\n"
s=s.replace(needle,block+needle).replace('r.Gunner505View=api;','r.Gunner505View=api;api.ground552=ground552;')
p.write_text(s,encoding='utf8',newline='\n')
baseSource=Path('dist/gunner505-data.js').read_text(encoding='utf8');d=json.loads(baseSource[baseSource.index('=')+1:baseSource.rindex(';')]);d['families']['thug']['ground']=ground;d['sourceRevision552']='Marcus front ground four-beat cloth-contact candidate; rear remains unavailable';d['baseDataSHA256552']=hashlib.sha256(Path('dist/gunner505-data.js').read_bytes()).hexdigest()
Path('source-art/repair552/registry552.json').write_text(json.dumps(d,indent=2)+'\n',encoding='utf8')
print('Four exact-RGBA front ground poses through existing505 source-bound bridge; original505/518 data bytes retained; rear source unavailable')
