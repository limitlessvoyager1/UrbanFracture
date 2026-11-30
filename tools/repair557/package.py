from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair556/package.py').read_text(encoding='utf8').replace('release556','release557').replace('reports556','reports557').replace('repair556-','repair557-').replace('Build 556','Build 557').replace("'build':556,'baseBuild':555","'build':557,'baseBuild':556").replace('[555,554]','[556,555,554]').replace('__uf_assets556','__uf_assets557')
# The delegated builder originally hardcodes WebP. Preserve exact PNG bytes and MIME.
s=s.replace("a=s.index('prior554=json.loads')", "s=s.replace(\"add(n,'image/webp',b,q['file'])\",\"add(n,'image/png' if n.endswith('.png') else 'image/webp',b,q['file'])\")\na=s.index('prior554=json.loads')")
exec(compile(s,__file__,'exec'))
