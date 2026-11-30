"""Pack selected generated join crops; original source art is never overwritten."""
from pathlib import Path
from PIL import Image
import json,hashlib,shutil,sys
R=Path(__file__).resolve().parents[2]
inputs=Path(sys.argv[1]);selected=json.loads((inputs/'selected-art.json').read_text())
A=R/'source-art/district443';D=R/'dist/assets/district-joins443';D.mkdir(parents=True,exist_ok=True)
rows=[]
for row in selected:
    ident=row['id'];source=Path(row['path']);master=A/'masters'/(ident+'.png');master.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,master)
    target=A/'targets'/(ident+'.jpg');target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(inputs/'targets'/(ident+'.jpg'),target)
    im=Image.open(source).convert('RGBA').resize((1920,1080),Image.Resampling.LANCZOS).crop((944,0,1264,1080))
    alpha=Image.new('L',im.size,255);pixels=alpha.load()
    for x in range(320):
        a=min(255,round(255*min(x/16,(319-x)/16)))
        if a<255:
            for y in range(1080):pixels[x,y]=a
    im.putalpha(alpha);dest=D/(ident+'.webp');im.save(dest,format='WEBP',quality=85,method=6)
    rows.append({**row,'path':str(master.relative_to(R)),'target':str(target.relative_to(R)),'masterSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'runtimeSHA256':hashlib.sha256(dest.read_bytes()).hexdigest(),'runtimeBytes':dest.stat().st_size,'worldWidth':160,'worldHeight':540,'crop':[472,0,160,540],'edgeFeatherWorld':8,'certified':False})
(A/'provenance.json').write_text(json.dumps({'schema':1,'sourceCommit':'1de5d470a6b67584722f99051ef0a0fada76b009','originalArtChanged':False,'rows':rows},indent=2))
print(json.dumps({'assets':len(rows),'runtimeBytes':sum(r['runtimeBytes'] for r in rows)}))
