from pathlib import Path
from PIL import Image
import json,hashlib,re
source=Path('source-art/repair552/marcus-ground-cutout.png');im=Image.open(source).convert('RGBA');assert im.size==(1536,1024)
for x,y in [(5,5),(500,50),(750,500),(400,20),(550,100),(750,120),(500,480)]:assert im.getpixel((x,y))[3]==0,('backdrop remains',x,y)
old=json.loads(Path('source-art/repair552/registry552.json').read_text(encoding='utf8'));ground=json.loads(json.dumps(old['families']['thug']['ground']));regPath=Path('source-art/repair538/assets.json');reg=json.loads(regPath.read_text(encoding='utf8'));retired=[]
for i,q in enumerate(ground['frames']):
 retired.append(reg['assets'].pop(q['path']));rect=q['rawCrop'];crop=im.crop(rect);p=Path('artwork/assets/repair552')/('marcus-ground552-clean-'+str(i)+'.webp');crop.save(p,lossless=True,exact=True);assert Image.open(p).convert('RGBA').tobytes()==crop.tobytes()
 logical='assets/gunner505/'+p.name;digest=hashlib.sha256(p.read_bytes()).hexdigest();reg['assets'][logical]={'file':p.as_posix(),'transferFile':p.as_posix(),'source':source.as_posix(),'rawCrop':rect,'rgbaExact':True,'sha256':digest}
 q.update(path=logical,sourcePNG=source.as_posix(),encodedSHA256=digest,decodedRGBAHash=hashlib.sha256(crop.tobytes()).hexdigest(),victimRoot=[500,454],dogRoot=[190,454])
ground['floorRegistration']='Clean source: common454; high-alpha support pixels450..457. Fixed whole-cell scale. Ordinary Marcus projected support error <=1.2world units; Native roots/geometry are unchanged.'
new=json.loads(json.dumps(old));new['families']['thug']['ground']=ground;new['sourceRevision552']='Clean-alpha four-beat front ground source; rear unavailable; earlier matte source retained but inactive'
Path('source-art/repair552/registry552-clean.json').write_text(json.dumps(new,indent=2)+'\n',encoding='utf8');Path('source-art/repair552/retired-matte-selection.json').write_text(json.dumps({'reason':'Visible background haze; replaced in active selection, original source/canonical files and receipts retained','assets':retired},indent=2)+'\n',encoding='utf8');regPath.write_text(json.dumps(reg,indent=2)+'\n',encoding='utf8')
p=Path('dist/gunner505-view.js');s=p.read_text(encoding='utf8');s,n=re.subn(r'const ground552=.*?;\nif\(D\.revision',lambda m:'const ground552='+json.dumps(ground,separators=(',',':'))+';\nif(D.revision',s,count=1);assert n==1;p.write_text(s,encoding='utf8',newline='\n');print('Four clean-alpha exact crops selected; original matte versions retained outside active registry')
