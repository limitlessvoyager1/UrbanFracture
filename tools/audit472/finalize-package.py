"""Finalize with the reconciled remote's existing shipping codec policy."""
from pathlib import Path
import runpy,json,lzma,hashlib
R=Path(__file__).resolve().parents[2];O=R/'out';hash=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
before={p.relative_to(O).as_posix():hash(p) for p in O.rglob('*') if p.is_file()}
mod=runpy.run_path(str(R/'tools/wrestling-arena/build.py'));mod['compact_alley']();size=mod['verify']()
m=json.loads((O/'__source342-manifest.json').read_text());table=json.loads(lzma.decompress((O/m['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE))
for p in (R/'dist').rglob('*.js'):assert table[p.relative_to(R/'dist').as_posix()]==p.read_bytes().decode('utf8')
after={p.relative_to(O).as_posix():hash(p) for p in O.rglob('*') if p.is_file()};changed=[p for p in before if before[p]!=after[p]];assert changed==['assets/hotel-back-alley66.webp'],changed
proof={'passed':True,'revision':m['revision'],'arenaSource':'f79dfd85c406ae7ffda36d49fed47ae0f1990e4a','expandedBytes':size,'exactSourceStrings':len(table),'newArenaAssetsExact':True,'retainedSourceArtworkUnchanged':True,'shippingReencoding':'Existing remote quality96 full-resolution Grand Hotel alley recipe; verified source dimensions/metadata and MSE<6.1','shippingChangedFiles':changed,'gameCertified':False}
(R/'reports472/reconciled-package.json').write_text(json.dumps(proof,indent=2)+'\n');print(json.dumps(proof))
