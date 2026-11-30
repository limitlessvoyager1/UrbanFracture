'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const C=context.CityMap,M=require('../artwork/assets/city-map/manifest.json');
const lookup=new Map(M.landmarks.map(l=>[l.id,l]));
test('atlas has 37 unique connected landmarks with exact artwork-space positions',()=>{
 assert.equal(M.landmarks.length,37);
 assert.equal(lookup.size,37);
 assert.equal(new Set(M.landmarks.map(l=>l.position.join(':'))).size,37);
 for(const [i,l]of M.landmarks.entries()){
  assert.equal(l.number,i+1);
  assert(Math.abs(l.position[0]*4480-l.atlasRect[0]-32)<.0001);
  assert(Math.abs(l.position[1]*2048-(l.atlasRect[1]+l.atlasRect[3])/2+252)<.0001);
  assert(l.position.every(p=>p>0&&p<1));
  assert(l.scenes.length||l.districts.length);
 }
 assert.equal(M.landmarks[17].name,'PCBI Office');
 assert.equal(M.landmarks.filter(l=>l.region==='obsidian-ridge').length,5);
 assert.equal(new Set(M.routes.map(q=>q.id)).size,M.routes.length);
 for(const r of M.routes){
  assert(r.source!==r.target&&lookup.has(r.source)&&lookup.has(r.target));
  assert(['playable','transit','road'].includes(r.type));
  for(const point of r.via)assert(point.every(p=>p>0&&p<1));
 }
 const route=(a,b)=>M.routes.find(r=>r.source===a&&r.target===b);
 assert.equal(route('private-jet','private-airstrip').type,'transit');
 assert.equal(route('private-airstrip','forest-road').direction,'forward');
 assert.equal(route('forest-road','syndicate-base').direction,'forward');
 assert.deepEqual(M.routes.filter(r=>r.target==='mt-valor').map(r=>r.type),['road','road']);
 assert.equal(route('mt-valor','syndicate-research-facility').direction,'both');
});
test('four holds, smoothstep blends and midnight use only the effective world hour',()=>{
 for(const [hour,plate]of [[5.5,'dawn'],[12,'day'],[19,'dusk'],[23,'night'],[0,'night'],[24,'night'],[-1,'night'],[24.01,'night'],[null,'day'],[NaN,'day']]){
  assert.equal(C.lighting(hour).lower,plate);
  assert.equal(C.lighting(hour).mix,0);
 }
 for(const [from,to,lo,hi]of [['night','dawn',4.5,5.5],['dawn','day',6,7.5],['day','dusk',17,18.75],['dusk','night',19.25,20.5]]){
  const p=C.lighting(lo+(hi-lo)*.25),half=C.lighting((hi+lo)/2);
  assert.equal(p.lower,from);assert.equal(p.upper,to);
  assert.equal(p.mix,.15625);assert.equal(half.mix,.5);
  assert(C.lighting(hi-1e-5).mix>.9999);
 }
 assert.equal(C.nearestPlate('night',n=>n==='dawn'||n==='day'),'dawn');
 assert.equal(C.nearestPlate('night',()=>false),null);
 const g=new N.Brawler();g.selectHero('orion');
 N.ValorFacility.start(g);
 const worldHour=g.environment156.effective().hour;
 g.environment156.setOverride({hour:19});
 assert.equal(C.lighting(g.environment156.effective().hour).lower,'dusk');
 const saved=g.saveEnvironment156();
 const h=new N.Brawler();h.selectHero('orion');N.ValorFacility.start(h);h.loadEnvironment156(saved);
 assert.equal(h.environment156.effective().hour,worldHour);
 h.environment156.setOverride({hour:19});
 assert.equal(C.lighting(h.environment156.effective().hour).lower,'dusk');
});
test('native mission owners resolve distinct map pins, including title and facility interiors',()=>{
 const g=new N.Brawler();g.selectHero('reina');
 const id=()=>C.location(M,g)?.landmark.id;
 context.NeonScenes71.start(g,'restaurant');
 assert.equal(id(),'downtown');
 const J=N.Airport309;
 J.start(g,0);assert.equal(id(),'international-airport');
 J.start(g,J.jet);assert.equal(id(),'private-jet');
 N.PrivateAirstrip.start(g,'runway');assert.equal(id(),'private-airstrip');
 N.ForestRoad.start(g);assert.equal(id(),'forest-road');
 N.SyndicateBase.start(g);assert.equal(id(),'syndicate-base');
 N.MtValor.start(g,'summit');assert.equal(id(),'mt-valor');
 N.ValorFacility.start(g,'procedure');assert.equal(id(),'syndicate-research-facility');
 assert.match(C.location(M,g).detail,/B3.*Orion/);
 assert.equal(C.location(M,g,true),null);
 assert.equal(C.landmarkFor(M,'industrial-rail-office','industrial317').id,'industrial-district');
 assert.equal(C.landmarkFor(M,'industrial-chemical-gate','industrial317').id,'chemical-plant');
 assert.equal(C.landmarkFor(M,'airport-private-jet','airport309').id,'private-jet');
});
test('viewport geometry and encoded variants remain registered',()=>{
 for(const z of [1,2.2,4])for(const viewport of [[330,250],[840,490]]){
  const b=C.layout(...viewport,z,.86,.72,4480/2048);
  for(const l of M.landmarks){
   const screen=[b.x+b.w*l.position[0],b.y+b.h*l.position[1]];
   assert(Math.abs((screen[0]-b.x)/b.w-l.position[0])<1e-9);
   assert(Math.abs((screen[1]-b.y)/b.h-l.position[1])<1e-9);
  }
 }
 for(const variants of Object.values(M.artwork)){
  for(const q of Object.values(variants)){
   assert.equal(q.width/q.height,4480/2048);
   const file=fs.readFileSync(path.join(__dirname,'../artwork',q.path));
   assert.equal(file.length,q.bytes);
   assert.equal(crypto.createHash('sha256').update(file).digest('hex'),q.sha256);
   assert(q.bytes<600000);
  }
 }
});
