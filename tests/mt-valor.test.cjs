'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const M=N.MtValor,R=N.ValorFacility;
const F=1/60;
function ticks(g,n,input={}){for(let i=0;i<n;i++)g.tick(F,input);}
function make(key,hero='reina'){
 const g=new N.Brawler();g.selectHero(hero);
 assert(M.start(g,key));
 return g;
}
function position(g,x,y=470){
 g.camera=N.clamp(x-470,0,M.level(g).end-960);
 Object.assign(g.player,{x,prevX:x,y,prevY:y});
}
function settle(g){
 for(let i=0;i<330&&(g.enemiesRemaining||!g.zoneClear);i++){
  ticks(g,1);
  for(const e of g.enemies)if(e.hp>0){g.unlink(e);e.hp=0;e.down=0;e.landed=true;e.flight=null;e.act=null;}
 }
 assert.equal(g.pending.length,0);
 assert.equal(g.zoneClear,true);
}
function visit(g,to){
 const q=M.doors(g).find(q=>q.to===to);
 assert(q?.open,to);
 position(g,q.x);
 ticks(g,2);
 const input=q.dir===0?'up':q.dir>0?'right':'left';
 ticks(g,1,{[input]:true});
 assert.equal(g.transition?.to,to);
 ticks(g,112,{[input]:true});
 if(to==='laboratory'){
  assert(R.active(g));
  assert.equal(g.valorFacility.room,'lobby');
 }else assert.equal(M.level(g).key,to);
 assert.equal(g.transition,null);
}
test('Main route starts at the base and alternates direction through three climbs to the summit',()=>{
 const g=new N.Brawler();
 assert(context.NeonScenes71.start(g,'mt-valor-foothills'));
 assert.deepEqual(Array.from(M.trail),['foothills','overlook','upper','summit']);
 assert.deepEqual(Array.from(M.trail,k=>M.levels[k].direction),[1,-1,1,-1]);
 g.ai=()=>{};
 for(let i=1;i<M.trail.length;i++){
  const here=M.level(g),to=M.trail[i];
  assert.equal(M.doors(g).find(q=>q.to===to).open,false);
  settle(g);
  const marker=M.doors(g).find(q=>q.to===to);
  position(g,marker.x);ticks(g,2);
  ticks(g,1,{[marker.dir>0?'right':'left']:true});
  assert.equal(g.transition.grade,1);
  ticks(g,23);
  const x=g.player.x,y=g.player.y;
  ticks(g,26);
  assert((g.player.x-x)*here.direction<0,'the climber doubles back');
  assert(g.player.y<y,'the climb rises while reversing');
  ticks(g,66);
  assert.equal(M.level(g).key,to);
  assert.equal(g.player.dir,-here.direction);
 }
 assert.equal(context.EnvironmentController162.enroll(g).outdoor,true);
 assert.equal(N.Energy316.mission(g),'mtValor');
 assert.equal(g.mtValor.completed,false);
});
test('Optional caves use separate indoor profiles and preserve cache state and item identity',()=>{
 for(const [parent,key,loot] of [['overlook','creek-cave',['healthPack','money']],['upper','crystal-cave',['energyCanister','jewelry']]]){
  const g=make(parent,'forest');
  g.ai=()=>{};
  visit(g,key);
  assert.equal(context.EnvironmentController162.enroll(g).outdoor,false);
  assert(!M.search(g),'must approach the cache');
  position(g,M.cacheX);ticks(g,2);ticks(g,1,{up:true});
  assert.deepEqual(Array.from(g.items,i=>i.kind),loot);
  const [item]=g.items;
  item.gone=true;
  visit(g,parent);visit(g,key);
  assert.deepEqual(Array.from(g.items,i=>i.kind),[loot[1]]);
  position(g,M.cacheX);
  assert.equal(M.search(g),false);
  assert(Math.abs(g.gunner125.x-g.player.x)<900);
 }
});
test('The summit entrance is gated by patrol and reaches the research facility lobby',()=>{
 const g=make('summit');g.ai=()=>{};
 const door=M.doors(g).find(q=>q.to==='laboratory');
 position(g,door.x);
 assert.equal(M.turn(g,'laboratory'),false);
 const p=g.player,weather=g.environment156;
 settle(g);
 visit(g,'laboratory');
 assert.equal(g.valorFacility.exterior.mtValor.completed,true);
 assert.equal(N.City334.state(g).completed.mtValor,true);
 assert(R.current(g).doors.some(q=>q.to==='summit'));
 assert.equal(g.player,p);
 assert.equal(g.environment156,weather);
 assert.equal(context.EnvironmentController162.enroll(g).outdoor,false);
});
test('A later authored boss can guard the summit without hardcoding a boss today',()=>{
 M.configureSummitGuard({title:'QA guard',spawn(g,x,y){return g.spawnFinancialEnemy('enforcer',y,x);}});
 try{
  const g=make('summit');g.ai=()=>{};
  assert.equal(g.mtValor.guard.title,'QA guard');
  assert.match(M.status(g),/Defeat QA guard/);
  settle(g);
  assert.equal(g.enemies.at(-1).type,'enforcer');
  visit(g,'laboratory');
 }finally{M.configureSummitGuard(null);}
 const g=make('summit');
 assert.equal(g.mtValor.guard,null);
 assert.match(M.status(g),/summit patrol/);
});
test('Six elevator stops, sixteen unique rooms, and facility state survive a round trip',()=>{
 const g=make('summit','orion');
 g.ai=()=>{};
 settle(g);
 const summit=g.mtValor;
 visit(g,'laboratory');
 function interact(spot){
  Object.assign(g.player,{x:spot.x,prevX:spot.x,y:474,prevY:474});
  ticks(g,3);
  ticks(g,3,{up:true});
  ticks(g,3);
 }
 function door(key){
  const q=R.current(g).doors.find(d=>d.to===key);
  assert(q,key);
  interact(q);
  ticks(g,56);
  if(key==='summit')assert.equal(M.level(g).key,key);
  else assert.equal(g.valorFacility.room,key);
 }
 function floor(n){
  const room=R.current(g);
  interact(room.lift);
  const menu=g.valorFacility.menu;
  assert(menu);
  for(let i=0;i<Math.abs(n-room.floor);i++){
   ticks(g,3,{[n>room.floor?'down':'up']:true});
   ticks(g,3);
  }
  assert.equal(menu.selected,n);
  g.attackInput(true,{});
  g.attackInput(false,{});
  ticks(g,79);
  assert.equal(R.current(g).floor,n);
  assert.equal(context.EnvironmentController162.enroll(g).outdoor,false);
 }
 const control=()=>interact(R.current(g).control);
 door('security');settle(g);control();
 assert(R.world(g).alarm);
 door('lobby');floor(1);door('cafeteria');
 g.player.hp=60;control();control();
 assert.equal(g.player.hp,85,'food cabinet can be used only once');
 door('commons');door('quarters');control();door('commons');
 floor(2);door('drug-lab');settle(g);control();door('pharma-lift');
 door('vivarium');control();door('pharma-lift');
 floor(3);
 interact(R.current(g).doors.find(d=>d.to==='procedure'));
 assert.match(R.status(g),/Door sealed/);
 control();
 door('quarantine');settle(g);control();door('sterilization');
 door('procedure');control();
 assert.match(R.status(g),/Subject escaped before the procedure was complete/);
 door('robotics');settle(g);control();door('procedure');door('sterilization');
 floor(4);door('servers');settle(g);control();door('data-lift');
 floor(5);door('power');settle(g);control();
 assert.equal(R.world(g).power,'auxiliary');
 const save=g.saveEnvironment156();
 assert.equal(Object.keys(save.valorFacilityWorld.visits).length,16);
 g.valorFacilityWorld=null;g.loadEnvironment156(save);
 assert.equal(R.world(g).power,'auxiliary');
 assert(R.world(g).airlock&&R.world(g).alarm&&R.world(g).records.orion);
 door('utility-lift');floor(0);door('security');
 assert(g.zoneClear&&g.pending.length===0,'cleared encounter stays cleared');
 control();assert(!R.world(g).alarm);
 control();assert(!R.world(g).airlock,'a new security alert locks clinical doors again');
 door('lobby');door('summit');
 assert.equal(g.mtValor,summit);
 assert.equal(g.player.type,'orion');
 visit(g,'laboratory');
 assert(R.world(g).records.orion);
 assert.equal(R.world(g).power,'auxiliary');
});
test('Regular scene restart and existing airport/base starts leave Mt. Valor cleanly',()=>{
 for(const hero of Object.keys(N.HEROES)){
  const g=make('foothills',hero);
  assert.equal(g.player.type,hero);
  ticks(g,45);
  assert.equal(g.enemies.length,1);
 }
 const g=make('upper');
 assert(context.NeonScenes71.start(g,'airport-private-jet'));
 assert(!M.active(g));
 assert.equal(N.Airport309.section(g),N.Airport309.jet);
 assert(context.NeonScenes71.start(g,'syndicate-base-checkpoint'));
 assert(N.SyndicateBase.active(g));
});
