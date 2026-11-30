"""Real file fixtures: canonical inventory paths and a genuinely missing asset."""
from pathlib import Path
from PIL import Image
import argparse,json,os,tempfile,types,hashlib
parser=argparse.ArgumentParser();parser.add_argument('--module');parser.add_argument('--before');args=parser.parse_args()
R=Path(__file__).resolve().parents[1]
file=Path(args.module) if args.module else R/'tools/qa242/assets.py'
before=Path(args.before) if args.before else R/'qa/system242/repair-references/fairways441/assets.before.py'
def module(file):
    m=types.ModuleType('qa441_assets_fixture');m.__file__=str(file.resolve());exec(compile(file.read_text(encoding='utf8'),str(file),'exec'),m.__dict__);return m
current=module(file);old=module(before)
with tempfile.TemporaryDirectory(prefix='qa441-asset-paths-') as tmp:
    root=Path(tmp);assets=root/'dist/assets';qa=root/'qa/system242';assets.mkdir(parents=True);qa.mkdir(parents=True)
    atlas=Image.new('RGBA',(64,8));frames=[]
    for i in range(8):
        atlas.paste((30+i*20,80,110,255),(i*8,0,i*8+8,8));frames.append({'rect':[i*8,0,8,8],'seed':[i*8+3,3],'anchor':[i*8+4,8]})
    atlas.save(assets/'forest.png');Image.new('RGBA',(8,8),(40,150,60,255)).save(assets/'item.png')
    (root/'dist/forest-run240-data.js').write_text('Object.assign(window.NeonForest125Data,'+json.dumps({'forest-run240':{'src':'assets/forest.png','frames':frames}})+');',encoding='utf8')
    for name in ['retired-assets313.json','retired-assets314.json','derivative-assets316.json']:(qa/name).write_text('{"assets":[]}',encoding='utf8')
    current.ROOT=old.ROOT=root;current.INVENTORY=old.INVENTORY=qa/'asset-inventory.json'
    rows=current.inventory();assert len(rows)==2 and all(q['path'].startswith('dist/assets/') and '\\' not in q['path'] for q in rows)
    current.INVENTORY.write_text(json.dumps({'assets':rows}),encoding='utf8');frozen=current.INVENTORY.read_bytes()
    assert not any(q['severity']=='error' for q in current.run()['issues'])
    if os.name=='nt':assert any(q['code']=='asset-removed' for q in old.run()['issues']),'original Windows bug must reproduce'
    (assets/'item.png').unlink();issues=current.run()['issues'];assert any(q['code']=='asset-removed' and q['id']=='dist/assets/item.png' and q['severity']=='error' for q in issues),'real missing file must still fail'
    Image.new('RGBA',(8,8),(80,150,60,255)).save(assets/'item.png');assert any(q['code']=='asset-review-required' and q['id']=='dist/assets/item.png' for q in current.run()['issues']),'changed content must still require review'
    assert current.INVENTORY.read_bytes()==frozen,'never refresh frozen inventory to bypass evidence'
print('PASS441 real inventory path fixtures: no false Windows removals, original-host failure, real removal rejected, content edits reviewed, frozen inventory unchanged')
