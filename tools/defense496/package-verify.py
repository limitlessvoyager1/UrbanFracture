"""Independent current package contract; historical publisher verifiers stay untouched."""
from pathlib import Path
import argparse, hashlib, json, lzma, re, tarfile
from PIL import Image, ImageChops

ROOT=Path(__file__).resolve().parents[2]
CAP=256*1024*1024
def sha(b): return hashlib.sha256(b).hexdigest()
def rgba(p):
    with Image.open(p) as im:
        im=im.convert('RGBA'); return list(im.size),sha(im.tobytes())
def identity(a,b):
    ad,ah=rgba(a);bd,bh=rgba(b)
    return {'sourceSHA256':sha(a.read_bytes()),'outSHA256':sha(b.read_bytes()),'dimensions':ad,'outDimensions':bd,'decodedRGBAHash':bh,'pixelExact':ad==bd and ah==bh}
def diagnose(dist,out):
    rows=[]
    for p in sorted(out.rglob('*')):
        if not p.is_file():continue
        rel=p.relative_to(out).as_posix();q=dist/rel
        if not (rel.startswith('assets/') or p.suffix.lower() in {'.webp','.avif','.png','.jpg','.ogg','.css'}):continue
        if not q.is_file(): rows.append({'path':rel,'status':'missing-source'});continue
        if q.read_bytes()==p.read_bytes():continue
        row={'path':rel,'status':'encoded-mismatch','sourceBytes':q.stat().st_size,'outBytes':p.stat().st_size,'sourceSHA256':sha(q.read_bytes()),'outSHA256':sha(p.read_bytes())}
        try:row.update(identity(q,p))
        except (OSError,ValueError):row['pixelExact']=False
        rows.append(row)
    return rows
def check_asset(dist,out,rel,transforms):
    a,b=dist/rel,out/rel
    assert a.is_file() and b.is_file(), 'missing required asset '+rel
    if a.read_bytes()==b.read_bytes():
        assert rel not in transforms,'obsolete transform entry '+rel
        return
    assert rel in transforms,'unlisted encoded mismatch '+rel
    rule=transforms[rel];facts=identity(a,b)
    for key in ['sourceSHA256','outSHA256','dimensions','outDimensions','decodedRGBAHash']:assert rule[key]==facts[key],(rel,key)
    if rule['kind']=='lossless':assert facts['pixelExact'],'modified pixels '+rel
    else:
        assert rule['ownerArtApproval']=='pending'
        if rule['kind'] in {'grandfathered-live483-financial','grandfathered-live483-bank'}:
            expected={'grandfathered-live483-financial':('assets/financial-alt76.webp','e583a50bd7e73cc8410c18adffc84a326531ba2631110f64710755f48d6b9374'),'grandfathered-live483-bank':('assets/bank-interior-v2.webp','418964ce85192815b3094a757555266e8e8d8530fdd8b2a57a5e150e2db8d7c3')}[rule['kind']]
            assert rel==expected[0]
            recovered=ROOT/rule['recoveredFile'];assert recovered.read_bytes()==b.read_bytes(),'exact recovered live483 asset; no new encoding'
            assert rule['sourceCommit']=='e1713e6835e671308ecafb885f23432ca2abb993' and rule['liveVersion']==483
            assert rule['outSHA256']==rule['recoveredSHA256']==expected[1]
        elif rule['kind']=='grandfathered-live482-bank':
            assert rel=='assets/bank-interior-v2.webp'
            assert rule['outSHA256']=='b0bd9bfad0483e247c7a931afbbfc6a873a13e22164605b338e3d56803242973'
            recovered=ROOT/rule['recoveredFile'];assert recovered.read_bytes()==b.read_bytes(),'exact recovered live482 asset; no new encoding'
            assert rule['sourceCommit']=='8c2109f77b520286eaf0a10bcf0edf53e26e88ba' and rule['liveVersion']==482
        else:
            assert rule['kind']=='grandfathered-existing-alley' and rel=='assets/hotel-back-alley66.webp'
            archive=ROOT/rule['archive'];assert sha(archive.read_bytes())==rule['archiveSHA256']
            with tarfile.open(archive) as tar:assert tar.extractfile(rule['member']).read()==b.read_bytes(),'existing deployment alley identity'
        with Image.open(a) as x,Image.open(b) as y:
            assert x.size==y.size and x.mode==y.mode=='RGB'
            assert all(x.info.get(k)==y.info.get(k) for k in ('icc_profile','exif','xmp'))
            hist=ImageChops.difference(x,y).histogram();mse=sum((i%256)**2*n for i,n in enumerate(hist))/(x.width*x.height*3)
            assert abs(mse-rule['mse'])<1e-12
            if rule['kind']=='grandfathered-existing-alley':assert mse<6.1
