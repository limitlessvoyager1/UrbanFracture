from pathlib import Path
from PIL import Image
import json,shutil,hashlib,statistics
R=Path.cwd();G=Path('C:/Users/spiri/.codex/generated_images/01a1e2b8-57e5-70f1-98d6-60c1d6c8ca07')
files={'ground':'exec-d6c13c95-c340-41a7-a88b-ed64f5def4fb.png','upper':'exec-d4eec2fe-72ff-4a26-b9f1-8e034274276f.png','stairs':'exec-63ac0605-6c0d-4b2e-b778-8855409fc094.png','exterior':'exec-3a2c7e08-placeholder.png','balcony':'exec-8a4bd654-fe5d-42be-bb39-1c8a56b4f2b7.png','pheasant-kimono-blue':'exec-2ae9c709-cec2-43c1-ae05-28ef1c5d3d08.png','pheasant-kimono':'exec-28d80dc3-34ec-4e00-96a1-7a0241bce83a.png','default':'exec-d9435692-bc5a-4274-951e-082a65ed5166.png'}
# Exterior path is supplied from the native image tool receipt, never encoded in source.
files['exterior']=json.loads((R/'source-art/home433/image-paths.json').read_text())['exterior']
data={'version':433,'adultHeight':216,'sprites':{},'assets':{},'provenance':[]}
for key,name in files.items():
 src=Path(name) if Path(name).is_absolute() else G/name
 dest=R/'source-art/home433'/f'{key}.png';shutil.copy2(src,dest)
 im=Image.open(dest).convert('RGBA');ext='avif';target=R/'dist/assets/home433'/f'{key}.{ext}'
 im.save(target,format='AVIF',quality=60 if key in ['ground','upper','exterior','balcony'] else 84,speed=6)
 data['assets'][key]=target.relative_to(R/'dist').as_posix()
 data['provenance'].append({'key':key,'source':dest.relative_to(R).as_posix(),'sourceSHA256':hashlib.sha256(dest.read_bytes()).hexdigest(),'runtimeSHA256':hashlib.sha256(target.read_bytes()).hexdigest(),'dimensions':im.size,'generator':'built-in image_gen; reviewed draft, no artistic certification'})
 if key in ['default','pheasant-kimono','pheasant-kimono-blue']:
  frames=[];heights=[]
  for n in range(10):
   x0=int((n%5)*im.width/5);x1=int((n%5+1)*im.width/5);y0=int((n//5)*im.height/2);y1=int((n//5+1)*im.height/2)
   cut=im.crop((x0,y0,x1,y1));alpha=cut.getchannel('A');bounds=alpha.point(lambda x:255 if x>96 else 0).getbbox();assert bounds,(key,n)
   frames.append({'rect':[x0,y0,x1-x0,y1-y0],'anchor':[(x1-x0)/2,bounds[3]],'bounds':bounds})
   if n<9:heights.append(bounds[3]-bounds[1])
  data['sprites'][key]={'src':data['assets'][key],'scale':216/statistics.median(heights),'frames':frames,'standingHeights':heights}
original=R/'dist/assets/home339/sitting.webp';target=R/'dist/assets/home433/sitting.avif'
im=Image.open(original);im.save(target,format='AVIF',quality=72,speed=6)
data['provenance'].append({'key':'guest-seating','source':'dist/assets/home339/sitting.webp','sourceSHA256':hashlib.sha256(original.read_bytes()).hexdigest(),'runtimeSHA256':hashlib.sha256(target.read_bytes()).hexdigest(),'dimensions':im.size,'generator':'Existing home339 artwork, identical pixel dimensions and pose geometry; AVIF encoding only, original preserved.'})
(R/'dist/home433-data.js').write_text('globalThis.Home433Data='+json.dumps(data,separators=(',',':'))+';\n',encoding='utf8')
(R/'source-art/home433/provenance.json').write_text(json.dumps(data,indent=2),encoding='utf8')
print(json.dumps({'assets':len(files),'runtimeBytes':sum(p.stat().st_size for p in (R/'dist/assets/home433').glob('*')),'spriteScales':{k:v['scale'] for k,v in data['sprites'].items()}}))
