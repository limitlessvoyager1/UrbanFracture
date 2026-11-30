from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair556/worker-test.mjs').read_text(encoding='utf8').replace('release556','release557').replace('release555','release556').replace('reports556','reports557').replace('__uf_assets556','__uf_assets557').replace('[548,550,553,554,555]','[548,550,553,554,555,556]').replace('Build 555','Build 556').replace('Build 556/);assert.match(page','Build 557/);assert.match(page').replace('build:556','build:557').replace('exact555Fallback','exact556Fallback')
(R/'tools/repair557/worker-test.mjs').write_text(s,encoding='utf8',newline='\n')
s=(R/'release556/upload.mjs').read_text(encoding='utf8').replace('release556','release557').replace('__uf_assets556','__uf_assets557').replace('build:556','build:557').replace('Build 556','Build 557')
(R/'release557/upload.mjs').write_text(s,encoding='utf8',newline='\n')
