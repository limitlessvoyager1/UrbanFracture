from PIL import Image,ImageDraw
from pathlib import Path
import json
R=Path.cwd();paths=json.loads((R/'source-art/home434/input-paths.json').read_text())
out=Image.new('RGB',(1600,1250),'#353e48');d=ImageDraw.Draw(out)
for i,(key,p) in enumerate(paths.items()):
 im=Image.open(p); print(key,im.size,im.mode);im.thumbnail((520,580));x=i%3*530;y=i//3*620
 out.paste(im,(x,y),im if im.mode=='RGBA' else None);d.text((x+5,y+580),key,fill='white')
out.save(R/'reports434/generated-contact.jpg')
