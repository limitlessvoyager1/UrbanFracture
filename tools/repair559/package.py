from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair558/package.py').read_text(encoding='utf8').replace('release558','release559').replace('reports558','reports559').replace('repair558-','repair559-').replace('Build 558','Build 559').replace("'build':558,'baseBuild':557","'build':559,'baseBuild':558").replace('[557,556,555,554]','[558,557,556,555,554]').replace('__uf_assets558','__uf_assets559')
exec(compile(s,__file__,'exec'))
