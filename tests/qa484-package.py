"""Current package verification and independent rejection fixtures."""
from pathlib import Path
import argparse, importlib.util, json, tempfile
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('qa484_package',ROOT/'tools/qa484/package-verify.py');V=importlib.util.module_from_spec(spec);spec.loader.exec_module(V)
def rejected(fn,label):
    try:fn()
    except AssertionError:return
    raise AssertionError('negative fixture accepted: '+label)
def negatives():
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp)/'dist';o=Path(tmp)/'out';d.mkdir();o.mkdir();rel='asset.webp'
        im=Image.new('RGBA',(13,11),(110,70,190,255));im.putpixel((2,3),(5,170,80,255));im.save(d/rel,lossless=True,method=0);(o/rel).write_bytes((d/rel).read_bytes());V.check_asset(d,o,rel,{})
        im.save(o/rel,lossless=True,method=6,exact=True);facts=V.identity(d/rel,o/rel);assert facts['pixelExact']
        # Container metadata changes are a real encoded mismatch with identical decoded pixels.
        if (d/rel).read_bytes()==(o/rel).read_bytes():im.save(o/rel,lossless=True,exact=True,exif=b'QA484 exact-pixel fixture')
        facts=V.identity(d/rel,o/rel);rule={'kind':'lossless',**facts};rules={rel:rule};V.check_asset(d,o,rel,rules)
        rejected(lambda:V.check_asset(d,o,rel,{}),'unlisted encoded transform')
        bad=json.loads(json.dumps(rules));bad[rel]['outSHA256']='0'*64;rejected(lambda:V.check_asset(d,o,rel,bad),'wrong encoded hash')
        im.putpixel((2,3),(6,170,80,255));im.save(o/rel,lossless=True);modified={'kind':'lossless',**V.identity(d/rel,o/rel)}
        rejected(lambda:V.check_asset(d,o,rel,{rel:modified}),'changed pixel even with updated hashes')
        # A provenance exception must never become a generic lossy permission.
        alias={**modified,'kind':'grandfathered-live483-financial','ownerArtApproval':'pending'}
        rejected(lambda:V.check_asset(d,o,rel,{rel:alias}),'grandfathered path cannot authorize another asset')
        (o/rel).unlink();rejected(lambda:V.check_asset(d,o,rel,rules),'missing required asset')
    challenge='<script>window.__CF$cv$params={r:"fixture"};/* /cdn-cgi/challenge-platform/ */</script>'
    original='<html><script>keepWorldAndHud();</script>'+challenge+'</html>';raw=original.encode()
    proof={'sha256':V.sha(raw),'gatewayScriptChars':len(challenge),'gatewayScriptSHA256':V.sha(challenge.encode())}
    assert V.sanitize_recovered_entry(raw,proof)=='<html><script>keepWorldAndHud();</script></html>'
    changed=original.replace('r:"fixture"','r:"changed"').encode();changed_proof={**proof,'sha256':V.sha(changed)}
    rejected(lambda:V.sanitize_recovered_entry(changed,changed_proof),'unknown challenge body even with updated response hash')
    doubled=(original+challenge).encode();double_proof={**proof,'sha256':V.sha(doubled)}
    rejected(lambda:V.sanitize_recovered_entry(doubled,double_proof),'multiple challenge scripts')
    return 7
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--unit-only',action='store_true');args=p.parse_args();count=negatives()
    result={'negativeFixtures':count,'losslessFixture':True}
    if not args.unit_only:result['package']=V.verify()
    print(json.dumps(result))
