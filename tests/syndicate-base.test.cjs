'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const B=N.SyndicateBase;
const tick=(g,n,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
function point(g,q){
 g.camera=N.clamp(q.x-430,0,B.level(g).end-960);
 Object.assign(g.player,{x:q.x,prevX:q.x,y:457,prevY:457});
}
function visit(g,to){
 const portal=B.portalList(g).find(p=>p.to===to);
 assert(portal,to);
 point(g,portal);
 tick(g,1);
 tick(g,45,{up:true});
 assert.equal(B.level(g).key,to);
 assert.equal(g.transition,null);
}
function make(key,hero='reina'){
 const g=new N.Brawler();
 g.selectHero(hero);
 assert(B.start(g,key));
 return g;
}
function resolveEncounter(g){
 for(let i=0;i<650&&g.enemiesRemaining;i++){
  tick(g,1);
  for(const e of g.enemies)if(e.hp>0){
   g.unlink(e);
   e.hp=0;e.down=0;e.flight=null;e.act=null;e.landed=true;
  }
 }
 tick(g,2);
 assert.equal(g.pending.length,0);
 assert.equal(g.zoneClear,true);
}
test('Native scene picker can start the full compound for every hero',()=>{
 for(const hero of Object.keys(N.HEROES)){
  const g=new N.Brawler();
  g.selectHero(hero);
  assert(context.NeonScenes71.start(g,'syndicate-base-checkpoint'));
  assert.equal(g.player.type,hero);
  assert.equal(g.zoneDefinition.id,'syndicate-base-checkpoint');
  assert.equal(N.Energy316.mission(g),'syndicateBase');
  const env=context.EnvironmentController162.enroll(g);
  assert.equal(env.outdoor,true);
  assert.equal(env.template,true);
  assert.equal(env.issues.length,0);
  tick(g,30);
  assert(g.enemies.length);
  assert(g.bounds.max<2000);
 }
});
test('All 18 areas are reachable with reversible links and working alternate access',()=>{
 const g=make('checkpoint');
 g.ai=()=>{};
 g.tryGrab=()=>false;
 const seen=new Set();
 const walk=()=>{
  const here=B.level(g).key;
  seen.add(here);
  for(const p of B.portalList(g)){
   if(seen.has(p.to))continue;
   visit(g,p.to);
   walk();
   visit(g,here);
  }
 };
 walk();
 assert.equal(seen.size,18);
 assert.equal(g.syndicateBase.visited.length,18);
 assert.equal(B.level(g).key,'checkpoint');
 assert.deepEqual([...B.doors.tunnels.map(q=>q.to)].sort(),['brig','checkpoint','helipad','lab','power','warehouse']);
 assert.equal(B.doors.warehouse.find(q=>q.to==='mezzanine').mode,'stairs');
 assert.equal(g.lockedBattle,null);
});
test('Doors can be locked by a later story rule without trapping the current room',()=>{
 const g=make('checkpoint');
 const door=B.portalList(g).find(q=>q.to==='tunnels');
 point(g,door);
 assert(B.setAccess(g,'tunnels',{open:false,message:'Requires a future keycard'}));
 assert.equal(B.travel(g,'tunnels'),false);
 assert.equal(B.status(g),'Requires a future keycard');
 assert(B.setAccess(g,'tunnels',{open:true}));
 assert(B.travel(g,'tunnels'));
 tick(g,45,{up:true});
 assert.equal(B.level(g).key,'tunnels');
 assert.equal(context.EnvironmentController162.enroll(g).outdoor,false);
 tick(g,70,{up:true});
 assert.equal(B.level(g).key,'tunnels','holding Up cannot bounce back through the same door');
});
test('Open doors remain usable during an encounter and room state survives revisits',()=>{
 const g=make('warehouse','forest');
 tick(g,56);
 const [enemy]=g.enemies,props=g.props,items=g.items,drops=g.weaponDrops248;
 assert(enemy.hp>0);
 enemy.hp-=24;enemy.weapon=null;enemy.disarmed=true;
 props[0].hp=0;
 const cache=B.interactions.warehouse;
 point(g,cache);
 assert(B.interact(g));
 assert.equal(items[0].kind,'money');
 const entrance=B.portalList(g).find(q=>q.to==='tunnels');
 point(g,{x:entrance.x+200});
 assert.equal(B.travel(g,'tunnels'),false,'doors require proximity');
 visit(g,'tunnels');
 visit(g,'warehouse');
 assert.equal(g.enemies[0],enemy);
 assert.equal(enemy.hp,enemy.maxHp-24);
 assert.equal(enemy.disarmed,true);
 assert.equal(g.props,props);
 assert.equal(g.props[0].hp,0);
 assert.equal(g.items[0],items[0]);
 assert.deepEqual(g.weaponDrops248,drops);
 point(g,cache);
 assert.equal(B.interact(g),false,'a used cache does not respawn');
 assert.equal(items.length,1);
 assert(Math.abs(g.gunner125.x-g.player.x)<1000);
});
test('Alarm interaction persists and suppresses the perimeter reinforcement',()=>{
 const live=make('checkpoint');
 point(live,{x:1150});
 live.player.y=live.player.prevY=496;
 tick(live,2);
 assert.equal(live.syndicateBase.perimeterCalled,true);
 assert.equal(live.pending.length,6);
 const g=make('checkpoint');
 point(g,B.interactions.checkpoint);
 assert(B.interact(g));
 assert.equal(B.interact(g),false);
 visit(g,'yard');
 visit(g,'checkpoint');
 assert.equal(g.syndicateBase.alarm,false);
 point(g,{x:1150});
 g.player.y=g.player.prevY=496;
 tick(g,2);
 assert.equal(g.syndicateBase.perimeterCalled,undefined);
});
test('Planned encounters cover every current regular enemy and all four named mini-bosses',()=>{
 const covered=new Map();
 for(const d of Object.values(B.levels)){
  if(B.fieldRooms[d.key])continue;
  const g=make(d.key);
  resolveEncounter(g);
  for(const e of g.enemies)covered.set(e.baseEncounter,e);
  assert(!g.won&&g.playing,'an area clear does not finish the mission');
 }
 for(const row of N.Adaptive222.catalog.values()){
  if(!row.boss&&!row.scriptedOnly)assert(covered.has(row.id),row.id);
 }
 for(const [id,name] of [['bouncer','Brick'],['security','Otis'],['dorian','Dorian'],['dirk','Dirk'],['gus','Gus']]){
  assert.equal(covered.get(id)?.name,name);
 }
 assert.equal(covered.get('aidan').aidanVariant221,'regular');
 assert.equal(covered.get('nora').labWorker166,true);
 assert.equal(covered.get('ethan').labWorker166,true);
});
test('Former bosses appear through independent review entries and have no progression gate',()=>{
 for(const [id,r] of Object.entries(B.reviews)){
  const g=new N.Brawler();
  assert(context.NeonScenes71.start(g,id));
  tick(g,31);
  assert.equal(g.enemies[0].baseEncounter,r.enemy);
  assert.equal(g.enemies[0].name,r.title);
  assert.equal(B.portalList(g).length,0);
  resolveEncounter(g);
  assert.equal(g.won,false);
 }
});
test('Machinery warns first, only damages once per cycle, and can be bypassed in depth',()=>{
 const g=make('power'),q=B.hazards.power[0];
 g.pending=[];
 g.player.inv=0;
 point(g,{x:q.x});
 const initial=g.player.hp;
 g.time=q.period-q.x*.002+.25;
 tick(g,4);
 assert.equal(B.phase(g,q).warn,true);
 assert.equal(g.player.hp,initial);
 Object.assign(g.player,{y:q.y,prevY:q.y});
 g.time=q.period-q.x*.002+q.warning+.08;
 tick(g,6);
 assert.equal(B.phase(g,q).live,true);
 assert.equal(g.player.hp,initial-q.damage);
});
test('Leaving for another campaign scene clears the base and base-only route hooks',()=>{
 const g=make('checkpoint');
 tick(g,20);
 assert(context.NeonScenes71.start(g,'restaurant'));
 assert(!B.active(g));
 assert.equal(g.syndicateBase,null);
 assert.equal(N.Energy316.mission(g),'downtown');
});
test('An open doorway gets priority over a proximity grab on the Up input',()=>{
 const g=make('checkpoint');
 const door=B.portalList(g).find(p=>p.to==='yard');
 point(g,door);
 g.tick(1/60,{});
 const e=g.spawnFinancialEnemy('thug',g.player.y,g.player.x+25);
 g.player.dir=1;e.dir=-1;e.cd=9;
 g.tick(1/60,{up:true});
 assert.equal(g.transition?.to,'yard');
 assert.equal(g.player.hold,null);
});
