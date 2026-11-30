from PIL import Image,ImageDraw
import json
from pathlib import Path
q=json.loads(Path('reports577/costume-registration.json').read_text());rows=q['rows'];out=Image.new('RGB',(800,((len(rows)+5)//6)*200),(30,35,42));d=ImageDraw.Draw(out)
for i,r in enumerate(rows):
 sheet,x,y,w,h=r['row'];p=Path('artwork')/q['sheets'][sheet];im=Image.open(p).convert('RGBA').crop((x,y,x+w,y+h));im.thumbnail((120,170));xx=(i%6)*133;yy=(i//6)*200;out.paste(im,(xx+(125-im.width)//2,yy+22),im);d.text((xx+3,yy+3),r['id'],fill='white')
out.save('reports577/registered-throw-candidates.png')
