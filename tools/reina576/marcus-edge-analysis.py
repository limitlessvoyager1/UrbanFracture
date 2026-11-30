import json, hashlib
from PIL import Image
from collections import deque
from pathlib import Path
p=Path('artwork/assets/repair543/marcusFamily.webp'); im=Image.open(p).convert('RGBA'); reg=json.loads(Path('reports576/marcus-family-registration.json').read_text()); rows=[]
for index,f in enumerate(reg['frames']):
 x,y,w,h=f['rect']; a=im.crop((x,y,x+w,y+h)); px=list(a.getdata()); seen=set(); queue=deque()
 def old(c):
  r,g,b,a=c; return a and ((r>220 and g<65 and b<65) or (r>220 and g>190 and b<65))
 def broad(c):
  r,g,b,a=c; return a and ((r>110 and r>g*1.8 and r>b*1.8) or (r>145 and g>115 and b<min(r,g)*.43))
 def flood(predicate):
  seen=set(); todo=deque()
  def add(i):
   if i<0 or i>=w*h or i in seen: return
   if px[i][3] and not predicate(px[i]): return
   seen.add(i);todo.append(i)
  for xx in range(w): add(xx);add((h-1)*w+xx)
  for yy in range(h):add(yy*w);add(yy*w+w-1)
  while todo:
   i=todo.popleft(); xx=i%w
   if xx:add(i-1)
   if xx<w-1:add(i+1)
   add(i-w);add(i+w)
  return {i for i in seen if px[i][3]}
 strict=flood(old); candidate=flood(broad); extra=candidate-strict
 rows.append({'frame':index,'strictBoundaryMarkers':len(strict),'candidateBoundaryMarkers':len(candidate),'additionalPixels':len(extra),'additionalOpaquePixels':sum(px[i][3]>64 for i in extra),'maxAdditionalAlpha':max((px[i][3] for i in extra),default=0),'additionalRGBAExamples':[list(px[i]) for i in sorted(extra)[:12]]})
Path('reports576/marcus-edge-analysis.json').write_text(json.dumps({'scope':'Offline analysis only. Broader thresholds are unapproved; skin/red clothing preservation requires visual review before any renderer change. No asset or runtime modified.','sourceSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'rows':rows},indent=2))
print(json.dumps(rows))

