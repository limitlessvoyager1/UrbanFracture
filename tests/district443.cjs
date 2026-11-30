'use strict';const assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto'),{fixture,root}=require('../tools/district443/fixture.cjs');process.chdir(root);const keep=setInterval(()=>{},1000),rows=[];
const probes={government:[{k:6,x:190,y:200},{k:7,x:260,y:180}],casino:[{k:0,tile:1,x:220,y:160},{k:1,tile:0,x:100,y:135},{k:1,tile:1,x:200,y:135},{k:1,tile:2,x:700,y:200}],chinatown:[{k:3,x:180,y:200}]};
function make(f,k){const g=new f.N.Brawler();g.selectHero('broxton');assert(f.sb.NeonScenes71.start(g,f.L.levels[k].id));return g;}
function compare(f,q){const g=make(f,q.k),tile=f.A.layout(q.k)[q.tile||0];g.camera=tile.x;g.environment156.setOverride({weather:'clear',hour:13,temperatureF:65,windMph:0});const a=Buffer.from(f.render(g,true));g.environment156.setOverride({weather:'heavyRain',hour:0,temperatureF:65,windMph:0});const b=Buffer.from(f.render(g,true)),i=(q.y*960+q.x)*4;return {g,day:a,night:b,pixelDay:[...a.subarray(i,i+4)],pixelNight:[...b.subarray(i,i+4)]};}
(async()=>{let joins=0;
 for(const kind of Object.keys(probes)){
  const f=await fixture(kind),before=await fixture(kind,true);
  for(const q of probes[kind]){const r=compare(f,q);assert.notDeepEqual(r.pixelDay,r.pixelNight,kind+' glass '+JSON.stringify(q));for(const y of [450,485,520])assert.deepEqual(r.day.subarray(y*960*4,(y+1)*960*4),r.night.subarray(y*960*4,(y+1)*960*4),kind+' indoor floor must stay sheltered');const old=compare(before,q);rows.push({kind,probe:q,current:r.pixelNight,prior:old.pixelNight,beforeChanged:JSON.stringify(old.pixelDay)!==JSON.stringify(old.pixelNight)});}
  if(kind==='government'){for(const q of probes[kind]){const old=compare(before,q);assert.deepEqual(old.pixelDay,old.pixelNight,'Original Government exterior-view defect must reproduce');}}
  if(kind==='casino'){for(const q of probes[kind].slice(0,2)){const old=compare(before,q);assert.deepEqual(old.pixelDay,old.pixelNight,'Original Casino missing-window defect must reproduce');}}
  if(kind==='chinatown'){const a=compare(f,{k:3,x:194,y:200});assert.deepEqual(a.pixelDay,a.pixelNight,'Solid dojo mullion must remain untouched');const b=compare(before,{k:3,x:194,y:200});assert.notDeepEqual(b.pixelDay,b.pixelNight,'Original wide-pane mask must reveal the mullion defect');}
  for(const[k,l]of f.L.levels.entries()){
   const g=make(f,k);const route=f.sb.EnvironmentController162.enroll(g);assert.equal(route.template,true,"Canonical scene must retain template routing: "+l.id);assert.equal(typeof route.drawScenery,"function","Canonical scene renderer must remain registered: "+l.id);assert.equal(f.A.draw(f.canvas.getContext("2d"),g),true,"Rebuilt section must suppress legacy fallback even with no joins: "+l.id);for(const tile of f.A.joins(k)){
    joins++;assert.equal(tile.x,f.A.layout(k).find((t,i)=>i>0&&Math.abs(t.x-8-tile.x)<.01).x-8);g.camera=tile.x-400;
    let observed=null;const c=f.canvas.getContext('2d'),draw=c.drawImage;c.drawImage=function(im,...args){if(im.file?.includes('district-joins443/'+tile.name+'.webp'))observed=im;return draw.call(this,im,...args);};try{f.render(g,false);}finally{c.drawImage=draw;}assert(observed,'Actual repaired art must draw '+tile.name);
    const sample=f.sb.document.createElement('canvas');sample.width=observed.width;sample.height=observed.height;const p=sample.getContext('2d');p.drawImage(observed,0,0);const pixels=p.getImageData(17,0,286,1080).data;for(let i=3;i<pixels.length;i+=4)assert.equal(pixels[i],255,'Join body must be opaque');
    if(tile.name==='casino-2-1'){
     const rec=f.sb.UrbanEnvironmentView156.prepare(observed);
     assert(rec.src.includes('district-joins443/casino-2-1.webp'),'Join must have its own projected profile');
     assert.equal(rec.scenery230.sky[200*observed.width+180],0,'The physical terrace column must never become sky');
     const actual=f.sb.Scenery230.recipe(rec.src),prior=f.sb.Scenery230.recipes['terrace-pool-casino.webp'];
     const bright=new Uint8ClampedArray(observed.width*observed.height*4).fill(255);const wrong=f.sb.Scenery230.analyze(bright,observed.width,observed.height,'assets/casino-rebuild/terrace-pool-casino.webp');
     assert(wrong.sky[200*observed.width+180]>0,'Panorama-coordinate negative must misclassify a bright column');
     assert(actual.skyline.some(([x,y])=>x>.05&&y===0),'Authored building-side crop horizon retained');
    }
   }
  }
  // A missing authored window must cause the actual pixel predicate to fail.
  const original=f.A.windows;f.A.windows=()=>null;try{const q=probes[kind][0],bad=compare(f,q);assert.throws(()=>assert.notDeepEqual(bad.pixelDay,bad.pixelNight));}finally{f.A.windows=original;}
 }
 assert.equal(joins,16);fs.mkdirSync('reports443',{recursive:true});fs.writeFileSync('reports443/render-native.json',JSON.stringify({passed:true,joins,glassProbes:rows,sourceFingerprint:require('../tools/qa242/fingerprint.cjs').fingerprint(root),negativeOriginalsReproduced:true,certified:false},null,2));console.log('PASS443 all16 actual opaque joins;7 glass probes; sheltered floors; actual original mask failures and missing-window negative; stable dojo mullion');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearInterval(keep));