def scripts(text):return re.findall(r'<script\s+src="([^"?]+)(?:\?[^\"]*)?"\s*></script>',text)
def authored_entry(source,excluded,loader):
    text=source.replace('\r\n','\n').replace('<html lang="en">','<html lang="en" data-bundled-scenery>',1)
    text=re.sub(r'<script src="([^"?]+)[^"]*"></script>',lambda m:'' if m[1] in excluded else '<script>UF342('+json.dumps(m[1])+');</script>',text)
    first=text.index('<script>UF342(')
    return text[:first]+'<script src="'+loader+'"></script>'+text[first:]
def sanitize_recovered_entry(raw,proof):
    assert sha(raw)==proof['sha256'],'exact captured published HTML'
    text=raw.decode('utf8').replace('\r\n','\n')
    injected=[whole for whole in re.findall(r'<script[^>]*>.*?</script>',text,re.S) if '__CF$cv$params' in whole and '/cdn-cgi/challenge-platform/' in whole]
    assert len(injected)==1,'one specifically identified Cloudflare gateway challenge'
    assert len(injected[0])==proof['gatewayScriptChars'] and sha(injected[0].encode())==proof['gatewayScriptSHA256'],'exact gateway-only removal'
    return text.replace(injected[0],'',1)
def parser_stream(text,excluded=()):
    rows=[]
    for attrs,body in re.findall(r'<script([^>]*)>(.*?)</script>',text,re.S):
        external=re.search(r'\bsrc="([^"?]+)',attrs)
        if external:
            if external[1] not in excluded:rows.append(('module',external[1]))
        else:
            call=re.fullmatch(r'UF342\("([^"\n]+)"\);',body)
            if call:rows.append(('module',call[1]))
            elif body.strip():rows.append(('inline',body))
    return rows
