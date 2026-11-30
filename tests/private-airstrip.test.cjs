'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const A=N.PrivateAirstrip,J=N.Airport309;
const run=(g,n,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
function cleared(g){
 g.enemies=[];g.pending=[];g.encounter222=null;g.lockedBattle=null;g.zoneClear=true;
}
function position(g,x,y=475){
 g.camera=N.clamp(x-395,0,g.zoneDefinition.end-960);
 Object.assign(g.player,{x,prevX:x,y,prevY:y,inv:20});
}
function cross(g,to){
 const d=A.portals(g).find(q=>q.to===to);
 assert(d?.open,to);
 position(g,d.x,d.direction==='up'?464:478);
 run(g,1);
 run(g,52,{[d.direction]:true});
 assert.equal(A.level(g).key,to);
 assert.equal(g.transition,null);
}
test('Only a cleared private jet cockpit starts the forced landing',()=>{
 const g=new N.Brawler();
 J.start(g,J.jet);
 position(g,J.cockpitX);
 assert.equal(A.beginLanding(g),false);
 cleared(g);g.airport309.phase='cockpit-pending';
 position(g,J.cockpitX-110);
 assert.equal(A.beginLanding(g),false);
 position(g,J.cockpitX);
 g.practice278={};
 assert.equal(A.beginLanding(g),false);
 g.practice278=null;
 run(g,1,{up:true});
 assert(g.transition?.obsidianLanding);
 assert(A.beginLanding(g)===false);
});
test('The normal route carries the same hero, wallet and environment from jet to runway',()=>{
 for(const hero of Object.keys(N.HEROES)){
  const g=new N.Brawler();g.selectHero(hero);J.start(g,J.jet);
  cleared(g);position(g,J.cockpitX+45);
  const p=g.player,env=g.environment156;
  p.hp-=10;p.defense-=20;
  const {hp,defense}=p;
  N.MasterItems319.state(g).wallet=450;
  run(g,4,{up:true});
  assert.equal(g.airport309.phase,'landing');
  run(g,160,{up:true});
  assert.equal(A.active(g),false);
  run(g,65,{up:true});
  assert(A.active(g));
  assert.equal(A.level(g).key,'runway');
  assert.equal(g.airport309,null);
  assert.equal(g.player,p);
  assert.equal(g.player.type,hero);
  assert.equal(g.player.hp,hp);
  assert(g.player.defense>=defense&&g.player.defense<100);
  assert.equal(N.MasterItems319.state(g).wallet,450);
  assert.equal(g.environment156,env);
  assert.equal(N.Energy316.mission(g),'privateAirstrip');
  assert.equal(context.EnvironmentController162.enroll(g).outdoor,true);
  assert.equal(g.privateAirstrip.fromJet,true);
  assert.equal(g.transition,null);
  if(hero==='forest')assert(Math.abs(g.gunner125.x-p.x)<100);
 }
});
test('Walk runway, apron and gate in order without entering the optional hangar',()=>{
 const g=new N.Brawler();A.start(g);
 g.ai=()=>{};g.tryGrab=()=>false;
 assert(!A.portals(g).find(q=>q.to==='apron').open);
 cleared(g);cross(g,'apron');
 assert(A.portals(g).find(q=>q.to==='hangar').open);
 assert(!A.portals(g).find(q=>q.to==='gate').open);
 cleared(g);cross(g,'gate');
 assert.deepEqual(Array.from(g.privateAirstrip.visited),['runway','apron','gate']);
 const gate=A.portals(g).find(q=>q.to==='exit');
 position(g,gate.x);
 run(g,3,{right:true});assert.equal(g.privateAirstrip.completed,false);
 cleared(g);
 const p=g.player;p.jump=.4;
 assert.equal(A.walkThrough(g,'exit'),false);
 p.jump=0;
 run(g,1);run(g,3,{right:true});
 assert.equal(g.privateAirstrip.completed,true);
 assert(A.status(g).includes('EXIT CHECKPOINT REACHED'));
 assert.equal(N.City334.state(g).completed.privateAirstrip,true);
 assert.equal(A.walkThrough(g,'exit'),false);
 assert.equal(g.syndicateBase,null);
});
test('Optional maintenance hangar is indoors and does not reset room loot or threats',()=>{
 const g=new N.Brawler();A.start(g,'apron');
 g.ai=()=>{};g.tryGrab=()=>false;
 run(g,35);
 const [actor]=g.enemies;
 assert(actor?.hp>0);
 actor.hp-=17;
 cross(g,'hangar');
 assert.equal(context.EnvironmentController162.enroll(g).outdoor,false);
 const loot=g.items[0];
 assert.equal(loot.id,'airstrip-hangar-health');
 loot.gone=true;
 cross(g,'apron');
 assert.equal(g.enemies[0],actor);
 assert.equal(actor.hp,actor.maxHp-17);
 cross(g,'hangar');
 assert.equal(g.items.length,0,'collected supplies do not respawn');
});
test('All four airstrip scenes are discoverable through the existing Downtown picker',()=>{
 const g=new N.Brawler();
 for(const d of Object.values(A.levels)){
  const entry=context.NeonScenes71.scenes.find(s=>s.id===d.id);
  assert(entry);
  assert(A.sceneEntry(entry.id));
  assert(context.NeonScenes71.start(g,d.id));
  assert.equal(g.privateAirstrip.fromJet,false);
  assert.equal(g.zoneDefinition.id,d.id);
  assert.equal(context.EnvironmentController162.enroll(g).issues.length,0);
  run(g,34);
  assert(g.enemies.length);
 }
 assert(context.NeonScenes71.start(g,'syndicate-base-checkpoint'));
 assert(N.SyndicateBase.active(g));
 assert(!A.active(g));
});
test('The phone City Map passes its active mission and preview state to the regional renderer',()=>{
 const g=new N.Brawler();A.start(g,'runway');
 const manifest=require('../artwork/assets/city-map/manifest.json');
 const doc={createElement(){return {};},head:{append(){}}};
 const applications=new Map();
 const globals={NeonCombat:N,PhoneUI323:{register(id,view){applications.set(id,view);}},HomeUI327:{mount(){}},document:doc,
  CityMapView:{mount(host,{game,preview}){host.location=context.CityMap.location(manifest,game,preview);}}};
 vm.runInNewContext(fs.readFileSync('dist/messages-ui335.js','utf8'),globals);
 globals.HomeUI327.mount();
 const host={};
 applications.get('map')(host,{game:g});
 assert.equal(host.location.landmark.id,'private-airstrip');
 assert.equal(host.location.landmark.region,'obsidian-ridge');
 N.SyndicateBase.start(g);
 applications.get('map')(host,{game:g});
 assert.equal(host.location.landmark.id,'syndicate-base');
 applications.get('map')(host,{game:g,preview:true});
 assert.equal(host.location,null);
});
test('Syndicate Base routing keeps the scene picker receiver for pre-existing scenes',()=>{
 const fixture=require('./enemy-rework-runtime.cjs')();
 const scenes=fixture.context.NeonScenes71;
 const start=scenes.start;
 let delegated;
 scenes.start=function(g,id){
  assert.equal(this,scenes);
  delegated=id;
  return start.call(this,g,id);
 };
 vm.runInContext(fs.readFileSync('dist/syndicate-base.js','utf8'),fixture.context);
 const g=new fixture.N.Brawler();
 assert(scenes.start(g,'airport-private-jet'));
 assert.equal(delegated,'airport-private-jet');
 assert.equal(fixture.N.Airport309.section(g),fixture.N.Airport309.jet);
});
test('Holding forward can continue down the main route after leaving the arrival area',()=>{
 const g=new N.Brawler();A.start(g,'runway');
 g.ai=()=>{};g.tryGrab=()=>false;
 cleared(g);cross(g,'apron');
 assert.equal(g.privateAirstrip.armed,false);
 cleared(g);
 position(g,A.portals(g).find(q=>q.to==='gate').x);
 run(g,50,{right:true});
 assert.equal(A.level(g).key,'gate');
});
