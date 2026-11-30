const fs=require('fs'),A=require('assert/strict'),cp=require('child_process'),H=b=>require('crypto').createHash('sha256').update(b).digest('hex');
const base='3ce73ff48b100b6b23c3b24ca95b4045468d5acd',prior=n=>cp.execFileSync('git',['show',base+':'+n],{encoding:'utf8'}).replaceAll('\r\n','\n'),now=n=>fs.readFileSync(n,'utf8').replaceAll('\r\n','\n');
function engine(s){const a=s.indexOf('// A forecast runs the actual engine'),b=s.indexOf("if(typeof module!=='undefined')module.exports",a);A(a>0&&b>a);return s.slice(0,a)+s.slice(b);}
A.equal(engine(now('dist/environment156.js')),engine(prior('dist/environment156.js')),'original simulation methods exact');
for(const n of ['home433.js','home433-view.js','home434.js','home-room-ui339.js','forest504-view.js','forest-downtown-art.js','legthrow-view286.js','gunner505-view.js','defense496.js','director148.js'])A.equal(H(now('dist/'+n)),H(prior('dist/'+n)),'unchanged owner '+n);
const old=JSON.parse(fs.readFileSync('release555/asset-manifest.json')).files,current=JSON.parse(fs.readFileSync('release556/asset-manifest.json')).files;
for(const[n,q]of Object.entries(old).filter(([n])=>n.startsWith('assets/')))A.deepEqual(current[n],q,'exact artwork '+n);
A.equal(JSON.parse(fs.readFileSync('reports556/worker-proof.json')).exact555Fallback,true);
console.log('PASS556 exact original world methods, native defense/director/home/combat-art owners, all47 artwork objects and555 fallback; intended556 deltas tested separately');
