from pathlib import Path
import re,json,hashlib,shutil
s=Path.cwd();d=Path(r'C:/Users/spiri/Documents/Codex/2026-11-15/ca/work/Publish575Source/.sites-checkout');H=lambda b:hashlib.sha256(b).hexdigest();scripts=[n.split('?')[0]for n in re.findall(r'<script[^>]*src=["\']([^"\']+)',(s/'dist/downtown360.html').read_text(encoding='utf8'))];files={s/'dist'/n for n in scripts};files.update(s/n for n in ['dist/downtown360.html','dist/server/index.js','dist/server/previous589.js','qa/system242/features.json','qa/system242/suites.json','qa/system242/reina590-spec.md']);files.update((s/'tests').glob('reina590*.cjs'))
for n in ['tools/repair590','release590','reports590','reports589/publication']:files.update(p for p in(s/n).rglob('*')if p.is_file())
rows=[]
for p in sorted(files):
 rel=p.relative_to(s);target=d/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target);assert H(p.read_bytes())==H(target.read_bytes());rows.append(dict(path=rel.as_posix(),sha256=H(p.read_bytes()),size=p.stat().st_size))
report=dict(baseSource='878b8406493b8b11894b55a51a5ecb51ac3a6f1c',build=590,scope='Hitch idle-effects null guard only; preserve589source/art; no GitHub merge',files=rows)
for root in [s,d]:(root/'reports590/publication/transfer.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(dict(files=len(rows),bytes=sum(r['size']for r in rows))))
