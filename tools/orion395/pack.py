"""Fixed-size full-body atlas import; raw source and exact alpha retained."""
from pathlib import Path
from PIL import Image
import json
R=Path(__file__).resolve().parents[2]
im=Image.open(R/'source-art/orion395/blitz.png').convert('RGBA');assert im.size==(1536,1024)
im.save(R/'dist/assets/orion395/blitz.webp',quality=100,method=6)
scale=128/227
hands=[[140,104],[136,160],[120,100],[153,84],[113,23],[124,18],[177,143],[194,224],[158,247],[138,237],[116,180],[120,121],[142,126],[119,178],[129,105],[125,95],[138,17],[132,18],[73,131],[65,228],[110,246],[78,242],[151,196],[124,135]]
# Contact sockets are the actual bottom knuckles, not cell centers.
frames=[{'rect':[i%6*256,i//6*256,256,256],'ax':128,'ay':248,'hand':[(x-128)*scale,(y-248)*scale]}for i,(x,y)in enumerate(hands)]
q={'version':395,'src':'assets/orion395/blitz.webp','scale':scale,'at':[0,6,12,16,22,28,35,43,48,53,68,80],'frames':frames}
(R/'dist/orion395-data.js').write_text('globalThis.Orion395Data='+json.dumps(q,separators=(',',':'))+';\n')
(R/'reports395/registration.json').write_text(json.dumps(q,indent=2)+'\n')
print('Packed24 whole-body poses, full1536x1024, fixed roots/scale, exact source alpha')
