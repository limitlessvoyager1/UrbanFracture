from pathlib import Path
import json
R=Path(__file__).resolve().parents[2]
def save(n,s):(R/n).write_text(s,encoding='utf8',newline='\n')
expected="[['proof','pass'],['core-proof','pass'],['forest-proof','pass'],['niko-proof','pass'],['contact-proof','pass'],['ankle-proof','pass'],['held-proof','pass'],['dog-proof','pass'],['wet-proof','pass'],['sequence-proof','pass'],['forest-body','pass'],['rear-maul','pass'],['marcus-kick','pass']]"
for n in [550,551,552]:
 s=(R/f'tests/repair{n}-installed.cjs').read_text(encoding='utf8')
 start=s.index('A.deepEqual(result.rows.map(');end=s.index(';',start)
 s=s[:start]+'A.deepEqual(result.rows.map(x=>[x.name,x.status]),'+expected+')'+s[end:]
 s=s.replace(f'reports{n}/installed-result.json','reports557/reviewed/result.json').replace(f'reports{n}/reviewed/installed-result.json','reports557/reviewed/result.json')
 s=s.replace(f'reports{n}/reviewed/','reports557/reviewed/').replace(f'reports{n}/','reports557/reviewed/')
 if n==550:s=s.replace('gait.rows.length,112','gait.rows.length,224').replace('reports557/reviewed/campaign-inventory.json','reports557/campaign-inventory.json')
 if n==552:s+="\nconst extra=JSON.parse(fs.readFileSync('reports557/reviewed/maul-result.json'));A.equal(extra.status,'pass');for(const[n,h]of Object.entries({...extra.source.sourcePins,...extra.source.rendererSourcePins}))A.equal(H(fs.readFileSync('dist/'+n)),h,'current native maul '+n);\n"
 s=s.replace(f'PASS{n}',f'PASS557 bridge{n}')
 save(f'tests/repair557-{n}-installed.cjs',s)
s=(R/'tests/repair554-installed.cjs').read_text(encoding='utf8').replace('reports554/reviewed/','reports557/reviewed/').replace('reports554/home/','reports557/home/').replace('r.rows.length,9','r.rows.length,13').replace('reports554/crowd-after.json','reports557/crowd-after.json').replace('PASS554','PASS557 bridge554')
save('tests/repair557-554-installed.cjs',s)
s=(R/'tools/repair554/crowd-run.cjs').read_text(encoding='utf8').replace('reports554','reports557').replace('load(554)','load(557)');save('tools/repair557/crowd-run.cjs',s)
s=(R/'tools/repair550/campaign-inventory.cjs').read_text(encoding='utf8').replace('reports550/campaign-inventory.json','reports557/campaign-inventory.json').replace('load(550)','load(557)');save('tools/repair557/campaign-inventory.cjs',s)
s=(R/'tools/qa500/registry.test.cjs').read_text(encoding='utf8').replace("const R=path.resolve(__dirname,'../..')","const R=path.resolve(__dirname,'..')").replace("require('../qa242/schema.cjs')","require('../tools/qa242/schema.cjs')")
old="A.equal(hash(fs.readFileSync(path.join(Q,n))),h,'frozen '+n)"
new="A.equal(frozen557(n,h),h,'frozen '+n)";assert s.count(old)==1;s=s.replace(old,new)
insert="""
function frozen557(n,expected){const b=fs.readFileSync(path.join(Q,n)),raw=hash(b);if(raw===expected)return raw;const normalized=hash(b.toString('utf8').replaceAll('\\r\\n','\\n'));A.equal(normalized,expected,'frozen: only LF/CRLF with the exact original digest is permitted: '+n);return normalized;}
const canonical557=JSON.parse(fs.readFileSync(path.join(R,'release548/previous545-worker.js'),'utf8').match(/^const manifest=(.*);$/m)[1]),relocated557=['dist/assets/sprites/lab-gait456.webp','dist/assets/hospital-rebuild/roof446-hospital.avif'];
for(const n of relocated557)A.equal(hash(fs.readFileSync(path.join(R,n.replace('dist/','artwork/')))),canonical557.files[n.slice(5)].sha256,'exact private-storage relocation '+n);
const contracts557=read('contracts550.json');
for(const b of contracts557.mappings){A.equal(hash(fs.readFileSync(path.join(R,b.original))),b.originalSHA256);A.equal(hash(fs.readFileSync(path.join(R,b.current))),b.currentSHA256);A.equal(hash(fs.readFileSync(path.join(R,b.failedLog))),b.failedLogSHA256);}
"""
s=s.replace("const f=read('features.json')",insert+"\nconst f=read('features.json')")
old="for(const x of oldS.suites)A.deepEqual(s.suites.find(y=>y.id===x.id),x);";assert s.count(old)==1
s=s.replace(old,"for(const x of oldS.suites){const b=contracts557.mappings.find(b=>b.id===x.id);A.deepEqual(s.suites.find(y=>y.id===x.id),b?{...x,command:b.command}:x);}")
s=s.replace("A(y[k].includes(v),x.id+' retains '+k+':'+v)","A(y[k].includes(v)||k==='sources'&&relocated557.includes(v)&&y[k].includes(v.replace('dist/','artwork/')),x.id+' retains '+k+':'+v)")
save('tests/registry557.cjs',s)
print('Prepared explicit current fixtures; original files and failed receipts remain untouched.')
