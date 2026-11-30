"""Independent staged-byte verifier. Default fails closed on the unchanged256MiBcap."""
from pathlib import Path
import argparse,json,hashlib,lzma,sys,re
p=argparse.ArgumentParser();p.add_argument('receipt',type=Path);p.add_argument('--expect-cap-fail',action='store_true');a=p.parse_args();q=json.loads(a.receipt.read_text());stage=Path(q['stagingDirectory']);R=Path(__file__).resolve().parents[2];D=R/'dist';sha=lambda b:hashlib.sha256(b).hexdigest();cost=lambda n:((n+511)//512)*512+512
actualFiles={p.relative_to(stage).as_posix():sha(p.read_bytes()) for p in stage.rglob('*') if p.is_file()};assert actualFiles==q['stagedFileFingerprints'],'exact staged file set/bytes'
assert all(actualFiles[n]==h for n,h in q['priorAssetFingerprints'].items()),'all prior assets preserved'
assert {p.relative_to(D).as_posix():sha(p.read_bytes()) for p in D.rglob('*.js')}==q['sourceJSFingerprints'],'current source did not change'
assert all(sha((D/n).read_bytes())==h for n,h in q['authoredHTMLFingerprints'].items()),'current HTML did not change'
m=json.loads((stage/'__source342-manifest.json').read_text());packed=(stage/m['sourceFile']).read_bytes();assert sha(packed)==m['sha256'];bank=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE));assert {n:sha(s.encode()) for n,s in bank.items()}==q['sourceJSFingerprints'],'exact current source bank'
for row in q['keep']:assert actualFiles[row['path']]==row['sha256']
assert all(row['path'] not in actualFiles for row in q['omitNewOffOnly'])
size=sum(cost(p.stat().st_size) if p.is_file() else 512 for p in stage.rglob('*'))+1024;assert size==q['expandedTarBytes512Blocks'];assert q['cap']==256*1024*1024
capPass=size<q['cap'];print(json.dumps({'byteVerification':'PASS','capStatus':'PASS' if capPass else 'FAIL','expandedBytes':size,'capBytes':q['cap'],'priorAssetsExact':len(q['priorAssetFingerprints']),'sourceStrings':len(bank),'gameCertified':False}))
if a.expect_cap_fail:assert not capPass,'expected old cap rejection must remain meaningful'
else:assert capPass,('unchanged256MiBcap',size,q['cap'])
