from pathlib import Path
import shutil,json,hashlib,re
s=Path.cwd();d=Path('C:/Users/spiri/.codex/worktrees/live-build596-sync/UrbanFracture');files=set()
for folder in ['dist','artwork/assets','tools','tests','qa','release516','release590','release596','reports591','reports592','reports593','reports594','reports595','reports596','source-art/reina592','source-art/reina593']:
 for p in(s/folder).rglob('*'):
  if p.is_file() and not any(x in p.relative_to(s/folder).parts for x in ['node_modules','.git','__pycache__']) and not (folder=='dist' and 'assets' in p.relative_to(s/folder).parts):files.add(p)
for n in ['AGENTS.md','.openai/hosting.json','reports242/runs/20261129T232449059Z-dbe8655b/report.json','reports242/runs/20261129T232449059Z-dbe8655b/progress.json']:
 if(s/n).is_file():files.add(s/n)
for q in json.loads((s/'release596/upload-plan.json').read_text())['files'].values():files.add(s/q['file'])
rows=[]
for p in sorted(files):
 rel=p.relative_to(s);target=d/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target);b=target.read_bytes();h=hashlib.sha256(b).hexdigest();assert h==hashlib.sha256(p.read_bytes()).hexdigest();assert len(b)<100*1024*1024;rows.append(dict(path=rel.as_posix(),sha256=h,size=len(b)))
(d/'BUILD596-SOURCE-MANIFEST.json').write_text(json.dumps(dict(build=596,sourceSiteCommit='010f12069311b2af59b111b574af2b619023e44c',files=rows,githubStackMerged=False,certified=False),indent=2)+'\n')
(d/'BUILD596-REVIEW.md').write_text('''# Build 596 repair publication

Exact current playtest runtime, canonical artwork, delivery objects and latest repair evidence are preserved on this review branch. Existing main and stacked PR branches remain unchanged. Source Site commit: 010f12069311b2af59b111b574af2b619023e44c.

Build 596 publishes the tested 591–595 Reina ground proportions, grip/arm wrap, released rear-knee loose-hair, edge cleanup and grounded crowd/Marcus approach repairs on top of live590. Runtime source is dist/downtown360.html and its scripts; canonical art is artwork/assets. Private storage delivery uses release596 and tools/repair596. Keep artwork outside Worker output; never commit credentials. BUILD596-SOURCE-MANIFEST.json pins every synchronized file byte. Earlier GitHub files are retained; this branch does not merge the old stack.

QA595: 20 selected suites, 16 passed, 4 failed; 748 not executed. Four unresolved suites: reap575-legacy279, reap575-legacy-r2, reap575-legacy-spacing, reap575-animations. Prepublication targeted checks: 55/55 pass. Delivery test: 670 installed modules and21 private objects, exact590 fallback and atomic activation, prior artwork unchanged. Publication is not certification. Full-resolution hand anatomy, all costume/facing motion, physical DualSense/DSX and performance checks remain open. Wider Forest/Gunner/enemy repair backlog remains unfinished.

Use reports595/final-verification.json and REPORT.md for evidence limits. Saved historical evidence is not relabeled current. Some older historical QA dependencies remain in their original project source; the included latest report is authoritative only for its tested source, not a fresh complete GitHub CI run.
''')
print(json.dumps(dict(files=len(rows),bytes=sum(x['size']for x in rows),largest=max(x['size']for x in rows))))
