'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {test}=require('node:test');
const {N,context}=require('./enemy-rework-runtime.cjs')();
vm.runInContext(fs.readFileSync('dist/pcbi316-data.js','utf8'),context);
const K=N.ConquerCity,F=N.Feds316,B=N.PCBI316;
const tick=(g,n)=>{for(let i=0;i<n;i++)g.tick(1/60,{});};
function outing(){
 const g=new N.Brawler();A.ok(K.start(g));A.ok(K.deploy(g,'feds-lobby'));return g;
}
function setup(id,distance){
 const g=id==='leopard'?outing():new N.Brawler();
 if(id!=='leopard')F.start(g,'lobby');
 g.pending=[];g.enemies=[];g.encounters222Enabled=false;g.encounter222=null;
 const p=g.player;Object.assign(p,{x:350,y:480,inv:0,wakeInv:0,down:0,hp:1000,maxHp:1000});
 const e=B.spawn(g,id,480,350+distance);e.activeAt=0;e.cd=0;
 return {g,e,p};
}
test('Native PCBI lobby geometry and camera bounds are shared, with a campaign-scoped authored wave',()=>{
 const hero=new N.Brawler();F.start(hero,'lobby');
 const g=outing();
 A.equal(F.definition(g),F.definition(hero));A.equal(g.zone,hero.zone);A.equal(g.sceneSelection,hero.sceneSelection);
 A.equal(K.context(g).district,'feds-lobby');A.equal(B.spawn(hero,'leopard'),null);
 A.ok(hero.pending.some(x=>x.type==='jaguar'));A.ok(!hero.pending.some(x=>x.type==='leopard'));
 A.deepEqual(Array.from(g.pending,q=>q.type),['thug','leopard']);
 A.ok(!N.Adaptive222.catalog.has('leopard'));
 tick(g,305);
 A.equal(g.enemies.filter(e=>e.type==='leopard').length,1);
 A.ok(g.enemies.some(e=>e.type==='thug'));
 const leopard=g.enemies.find(e=>e.type==='leopard');
 A.equal(leopard.name,'Leopard');A.ok(!leopard.entry);A.equal(leopard.hp,80);
 A.ok(K.retryFederalResponse(g));tick(g,305);A.equal(g.enemies.filter(e=>e.type==='leopard').length,1);
 for(const e of g.enemies){e.hp=0;g.knockDown(e,1,1,true);}
 tick(g,50);A.ok(g.zoneClear);A.ok(K.returnHQ(g));A.ok(K.safe(g));A.equal(g.enemies.length,0);
});
test('Identical combat, weapons, grab classification and pose metadata',()=>{
 for(const move of ['pcbiGun316','pcbiReload316','pcbiGrabTaser316','pcbiPunchCombo316','pcbiSidestep316']){
  const j=setup('jaguar',60),l=setup('leopard',60);
  A.deepEqual(B.config(j.e,move),B.config(l.e,move));
  A.equal(B.art(j.e),B.art(l.e));
  A.equal(N.Grab223.classify(l.e),'REGULAR');
  A.equal(l.e.maxAmmo,8);A.equal(l.e.maxHp,80);
 }
 for(const id of ['jaguar','leopard']){
  const {g,e}=setup(id,310);g.ai=()=>{};
  A.ok(B.request(g,e,'pcbiGun316'));
  tick(g,46);A.equal(e.ammo,8);tick(g,1);A.equal(e.ammo,7);
  tick(g,50);e.cd=0;e.ammo=0;A.ok(B.request(g,e,'pcbiReload316'));
  tick(g,47);A.equal(e.ammo,0);tick(g,1);A.equal(e.ammo,8);
  e.cd=0;A.ok(B.request(g,e,'pcbiGun316'));tick(g,12);
  A.ok(g.damage(e,9,1,true,{force:true,attacker:g.player}));
  A.ok(!e.act);tick(g,55);A.equal(e.ammo,8);
 }
});
test('Decision pacing and close weights differ only for Leopard',()=>{
 for(const [id,wait,weights] of [['jaguar',.24,[40,35,25]],['leopard',.216,[45,40,15]]]){
  const {g,e}=setup(id,65);B.decide(g,e,1/60);
  const s=B.state(e),r=s.decisions.at(-1);
  A.equal(s.nextDecision-g.time,wait);
  A.deepEqual(Array.from(r.weights,q=>q.weight),weights);
  A.equal(B.definitions[id].preferred,350);
  const ranged=setup(id,320);
  B.decide(ranged.g,ranged.e,1/60);
  A.deepEqual(Array.from(B.state(ranged.e).decisions.at(-1).weights,q=>q.weight),[70,20,10]);
 }
});
module.exports={N,B,F,K,setup,tick,outing,context};
