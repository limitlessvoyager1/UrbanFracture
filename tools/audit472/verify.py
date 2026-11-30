from pathlib import Path
import runpy,json,lzma
R=Path(__file__).resolve().parents[2];O=R/'out'
size=runpy.run_path(str(R/'tools/wrestling-arena/build.py'))['verify']()
m=json.loads((O/'__source342-manifest.json').read_text());table=json.loads(lzma.decompress((O/m['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE))
for p in (R/'dist').rglob('*.js'):assert table[p.relative_to(R/'dist').as_posix()]==p.read_bytes().decode('utf8')
print(json.dumps({'passed':True,'exactSourceStrings':len(table),'revision':m['revision'],'expandedBytes':size,'artReencoded':False,'gameCertified':False}))
