from pathlib import Path
s=Path('tests/direct-start-director-admission.cjs').read_text(encoding='utf-8')
s=s.replace("'eligible light admitted'","'eligible light admitted '+JSON.stringify({type,path,i,requests:D.debug(g).requests})")
Path('tests/direct-admission550.cjs').write_text(s,encoding='utf-8')
