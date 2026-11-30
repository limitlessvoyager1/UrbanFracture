"""Run preserved general verifier with a fresh home434 receipt, plus own module/art proof."""
from pathlib import Path
import json,lzma,hashlib,re
R=Path(__file__).resolve().parents[2];original=R/'tools/orion384/verify.py';source=original.read_text(encoding='utf-8')
old="R/'reports384/package-verification.json'";assert source.count(old)==1
source=source.replace(old,"R/'reports434/package-verification.json'")
exec(compile(source,str(original),'exec'),{'__file__':str(original),'__name__':'__main__'})
O=R/'out';bundle=json.loads((O/'__source342-manifest.json').read_text());table=json.loads(lzma.decompress((O/bundle['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE));h=(O/'index.html').read_text()
for file in ['home434.js','home434-data.js','home434-view.js','gamepad.js']:
 assert f'UF342("{file}")' in h,file
 assert table[file].encode()==(R/'dist'/file).read_bytes(),file
for p in (R/'dist/assets/home434').glob('*.avif'):assert (O/p.relative_to(R/'dist')).read_bytes()==p.read_bytes()
assert 'QA434: test sofa' not in h
for name in ['default','pheasant-kimono','pheasant-kimono-blue','upper']:assert not (O/f'assets/home433/{name}.avif').exists()
print('PASS434 package current home modules, exact assets, no browser-harness controls; historical receipts unchanged')
