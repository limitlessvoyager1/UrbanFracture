from pathlib import Path
from PIL import Image
import shutil,hashlib,json
R=Path(__file__).resolve().parents[2];p=Path('C:/Users/spiri/.codex/generated_images/01a1e2b8-57e5-70f1-98d6-60c1d6c8ca07/exec-c47df9a2-1222-4c85-854e-41b7b75703d9.png')
S=R/'source-art/lab456';shutil.copyfile(p,S/'door-master.png');im=Image.open(p).convert('RGBA');w,h=im.size
cells=[]
for i in range(2):
 cell=im.crop((i*w//2,0,(i+1)*w//2,h));box=cell.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox();cells.append(cell.crop(box).resize((350,728),Image.Resampling.LANCZOS))
atlas=Image.new('RGBA',(700,728));atlas.alpha_composite(cells[0]);atlas.alpha_composite(cells[1],(350,0));dest=R/'dist/assets/lab456';dest.mkdir(exist_ok=True);atlas.save(dest/'doors.webp',quality=85,method=6)
(S/'door-provenance.json').write_text(json.dumps({'sourceSha256':hashlib.sha256(p.read_bytes()).hexdigest(),'sourceSize':[w,h],'runtimeSize':[700,728],'method':'Built-in image generation; alpha-bound crop, uniform portal registration, high-quality runtime downsample. Raw master retained.'},indent=2));print((dest/'doors.webp').stat().st_size)

