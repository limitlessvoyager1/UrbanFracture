from pathlib import Path
import sys,json,hashlib,copy,subprocess
sys.path.insert(0,str(Path('tests').resolve()))
from PIL import Image,ImageDraw
from metadata342 import metadata as original_metadata
subprocess.run(['node','tools/qa481/verify-origin.cjs','worker-reaction246'],check=True)
source=Path('tests/worker-reaction246.py').read_text();cut=source.index('# Current330 artwork')
legacy=source[:cut].replace('from metadata342 import metadata','from metadata342 import metadata as _metadata481\nmetadata=lambda file,expression,ref=None:_metadata481(file.replace(chr(92),chr(47)),expression,ref)')
exec(compile(legacy,'tests/worker-reaction246.py','exec'),{'__name__':'__main__'})
def parts8(im):
 w,h=im.size;data=im.getchannel('A').tobytes();seen=bytearray(w*h);sizes=[]
 for seed in range(w*h):
  if seen[seed] or data[seed]<=100:continue
  todo=[seed];seen[seed]=1;size=0
  while todo:
   p=todo.pop();size+=1;x=p%w;y=p//w
   for dy in [-1,0,1]:
    for dx in [-1,0,1]:
     xx=x+dx;yy=y+dy
     if xx<0 or yy<0 or xx>=w or yy>=h:continue
     q=yy*w+xx
     if not seen[q] and data[q]>100:seen[q]=1;todo.append(q)
  if size>100:sizes.append(size)
 return sizes
def verify(im,root):
 assert len(parts8(im))==1,'detached body'
 assert root[1]==im.height and 0<root[0]<im.width,'invalid sole root'
 assert max(im.getchannel('A').crop((0,im.height-1,im.width,im.height)).tobytes())>100,'floating sole'
def reject(im,root,reason):
 try:verify(im,root)
 except AssertionError as error:assert str(error)==reason
 else:raise AssertionError('negative control accepted '+reason)
receipts=json.loads(Path('reports478/worker-import.json').read_text());rows=[]
for variant in ['regular','heavy']:
 d=original_metadata(f'dist/worker-{variant}233-data.js',f'WorkerArt233.{variant}');r=receipts[variant]
 assert hashlib.sha256(Path(r['source']).read_bytes()).hexdigest()==r['sourceSha256']
 im=Image.open('dist/'+d['src'].split('?')[0]).convert('RGBA');assert len(d['frames330'])==32
 for i,f in enumerate(d['frames330']):
  b=r['components'][i];x,y,w,h=f['rect'];assert [w,h]==[int(b['w']*r['scale']+.5),int(b['h']*r['scale']+.5)]
  cell=im.crop((x,y,x+w,y+h));verify(cell,f['root'])
  mutated=Image.new('RGBA',(w+30,h));mutated.paste(cell,(0,0));ImageDraw.Draw(mutated).rectangle((w+10,5,w+21,16),fill=(255,255,255,255));reject(mutated,f['root'],'detached body')
  reject(cell,[f['root'][0],h-1],'invalid sole root')
  rows.append(dict(variant=variant,frame=i,components=1,bodyPixels=parts8(cell)[0],root=f['root']))
Path('reports481').mkdir(exist_ok=True)
Path('reports481/worker-current.json').write_text(json.dumps(dict(historical246NegativeControls=True,historicalUnchanged=True,currentCompleteSourceBodies=rows,detachedAndWrongRootNegativeControls=True,artisticApproval=False),indent=2)+'\n')
print('PASS481 historical246 exact body/head/root controls plus64 current complete-worker bodies and128 injected negative cases; no artistic approval')
