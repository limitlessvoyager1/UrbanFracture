from pathlib import Path
import re,json,hashlib,shutil
s=Path.cwd();d=Path(r'C:/Users/spiri/Documents/Codex/2026-11-15/ca/work/Publish575Source/.sites-checkout');H=lambda b:hashlib.sha256(b).hexdigest();scripts=[n.split('?')[0]for n in re.findall(r'<script[^>]*src=["\']([^"\']+)',(s/'dist/downtown360.html').read_text(encoding='utf8'))];files={s/'dist'/n for n in scripts};files.update(s/n for n in ['dist/downtown360.html','dist/server/index.js','dist/server/previous590.js','qa/system242/features.json','qa/system242/suites.json','qa/system242/reina595-spec.md']);
for b in range(591,597):
 files.update((s/'tests').glob('reina'+str(b)+'*.cjs'));files.update((s/'qa/system242').glob('reina'+str(b)+'-spec.md'))
 for folder in ['tools/reina'+str(b),'tools/publish'+str(b),'tools/repair'+str(b),'reports'+str(b),'source-art/reina'+str(b),'artwork/assets/repair'+str(b),'release'+str(b)]:
  files.update(p for p in(s/folder).rglob('*')if p.is_file())
for n in []:files.update(p for p in(s/n).rglob('*')if p.is_file())
rows=[]
for p in sorted(files):
 rel=p.relative_to(s);target=d/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target);assert H(p.read_bytes())==H(target.read_bytes());rows.append(dict(path=rel.as_posix(),sha256=H(p.read_bytes()),size=p.stat().st_size))
report=dict(baseSource='a18fa13dde49fb11102f5062fac205c95302412d',build=596,scope='Publish tested591-595 Reina ground/grip/hair/edge and crowd/Marcus corrections; preserve590 source/art; QA failures retained; no merge',files=rows)
for root in [s,d]:(root/'reports596/publication/transfer.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(dict(files=len(rows),bytes=sum(r['size']for r in rows))))
