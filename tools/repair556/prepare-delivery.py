from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair555/worker-test.mjs').read_text(encoding='utf8').replace('release555','release556').replace('release554','release555').replace('reports555','reports556').replace('__uf_assets555','__uf_assets556').replace('[548,550,553,554]','[548,550,553,554,555]').replace('Build 554','Build 555').replace('Build 555/);assert.match(page','Build 556/);assert.match(page').replace('build:555','build:556').replace('exact554Fallback','exact555Fallback')
(R/'tools/repair556/worker-test.mjs').write_text(s,encoding='utf8',newline='\n')
s=(R/'release555/upload.mjs').read_text(encoding='utf8').replace('release555','release556').replace('__uf_assets555','__uf_assets556').replace('build:555','build:556').replace('Build 555','Build 556')
(R/'release556/upload.mjs').write_text(s,encoding='utf8',newline='\n')
