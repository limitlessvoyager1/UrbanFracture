from pathlib import Path
import sys
from PIL import Image
import hashlib,json
r=json.loads(Path('source-art/repair538/assets.json').read_text());a=r['assets']['assets/niko538/identity-six.webp'];im=Image.open(a['source']).convert('RGBA');out=Image.open(a['file']).convert('RGBA');assert im.tobytes()==out.tobytes();assert hashlib.sha256(Path(a['file']).read_bytes()).hexdigest()==a['sha256'];assert im.size==(1536,1024)
heights=[]
for i in range(6):
 x=i%3*512;y=i//3*512;cell=im.crop((x,y,x+512,y+512));b=cell.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox();assert b and b[0]>24 and b[2]<488;heights.append(b[3]-b[1]);assert cell.getpixel((0,0))[3]==0
assert max(heights[:3])/min(heights[:3])<1.05
receipts=[]
for logical,a in r['assets'].items():
 source=Image.open(a['source']).convert('RGBA');target=Image.open(a['file']).convert('RGBA')
 assert source.size==target.size and source.tobytes()==target.tobytes(),logical
 assert hashlib.sha256(Path(a['file']).read_bytes()).hexdigest()==a['sha256'],logical
 assert target.getchannel('A').getextrema()[0]==0,logical
 receipts.append({'path':logical,'sha256':a['sha256'],'rgbaExact':True,'dimensions':target.size})
Path(sys.argv[1] if len(sys.argv)>1 else 'reports538/pass4/asset-receipt.json').write_text(json.dumps({'status':'technical-pass-only','assets':receipts},indent=2)+'\n')
print('PASS all registered transfers RGBA exact and transparent; identity standing scale within5%; NOT full-family/art certification')
