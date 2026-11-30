"""Refresh current exact source/assets; preserve recovered live image encodings."""
from pathlib import Path
import hashlib,json,lzma,re,shutil,importlib.util
R=Path(__file__).resolve().parents[2];D=R/'dist';O=R/'out'
assert O.resolve()==R.resolve()/'out'
hash=lambda b:hashlib.sha256(b).hexdigest()
m=json.loads((O/'__source342-manifest.json').read_text());before={p.relative_to(O).as_posix():hash(p.read_bytes()) for p in O.rglob('*') if p.is_file()}
packed_before=(O/m['sourceFile']).read_bytes();assert hash(packed_before)==m['sha256']
source={p.relative_to(D).as_posix():p.read_bytes().decode('utf8') for p in D.rglob('*.js')}
order=lambda n:(int(re.search(r'\d+',n).group()) if re.search(r'\d+',n) else 0,n)
source={n:source[n] for n in sorted(source,key=order)};raw=json.dumps(source,ensure_ascii=False,separators=(',',':')).encode()
packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}]);assert lzma.decompress(packed,format=lzma.FORMAT_ALONE)==raw
revision=hash(packed)[:20];source_file='__source342-'+revision+'.lzma';loader_file='__code342-'+revision+'.js'
loader=(O/m['loaderFile']).read_text();assert loader.count(m['sourceFile'])==1;loader=loader.replace(m['sourceFile'],source_file)
excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
pattern=r'<script src="([^"?]+)[^"]*"></script>'
contract=json.loads((R/'tools/qa484/package-contract.json').read_text())
spec=importlib.util.spec_from_file_location('current_package_verifier',R/'tools/qa484/package-verify.py');verifier=importlib.util.module_from_spec(spec);spec.loader.exec_module(verifier)
def entry(source_name):
    proof=contract['entryPreservation'][source_name];p=R/proof['recoveredFile'];b=p.read_bytes()
    h=verifier.sanitize_recovered_entry(b,proof);matches=re.findall(r'__code342-[0-9a-f]{20}\.js',h);assert len(matches)==1
    h=h.replace(matches[0],loader_file)
    assert h==verifier.authored_entry((D/contract['entrySources'][source_name]).read_text(encoding='utf8'),excluded,loader_file),'Recovered published entry exactly matches current authored source; no behavior switch'
    return h.encode()
bank_rule=contract['transforms']['assets/bank-interior-v2.webp'];recovered=R/bank_rule['recoveredFile'];bank=recovered.read_bytes();assert hash(bank)==bank_rule['outSHA256']=='418964ce85192815b3094a757555266e8e8d8530fdd8b2a57a5e150e2db8d7c3'
writes={source_file:packed,loader_file:loader.encode(),'assets/bank-interior-v2.webp':bank}
for name in contract['entrySources']:writes[name]=entry(name)
for rel in ['jack-taylor-atlas.webp','jack-taylor-portrait.webp','jack-protocols.css']:writes[rel]=(D/rel).read_bytes()
forest=list((D/'assets/forest-road').glob('*.webp'));assert len(forest)==6
for p in forest:writes[p.relative_to(D).as_posix()]=p.read_bytes()
for rel,proof in contract.get('nativeAssetRefresh',{}).get('paths',{}).items():
    data=(D/rel).read_bytes();assert hash(data)==proof['sourceSHA256'] and len(data)==proof['bytes']
    assert rel not in contract['transforms'],'new approved Native art is delivered byte-for-byte'
    writes[rel]=data
financial=R/'../../../outputs/Repair484/live483-financial-alt76.webp'
assert financial.is_file(),'Await exact recovered live483 financial backdrop; no new encoding permitted'
financial_rule=contract['transforms']['assets/financial-alt76.webp'];assert hash(financial.read_bytes())==financial_rule['outSHA256']
writes['assets/financial-alt76.webp']=financial.read_bytes()
new_manifest={'revision':revision,'sourceFile':source_file,'loaderFile':loader_file,'sha256':hash(packed)};writes['__source342-manifest.json']=(json.dumps(new_manifest,indent=2)+'\n').encode()
removed={m['sourceFile'],m['loaderFile']}-{source_file,loader_file}
current_size=sum(((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512 for p in O.rglob('*'))+1024
cost=lambda b:((len(b)+511)//512)*512+512
projected=current_size-sum(cost((O/n).read_bytes()) for n in removed)
for n,b in writes.items():projected+=cost(b)-(cost((O/n).read_bytes()) if (O/n).exists() else 0)
new_dirs=set()
for n in writes:
    parent=(O/n).parent
    while parent!=O:
        if not parent.exists():new_dirs.add(parent)
        parent=parent.parent
projected+=512*len(new_dirs)
assert projected<256*1024*1024,('expanded cap before writes',projected)
for n,b in writes.items():
    (O/n).parent.mkdir(parents=True,exist_ok=True);(O/n).write_bytes(b)
for n in removed:
    target=(O/n).resolve();assert target.parent==O.resolve();target.unlink()
after={p.relative_to(O).as_posix():hash(p.read_bytes()) for p in O.rglob('*') if p.is_file()}
untouched=set(before)-set(writes)-removed;assert all(before[n]==after[n] for n in untouched)
actual=sum(((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512 for p in O.rglob('*'))+1024
assert actual<256*1024*1024
assert actual==projected
receipt={'revision':revision,'sourceStrings':len(source),'expandedBytes':actual,'unchangedFiles':len(untouched),'changedFiles':sorted(n for n in writes if before.get(n)!=after[n]),'newEncoding':False,'liveRecoveredImages':['bank-interior-v2.webp (483)','financial-alt76.webp (483)'],'ownerArtApproval':'pending','sourceArtChanged':False,'entrySources':contract['entrySources']}
dest=R/'../../../outputs/Repair484'/('package-build-live'+str(contract.get('publishedVersion',485))+'.json');dest.write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps(receipt))
