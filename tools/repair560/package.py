"""Versioned private release; exact559 fallback, no image recompression."""
from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair558/package.py').read_text(encoding='utf8').replace('release558','release560').replace('reports558','reports560').replace('repair558-','repair560-').replace('Build 558','Build 560').replace("'build':558,'baseBuild':557","'build':560,'baseBuild':559").replace('[557,556,555,554]','[559]').replace('__uf_assets558','__uf_assets560')
#559 already contains all preceding private assets/code. Keep its exact immutable
#manifest as fallback rather than repeating older superseded manifests in Worker.
exec(compile(s,__file__,'exec'))
