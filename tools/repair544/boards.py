from pathlib import Path
from PIL import Image,ImageDraw
import json
q=json.loads(Path('reports544/inventory.json').read_text());ids=[x['id'] for x in q['practice'] if x['available']]
for name,index in [('idle',0),('walk',3),('hurt',11),('ground',14),('recovery',16)]:
 out=Image.new('RGB',(1200,1500),'#182738')
 for j,key in enumerate(ids):
  im=Image.open('reports544/'+key+'.png');x=index%6*240;y=index//6*300;out.paste(im.crop((x,y,x+240,y+300)),(j%5*240,j//5*300))
 out.save('reports544/all-'+name+'.png')
