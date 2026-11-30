const fs=require('fs'),vm=require('vm');const x={};vm.runInNewContext(fs.readFileSync('dist/reina-uniform-data.js','utf8'),x);const rows=Array.from({length:8},(_,i)=>x.ReinaUniformData.frames['native-reap/'+i]);const d={map:[0,0,1,2,3,4,4,5,4,6,6,7],scale:141.4/rows[0][4],frames:rows.map(a=>({rect:[0,0,a[3],a[4]],anchor:[a[3]/2,a[4]-1],bounds:[0,0,a[3]-1,a[4]-1]})),arm:{frame:7,elbow:[130,59],hand:[174,89],radius:12},outfits:['royal-uniform','pheasant-kimono','pheasant-kimono-blue']};fs.writeFileSync('dist/reap574-data.js','globalThis.Reap574Data='+JSON.stringify(d)+';\n');fs.writeFileSync('reports574/costume-registration.json',JSON.stringify(d,null,2));
let s=fs.readFileSync('dist/reina-costume.js','utf8');const extra=`
  const poseCache574 = new Map();
  function pose574(id,outfit) {
    if(!available || !data.frames[id] || !(outfit==='royal-uniform'||root.ReinaPheasant432?.supports(outfit)))return null;
    const key=id+'/'+outfit;if(poseCache574.has(key))return poseCache574.get(key);
    const [sheet,...rect]=data.frames[id];
    let tile=outfit==='royal-uniform'?null:root.ReinaPheasant432.tint(sheets[sheet],id,rect,outfit);
    if(!tile){tile=document.createElement('canvas');tile.width=rect[2];tile.height=rect[3];tile.getContext('2d').drawImage(sheets[sheet],...rect,0,0,tile.width,tile.height);}
    poseCache574.set(key,tile);return tile;
  }
`;
s=s.replace('  root.ReinaCostume = {',extra+'  root.ReinaCostume = {pose574,');fs.writeFileSync('dist/reina-costume.js',s);
s=fs.readFileSync('dist/reap574-view.js','utf8');s=s.replace('const ease=',`const A=r.Reap574Data;
function outfit(p){return r.ReinaCostume?.selection(p);}
function heroCell(p,i){const o=outfit(p);if(!o)return V.cell(D.hero,i);const j=A.map[i],canvas=r.ReinaCostume.pose574('native-reap/'+j,o);return canvas?{canvas,f:A.frames[j],scale:A.scale}:null;}
function armData(p){return outfit(p)?A.arm:D.arm;}
const ease=`);
s=s.replaceAll('V.cell(D.hero,7)','heroCell(a.pair.actor,7)').replace('const p=a.pair.actor,b=heroCell(a.pair.actor,7);','const p=a.pair.actor,b=heroCell(p,7);');
s=s.replace('L=Math.hypot','L=Math.hypot'); // arm landmarks selected by actual outfit
s=s.replace('k=b.scale,E=D.arm.elbow','k=b.scale,E=armData(p).elbow').replace('H=D.arm.hand','H=armData(p).hand');
s=s.replaceAll("||r.ReinaCostume?.selection(p)",'').replace("||r.ReinaCostume?.selection(a.pair.actor)",'');
s=s.replace('V.cell(D.hero,q.index)','heroCell(p,q.index)');
// Every remaining arm reference is inside functions with p in scope.
s=s.replaceAll('D.arm.elbow','armData(p).elbow').replaceAll('D.arm.hand','armData(p).hand').replaceAll('D.arm.radius','armData(p).radius');
s=s.replace('function arm(c,p,q){const b=heroCell(a.pair.actor,7)','function arm(c,p,q){const b=heroCell(p,7)');
s=s.replace("head=D.groundHeads[e.type];return{...b,flip:-1","head=[-D.groundHeads[e.type][0],D.groundHeads[e.type][1]];return{...b,flip:1");
s=s.replace("return{...b,flip:1,center:0,head:D.groundHeads.hitch","return{...b,flip:-1,center:0,head:[-D.groundHeads.hitch[0],D.groundHeads.hitch[1]]");
s=s.replace('flip=h[0]>=center?-1:1','flip=h[0]>=center?1:-1');
s=s.replace('foreground,arm,ready','foreground,arm,heroCell,armData,ready');fs.writeFileSync('dist/reap574-view.js',s);
for(const p of ['dist/index.html','dist/downtown360.html']){s=fs.readFileSync(p,'utf8').replace('<script src="reap574-view.js">','<script src="reap574-data.js?v=574"></script><script src="reap574-view.js">');fs.writeFileSync(p,s);}
s=fs.readFileSync('tools/publish574/published-manifest.cjs','utf8').replace("for(const key of ['renderModules','lateRequired'])if(!manifest[key].includes('reap574-view.js'))", "if(!manifest.dataModules.includes('reap574-data.js'))manifest.dataModules.push('reap574-data.js');for(const key of ['renderModules','lateRequired'])if(!manifest[key].includes('reap574-view.js'))");fs.writeFileSync('tools/publish574/published-manifest.cjs',s);
