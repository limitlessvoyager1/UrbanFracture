from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair556/package.py').read_text(encoding='utf8').replace('release556','release558').replace('reports556','reports558').replace('repair556-','repair558-').replace('Build 556','Build 558').replace("'build':556,'baseBuild':555","'build':558,'baseBuild':557").replace('[555,554]','[557,556,555,554]').replace('__uf_assets556','__uf_assets558')
s=s.replace("a=s.index('prior554=json.loads')", "s=s.replace(\"add(n,'image/webp',b,q['file'])\",\"add(n,'image/png' if n.endswith('.png') else 'image/webp',b,q['file'])\")\na=s.index('prior554=json.loads')")
# Preserve the concurrent Mt. Valor facility source and its canonical assets.
transforms=[
 ("names=set(base)|set(delta)|{'vigilante.js','vigilante-view.js'}", "names=set(base)|set(delta)|{'vigilante.js','vigilante-view.js','facility-layout.js','valor-facility.js','valor-facility-view.js'}"),
 ("obj(m['sourceFile'],'application/octet-stream',packed)", "for p in sorted((R/'artwork/assets/valor-facility').glob('*.avif')):add('assets/valor-facility/'+p.name,'image/avif',p.read_bytes(),p.relative_to(R).as_posix())\nobj(m['sourceFile'],'application/octet-stream',packed)"),
 (" obj(n,'text/html; charset=utf-8',html.encode())", " if n=='index.html':\n  tag='<script>UF342(\"game360.js\");</script>';assert html.count(tag)==1\n  html=html.replace(tag,''.join('<script>UF342(\"'+x+'\");</script>' for x in ['facility-layout.js','valor-facility.js','valor-facility-view.js'])+tag)\n obj(n,'text/html; charset=utf-8',html.encode())")]
extra='\n'.join('s=s.replace('+repr(a)+','+repr(b)+')' for a,b in transforms)
s=s.replace("a=s.index('prior554=json.loads')",extra+"\na=s.index('prior554=json.loads')")
exec(compile(s,__file__,'exec'))