def verify(root=ROOT,out=None):
    d=root/'dist';o=out or root/'out';contract=json.loads((root/'tools/defense496/package-contract.json').read_text());transforms=contract['transforms']
    assert sorted(p.name for p in o.iterdir() if p.is_dir())==sorted(contract['allowedRootDirectories']),'QA artifacts must remain outside static output'
    old_bank=contract['historicalTransforms']['assets/bank-interior-v2.webp'][-1]
    assert old_bank['kind']=='grandfathered-live482-bank' and old_bank['outSHA256']=='b0bd9bfad0483e247c7a931afbbfc6a873a13e22164605b338e3d56803242973'
    assert old_bank['decodedRGBAHash']==transforms['assets/bank-interior-v2.webp']['decodedRGBAHash'],'live483 bank preserves exact live482 decoded pixels'
    m=json.loads((o/'__source342-manifest.json').read_text());packed=(o/m['sourceFile']).read_bytes();digest=sha(packed)
    assert digest==m['sha256'] and digest[:20]==m['revision']
    assert m['sourceFile']=='__source342-'+m['revision']+'.lzma' and m['loaderFile']=='__code342-'+m['revision']+'.js'
    table=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE));current={p.relative_to(d).as_posix():p.read_bytes().decode('utf8') for p in d.rglob('*.js')}
    assert table==current,'all current JS source strings, including no extra bank keys'
    loader=(o/m['loaderFile']).read_text();assert loader.count(m['sourceFile'])==1
    assert "document.write('<script>'+code[file]" in loader and 'Unknown compiled script' in loader and 'hasOwnProperty.call(code,file)' in loader
    excluded=set(json.loads((root/'qa/system242/published-downtown-render.json').read_text())['excluded'])
    assert set(contract['entrySources'])=={'index.html','downtown360.html'}
    for name in ['index.html','downtown360.html']:
        original=contract['entrySources'][name];assert original in {'index.html','downtown360.html'}
        source=(d/original).read_text(encoding='utf8');expected=[p for p in scripts(source) if p not in excluded]
        entry=(o/name).read_text(encoding='utf8');assert scripts(entry)==[m['loaderFile']],name+' exact parser loader'
        assert entry==authored_entry(source,excluded,m['loaderFile']),name+' exact current authored markup and parser transform'
        preservation=contract['entryPreservation'][name];raw=(root/preservation['recoveredFile']).read_bytes()
        normalize=lambda text:re.sub(r'__code342-[0-9a-f]{20}\.js','__CURRENT_LOADER__',text)
        assert contract['authorizedEntryRepair']['baseCommit']=='8f919ce7236a9595940048b6ed7fc1ba451a623a', 'explicit authorized repair provenance; historical entry is not asserted identical'
        assert '__CF$cv$params' not in entry and '/cdn-cgi/challenge-platform/' not in entry,'gateway challenge never enters authored package'
        actual=re.findall(r'<script>UF342\("([^"\n]+)"\);</script>',entry);assert actual==expected,name+' current parser order'
        assert entry.index(m['loaderFile'])<entry.index('UF342('),name+' decoder precedes source insertion'
        stream=iter(parser_stream(entry,{m['loaderFile']}))
        for original in parser_stream(source,excluded):assert any(item==original for item in stream),name+' inline/source relative parser order preserved'
        # Exact source inline scripts include dynamic-world/HUD setup; do not reduce to token presence.
        inline=re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',source,re.S)
        for body in inline:
            if body.strip():assert body in entry,name+' original inline setup preserved'
        ids=re.findall(r'\bid="([^"]+)"',source)
        assert all(re.search(r'\bid="'+re.escape(i)+'"',entry) for i in ids),name+' source HUD/control IDs preserved'
        assert 'data-bundled-scenery' in entry
    required=set(contract['requiredAssets'])|{'jack-taylor-atlas.webp','jack-taylor-portrait.webp','jack-protocols.css','style.css','home327.css'}
    for rel,proof in contract.get('nativeAssetRefresh',{}).get('paths',{}).items():
        assert rel in required and rel not in transforms
        assert sha((d/rel).read_bytes())==proof['sourceSHA256'] and (d/rel).stat().st_size==proof['bytes'],'current repair candidate art '+rel
    forest={p.relative_to(d).as_posix() for p in (d/'assets/forest-road').glob('*.webp')};assert len(forest)==6 and forest<=required
    for rel in sorted(required):check_asset(d,o,rel,transforms)
    # Every additional delivered asset gets the same default identity rule.
    for p in o.rglob('*'):
        rel=p.relative_to(o).as_posix()
        if rel not in required and p.is_file() and (rel.startswith('assets/') or p.suffix.lower() in {'.webp','.avif','.png','.jpg','.ogg','.css'}):check_asset(d,o,rel,transforms)
    for q in json.loads((root/'source-art/district443/portrait-crops.json').read_text()):
        a=d/q['source'];b=o/q['target'];assert sha(a.read_bytes())==q['sourceSHA256'];x,y,w,h=q['rect']
        with Image.open(a) as im,Image.open(b) as crop:assert im.convert('RGBA').crop((x,y,x+w,y+h)).tobytes()==crop.convert('RGBA').tobytes() and crop.size==(w,h)
        assert rgba(b)[1]==q['rgbaSHA256'],'authored portrait rectangle '+q['target']
    size=sum(((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512 for p in o.rglob('*'))+1024
    assert size<CAP,(size,CAP)
    return {'passed':True,'sourceStrings':len(table),'revision':m['revision'],'requiredAssets':len(required),'explicitTransforms':len(transforms),'expandedBytes':size,'ownerArtApproval':'pending','gameCertified':False}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--diagnose',type=Path);args=p.parse_args()
    if args.diagnose:
        rows=diagnose(ROOT/'dist',ROOT/'out');args.diagnose.write_text(json.dumps(rows,indent=2)+'\n');print(json.dumps({'encodedMismatches':len(rows),'diagnostic':str(args.diagnose)}))
    else:print(json.dumps(verify()))
