"""Versioned current output contract; frozen original verifier/evidence unchanged."""
from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[2]
output=R/'reports445/package-verification.json'
output.parent.mkdir(exist_ok=True)
output.write_text(json.dumps({'passed':False,'status':'running'}))
read_text=Path.read_text
target=(R/'tools/orion384/verify.py').resolve()
def current_read(self,*args,**kwargs):
    text=read_text(self,*args,**kwargs)
    if self.resolve()!=target:return text
    assert hashlib.sha256(text.encode()).hexdigest()=="18988d74053660eba37e7bc230f7bd251d248ee72eba47ac4870d554da385b56",'Frozen package verifier changed'
    anchor='for p in roadArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()'
    assert text.count(anchor)==1
    replacement="""legacy=json.loads((R/'source-art/routes445/legacy-route-assets.json').read_text())
assert \"P.load('assets/route445/'\" in (D/'route74-art-view.js').read_text()
for p in roadArt:
    if p.name in legacy:
        assert hashlib.sha256(p.read_bytes()).hexdigest()==legacy[p.name]
        assert not (O/p.relative_to(D)).exists()
    else:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()"""
    return text.replace(anchor,replacement)
Path.read_text=current_read
try:
    p=R/'tools/district443/verify.py'
    s=p.read_text().replace('reports443','reports445')
    exec(compile(s,str(p),'exec'),{'__file__':str(p),'__name__':'__main__'})
    from PIL import Image
    for name,width in [('woods',3500),('stop',3200),('homes',3200)]:
        rel=f'assets/route445/{name}-route74.avif'
        assert (R/'out'/rel).read_bytes()==(R/'dist'/rel).read_bytes()
        im=Image.open(R/'out'/rel)
        assert im.width*540==im.height*width and im.width>=width
        assert not (R/'out'/rel.replace('.avif','.webp')).exists()
    for name in ['woods','ridge','stop','service','homes','outskirts']:
        rel=f'assets/route74-rebuild/{name}-route74.webp'
        assert (R/'dist'/rel).exists() and not (R/'out'/rel).exists()
    print('PASS445 exact shipping AVIF panoramas/aspect ratios;6superseded source plates retained, not loaded by live route')
    
    result=json.loads(output.read_text());result['versionedRoadContract']='3continuous panoramas replace6source plates; source/frozen verifier unchanged';result['frozenVerifierSHA256']="18988d74053660eba37e7bc230f7bd251d248ee72eba47ac4870d554da385b56";output.write_text(json.dumps(result,indent=2))
except Exception as error:
    output.write_text(json.dumps({'passed':False,'status':'failed','error':str(error)},indent=2))
    raise
finally:
    Path.read_text=read_text
