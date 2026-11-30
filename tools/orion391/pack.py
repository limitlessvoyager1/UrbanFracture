from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[2];im=Image.open(R/'source-art/orion391/solo.png').convert('RGBA')
# Fixed source scale: upright figure ~218 source pixels -> current128 logical height.
scale=128/218
roots=[95,95,95,95,95,95,95,95,95,95,175,175,165,165,165,95,95,95,95,95,95,95,95,95]
hands=[[182,84],[174,58],[167,33],[185,84],[182,145],[183,201],[174,183],[174,148],[178,73],[179,46],[82,58],[78,107],[60,141],[67,188],[65,158],[181,70],[160,62],[178,54],[178,37],[152,169],[149,177],[102,187],[130,145],[130,145]]
atlas=Image.new('RGBA',(1536,1024));frames=[]
for i in range(24):
 c,r=i%6,i//6;tile=im.crop((c*256,r*256,(c+1)*256,(r+1)*256))
 # Drop the generator's near-zero alpha matte, preserving authored body pixels.
 tile.putalpha(tile.getchannel('A').point(lambda a: 0 if a<100 else 255))
 atlas.paste(tile,(c*256,r*256));frames.append({'rect':[c*256,r*256,256,256],'ax':roots[i],'ay':246,'hand':[(hands[i][0]-roots[i])*scale,(hands[i][1]-246)*scale]})
atlas.save(R/'dist/assets/orion391/multislam.webp',lossless=True,method=6)
q={'version':391,'src':'assets/orion391/multislam.webp','scale':scale,'frames':frames,'at':[0,4,8,16,24,34,37,39,40,42,51,54,56,57,58,67,68,69,70,73,76,80,91,103]}
(R/'dist/orion391-data.js').write_text('globalThis.Orion391Data='+json.dumps(q,separators=(',',':'))+';\n')
(R/'reports391/registration.json').write_text(json.dumps(q,indent=2))
print('Packed24 original Orion-only poses with fixed source scale and authored hand/sole anchors')
