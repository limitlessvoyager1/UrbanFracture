from pathlib import Path
import json,re,shutil,hashlib,gzip
s=Path.cwd();d=Path(r'C:/Users/spiri/Documents/Codex/2026-11-15/ca/work/Publish575Source/.sites-checkout');H=lambda b:hashlib.sha256(b).hexdigest();paths=set()
html=(s/'dist/downtown360.html').read_text(encoding='utf8');scripts=[x.split('?')[0]for x in re.findall(r'<script[^>]*src=["\']([^"\']+)',html)]
paths.update(s/'dist'/x for x in scripts);paths.add(s/'dist/downtown360.html')
for p in ['dist/server/index.js','dist/server/previous585.js','qa/system242/features.json','qa/system242/suites.json']:paths.add(s/p)
for n in range(586,590):
 paths.add(s/f'qa/system242/reina{n}-spec.md');paths.update((s/'tests').glob(f'reina{n}*.cjs'))
 for folder in [f'tools/reina{n}',f'tools/publish{n}',f'tools/repair{n}']:
  if (s/folder).exists():paths.update(p for p in (s/folder).rglob('*')if p.is_file())
for folder in ['release589','reports586','reports587','reports588','reports589','source-art/reina586','source-art/reina587','artwork/assets/repair587']:
 paths.update(p for p in(s/folder).rglob('*')if p.is_file())
for n in range(586,586):
 paths.update(p for p in (s/f'reports{n}').rglob('*')if p.is_file()and p.suffix.lower()in['.json','.md','.log','.txt'])
rows=[]
for p in sorted(paths):
 if not p.exists():continue
 rel=p.relative_to(s);b=p.read_bytes()
 if len(b)>30*1024*1024:
  dest=d/(rel.as_posix()+'.gz');dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(gzip.compress(b,mtime=0));assert gzip.decompress(dest.read_bytes())==b;rows.append(dict(path=rel.as_posix(),sha256=H(b),bytes=len(b),publishedAs=dest.relative_to(d).as_posix(),lossless=True));continue
 dest=d/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,dest);assert H(dest.read_bytes())==H(b);rows.append(dict(path=rel.as_posix(),sha256=H(b),bytes=len(b)))
r=dict(baseSource='ee45636a06ac5ee7a1069990fa332df66794256d',fullAuditPreservedAt=str(s),candidateRuntime='588',qaExpansion=588,gameBuild=589,files=rows,scope='All665runtime modules and exact583/584evidence copied;older578–582bulky images remain in full audit. Newartwork binary stored byte-for-byte in release585/objects/assets. No GitHub merge.');
for root in [s,d]:
 (root/'reports589/publication').mkdir(parents=True,exist_ok=True);(root/'reports589/publication/transfer.json').write_text(json.dumps(r,indent=2)+'\n')
print(json.dumps(dict(files=len(rows),bytes=sum(x['bytes']for x in rows),maxFile=max(x['bytes']for x in rows))))
