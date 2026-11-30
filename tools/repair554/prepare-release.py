from pathlib import Path
src=Path('tools/repair553/package.py').read_text();s=src.replace("O=R/'release553'","O=R/'release554'").replace("R/'reports553'","R/'reports554'").replace("reports553/","reports554/").replace("'Build 553'","'Build 554'").replace("release='repair553-'","release='repair554-'").replace('/__uf_assets553/','/__uf_assets554/').replace("'build':553,'baseBuild':552","'build':554,'baseBuild':553").replace("O/'previous552.js'","O/'previous553.js'").replace("['index.js','previous552.js']","['index.js','previous553.js']").replace("from './previous552.js'","from './previous553.js'").replace('742c561176505779bcebd51ca6991aeb4d58bfc8:dist/server/index.js','f1eb085ffd0b024200897ee95559e09587615af6:dist/server/index.js')
Path('tools/repair554/package.py').write_text(s,newline='\n')
Path('release554').mkdir(exist_ok=True)
up=Path('release553/upload.mjs').read_text().replace('release553/','release554/').replace('__uf_assets553','__uf_assets554').replace('build:553','build:554').replace('Build 553','Build 554')
Path('release554/upload.mjs').write_text(up,newline='\n')
print('Prepared versioned554 publication builder; exact553 fallback retained')
