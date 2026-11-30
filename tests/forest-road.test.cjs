'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {execFileSync}=require('node:child_process');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const F=N.ForestRoad,A=N.PrivateAirstrip;
const run=(g,n,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
function position(g,x,y=478){
 g.camera=N.clamp(x-395,0,g.zoneDefinition.end-960);
 Object.assign(g.player,{x,prevX:x,y,prevY:y,inv:20});
}

test('The scene picker and outdoor registry use all seven sections from the placement manifest',()=>{
 execFileSync(process.execPath,['tools/forest-road/sync-layout.cjs','--check']);
 const g=new N.Brawler();
 assert.equal(Object.keys(F.levels).length,7);
 for(const d of Object.values(F.levels)){
  assert(context.NeonScenes71.start(g,d.id));
  assert.equal(g.zoneDefinition.id,d.id);
  assert.equal(g.player.x,d.arrival[0]);
  assert.equal(g.player.y,d.arrival[1]);
  assert(d.arrival[0]>d.encounter.triggerX&&d.encounter.triggerX>d.exit[2]);
  assert.equal(g.player.dir,-1);
  assert.equal(N.Energy316.mission(g),'forestRoad');
  assert.equal(context.EnvironmentController162.enroll(g).outdoor,true);
 }
});

test('The Airstrip gate and Forest Road route preserve campaign state through the Base checkpoint',()=>{
 const g=new N.Brawler();
 g.selectHero('jack');
 A.start(g,'gate');
 const gate=A.portals(g).find(p=>p.to==='exit');
 position(g,gate.x);
 assert.equal(A.walkThrough(g,'exit'),false);
 Object.assign(g,{enemies:[],pending:[],encounter222:null,lockedBattle:null,zoneClear:true});
 const hero=g.player,env=g.environment156,wallet=N.MasterItems319.state(g);
 wallet.wallet=980;
 N.Weapons248.equip(g,'pipe');
 const held=hero.heldWeapon248;
 assert(held);
 assert(A.walkThrough(g,'exit'));
 run(g,46);
 assert(F.active(g));
 assert.equal(F.level(g).key,'entrance');
 assert.equal(N.City334.state(g).completed.privateAirstrip,true);
 g.ai=()=>{};
 g.tryGrab=()=>false;
 for(const d of Object.values(F.levels)){
  assert.equal(F.level(g).id,d.id);
  assert.equal(g.player,hero);
  assert.equal(g.player.heldWeapon248,held);
  assert.equal(g.environment156,env);
  assert.equal(N.MasterItems319.state(g).wallet,980);
  if(d.encounter.waves.length){
   position(g,d.exit[2]-7);
   run(g,2,{left:true});
   assert.equal(g.transition,null,'an uncleared section cannot be skipped');
  }
  position(g,d.encounter.triggerX-4);
  if(!d.encounter.waves.length)run(g,1);
  for(const wave of d.encounter.waves){
   run(g,90);
   assert.deepEqual(Array.from(g.enemies.filter(e=>e.hp>0),e=>e.type),Array.from(wave),d.id);
   g.enemies=[];
   run(g,1);
  }
  assert.equal(g.zoneClear,true,d.id);
  position(g,d.exit[2]-7);
  run(g,46,{left:true});
  assert.equal(g.transition,null);
 }
 assert(N.SyndicateBase.active(g));
 assert(!F.active(g));
 assert.equal(g.syndicateBase.from,'forest-road');
 assert.equal(N.City334.state(g).completed.forestRoad,true);
 assert.equal(g.player,hero);
 assert.equal(g.player.heldWeapon248,held);
 assert.equal(g.environment156,env);
 assert.equal(N.MasterItems319.state(g).wallet,980);
});

test('The fallen tree blocks ground travel and the branch is a normal physical pickup',()=>{
 const g=new N.Brawler();
 F.start(g,'rockslide-bend');
 const d=F.level(g),[tree]=d.obstacles;
 const [left,top,right,bottom]=tree.rect;
 position(g,left-5,(top+bottom)/2);
 g.player.x=(left+right)/2;
 g.resolveFurniture(g.player,1/60);
 assert.equal(g.player.x,left);
 const branch=g.weaponDrops248.find(w=>w.id==='fallen-branch-pickup');
 assert(branch);
 assert.equal(branch.weapon,'stick');
});

function eventLevel(key){
 const g=new N.Brawler();
 assert(F.start(g,key));
 g.ai=()=>{};
 g.tryGrab=()=>false;
 const d=F.level(g),s=g.forestRoad.events;
 g.forestRoad.wave=d.encounter.waves.length;
 g.zoneClear=true;
 return {g,d,s,p:g.player};
}

test('The passing car warns, respects obstacles and the refuge, and hits each lane occupant once',()=>{
 const {g,d,s,p}=eventLevel('abandoned-vehicles');
 const [from,to]=d.traffic.route;
 assert(from[0]<0&&to[0]>d.end&&from[1]===to[1]);
 for(const o of d.obstacles)assert(o.rect[3]<d.traffic.collisionBand[0]);
 position(g,490,d.traffic.safeBand[0]);
 p.inv=0;
 const hits=[];
 const damage=g.damage.bind(g);
 g.damage=(e,n,...opts)=>{hits.push(e.id);return damage(e,n,...opts);};
 const e=N.Prison224.spawnEnemy(g,'thug',from[1],550);
 const b=N.Prison224.spawnEnemy(g,'biker',from[1],625);
 Object.assign(e,{inv:0,wakeInv:0});
 Object.assign(b,{inv:0,wakeInv:0,jump:7});
 run(g,1);
 assert.equal(s.traffic.phase,'warning');
 assert.match(F.status(g),/ONCOMING CAR/);
 const time=s.traffic.t;
 // A live synchronized action defers the warning countdown.
 p.pairVisual={kind:'qa'};
 F.events.tick(g,d,.5);
 assert.equal(s.traffic.t,time);
 p.pairVisual=null;
 run(g,90);
 assert.equal(s.traffic.phase,'warning');
 assert.deepEqual(hits,[]);
 run(g,145);
 assert.equal(s.traffic.phase,'moving');
 assert.deepEqual(hits,[e.id]);
 assert(e.hp<e.maxHp);
 assert.equal(b.hp,b.maxHp);
 assert.equal(p.hp,p.maxHp);
 run(g,470);
 assert.equal(s.traffic.phase,'done');
 assert.equal(s.traffic.passes,1);
 assert.deepEqual(hits,[e.id]);
});

test('A grounded player in the moving traffic lane takes a native knockdown',()=>{
 const {g,d,s,p}=eventLevel('abandoned-vehicles');
 position(g,550,d.traffic.route[0][1]);
 p.inv=0;
 run(g,1);
 assert.equal(s.traffic.phase,'warning');
 const hp=p.hp;
 run(g,175);
 assert.equal(p.hp,hp);
 run(g,20);
 assert.equal(p.hp,hp-18);
 assert(p.down);
 run(g,180);
 assert.equal(p.hp,hp-18);
});

test('Rockfall shows its footprint before impact, excludes airborne and paired fighters, and shares a cooldown',()=>{
 const {g,d,s,p}=eventLevel('rockslide-bend');
 const [first,second]=d.rockfall.impactRects;
 position(g,first[0]+30,d.rockfall.safeBand[0]);
 p.inv=0;
 const e=N.Prison224.spawnEnemy(g,'thug',first[1]+10,first[0]+45);
 Object.assign(e,{inv:0,wakeInv:0});
 const airborne=N.Prison224.spawnEnemy(g,'thug',first[1]+10,first[0]+50);
 Object.assign(airborne,{inv:0,wakeInv:0,jump:7});
 const protectedEnemy=N.Prison224.spawnEnemy(g,'biker',first[1]+10,first[0]+55);
 Object.assign(protectedEnemy,{inv:0,wakeInv:0});
 run(g,1);
 assert.equal(s.rockfall.phase,'warning');
 assert.equal(s.rockfall.rect,first);
 assert.match(F.status(g),/FALLING ROCKS/);
 run(g,75);
 assert.equal(s.rockfall.phase,'warning');
 assert.equal(e.hp,e.maxHp);
 run(g,12);
 assert.equal(s.rockfall.phase,'falling');
 assert.equal(e.hp,e.maxHp);
 protectedEnemy.pairVisual={kind:'qa'};
 for(let i=0;i<34;i++)F.events.tick(g,d,1/60);
 protectedEnemy.pairVisual=null;
 assert.equal(s.rockfall.phase,'landing');
 assert.equal(protectedEnemy.hp,protectedEnemy.maxHp);
 assert.equal(airborne.hp,airborne.maxHp);
 assert(e.hp<e.maxHp);
 assert.equal(p.hp,p.maxHp);
 position(g,second[0]+20,second[1]+10);
 p.inv=0;
 for(let i=0;i<24;i++)F.events.tick(g,d,1/60);
 assert.equal(s.rockfall.phase,'waiting');
 assert(g.time<s.rockfall.readyAt);
 F.events.tick(g,d,1/60);
 assert.equal(s.rockfall.phase,'waiting');
 g.time=s.rockfall.readyAt;
 F.events.tick(g,d,1/60);
 assert.equal(s.rockfall.rect,second);
 assert.equal(s.rockfall.phase,'warning');
 for(let i=0;i<123;i++)F.events.tick(g,d,1/60);
 assert(p.hp<p.maxHp);
 assert.equal(s.rockfall.phase,'landing');
});

test('Wildlife stays idle off the fighting lane and scatters once after the appropriate stimulus',()=>{
 for(const [key,kind] of [['entrance','birds'],['ranger-station','squirrel'],['overlook','deer']]){
  const {g,d,s,p}=eventLevel(key),[animal]=s.wildlife,[x,y]=animal.anchor;
  assert.equal(animal.kind,kind);
  assert(y<d.ground[1]);
  F.events.tick(g,d,.1);
  assert.equal(animal.age,null);
  position(g,x-24);
  if(kind==='birds'){
   F.events.tick(g,d,.1);
   assert.equal(animal.age,null,'birds react to combat rather than plain traversal');
   p.act={name:'combo'};
  }
  F.events.tick(g,d,.1);
  assert.equal(animal.age,0);
  for(let i=0;i<180;i++)F.events.tick(g,d,1/60);
  assert.equal(animal.age,2.5);
  assert.equal(g.enemies.length,0);
 }
});

test('Roadside weapons use the shared checkpoint, charge and duplicate-prevention rules',()=>{
 const {g}=eventLevel('ranger-station');
 N.Weapons248.newRun(g,8192);
 assert.equal(N.Weapons248.area(g),'forestRoad');
 const prop=g.props.find(q=>q.id==='equipment-crate');
 g.revealFurniture(prop);
 g.revealFurniture(prop);
 const pipe=g.weaponDrops248.find(w=>w.id==='equipment-crate-weapon');
 assert(pipe&&pipe.uses===5);
 assert.equal(g.weaponDrops248.filter(w=>w.id===pipe.id).length,1);
 assert(N.Weapons248.equip(g,pipe));
 pipe.uses=3;
 g.knockDown(g.player,-1,1);
 assert(g.weaponDrops248.includes(pipe));
 const journal=JSON.parse(JSON.stringify(g.saveEnvironment156()));
 const resumed=new N.Brawler();
 F.start(resumed,'ranger-station');
 resumed.loadEnvironment156(journal);
 const recovered=resumed.weaponDrops248.find(w=>w.id===pipe.id);
 assert(recovered);
 assert.equal(recovered.uses,3);
 assert.equal(recovered.area,'forestRoad');
 assert(N.Weapons248.equip(resumed,recovered));
 assert.equal(resumed.player.heldWeapon248.uses,3);
});

test('Every authored wave uses the live Director, stays within its budget and settles before the gate opens',()=>{
 const D=N.Director148,A=N.Adaptive222;
 for(const d of Object.values(F.levels)){
  const g=new N.Brawler();
  g.selectHero('jack');
  F.start(g,d.key);
  assert(N.Audit135.enabled(g));
  assert.equal(A.config(g).maxLiving,2);
  position(g,d.encounter.triggerX-5,488);
  if(!d.encounter.waves.length)run(g,1);
  for(const wave of d.encounter.waves){
   run(g,95);
   const living=g.enemies.filter(e=>e.hp>0);
   assert.deepEqual(Array.from(living,e=>e.type),Array.from(wave),d.id);
   assert(living.every(e=>!e.prisonEnemy224));
   assert(living.every(e=>A.story(g).unlocked.has(e.type)));
   assert.equal(g.zoneClear,false);
   const front=living[0];
   position(g,front.x+67,front.y);
   let admissions=0;
   for(let i=0;i<215;i++){
    run(g,1);
    const pressure=D.pressure(g);
    admissions+=pressure.rows.length;
    assert(pressure.rows.length<=D.config.maxAttackers,d.id);
    assert(pressure.reserved<=pressure.cap+1e-8,d.id);
    assert(A.composition(g).actors.length<=2,d.id);
    assert(A.composition(g).strong<=1,d.id);
   }
   assert(admissions>0,d.id+' must show at least one actual attack commitment');
   for(const e of living){
    if(e.hp<=0)continue;
    e.inv=0;e.wakeInv=0;
    g.damage(e,e.hp+20,1,true,{force:true,stageHazard:true});
    assert.equal(e.hp,0,d.id);
   }
   assert.equal(g.zoneClear,false);
   run(g,3);
   assert.equal(g.zoneClear,false,'the defeat animation must settle before progression');
  }
  run(g,150);
  assert(g.zoneClear,d.id);
  assert(N.City334.state(g).receipts['checkpoint:forest-road-clear-'+d.key]);
  position(g,d.exit[2]-7);
  run(g,3,{left:true});
  assert(g.transition?.forestRoad,d.id);
 }
});

test('Enemies detour around a blocked shoulder without sliding during committed attacks',()=>{
 const {g,d}=eventLevel('abandoned-vehicles');
 const [left,top,right,bottom]=d.obstacles[0].rect;
 const enemy=N.Adaptive222.spawnEnemy(g,'thug',top+8,left-10);
 for(let i=0;i<20&&enemy.y<=bottom;i++){
  g.time+=1/60;
  enemy.prevX=left;enemy.x=left+2;
  g.resolveFurniture(enemy,1/60);
  assert.equal(enemy.x,left);
 }
 assert(enemy.y>bottom);
 enemy.prevX=left;enemy.x=left+2;enemy.y=top+8;
 g.resolveFurniture(enemy,1/60);
 assert(enemy.y>=top+8);
 enemy.prevX=right;enemy.x=right-2;enemy.y=top+8;
 enemy.act={name:'combo'};
 g.resolveFurniture(enemy,1/60);
 assert.equal(enemy.x,right);
 assert.equal(enemy.y,top+8);
});

test('A roadside hazard yields to an imminent native commitment and preserves the recovery window',()=>{
 const {g,d,s,p}=eventLevel('rockslide-bend');
 const rect=d.rockfall.impactRects[0],[left,top]=rect;
 position(g,left+50,top+8);
 p.inv=0;
 const enemy=N.Adaptive222.spawnEnemy(g,'thug',p.y,p.x+60);
 enemy.inv=0;enemy.cd=0;
 g.enemyAct(enemy,'punch',.6,.24,{damage:10,reach:90});
 assert(N.Director148.pressure(g).rows.some(row=>row.enemy===enemy));
 const rock=s.rockfall;
 Object.assign(rock,{phase:'falling',rect,t:F.events.fallTime});
 F.events.tick(g,d,1/60);
 assert.equal(p.hp,p.maxHp);
 assert(enemy.hp<enemy.maxHp);
 enemy.act=null;
 Object.assign(rock,{phase:'falling',rect,t:F.events.fallTime});
 F.events.tick(g,d,1/60);
 assert(p.hp<p.maxHp);
 assert(N.Audit135.init(g).responseAt>=g.time+N.Director148.config.impactGap);
});

test('The native enemy AI can pursue the player around a roadside wreck',()=>{
 const g=new N.Brawler();
 F.start(g,'abandoned-vehicles');
 const d=F.level(g),[left,top,right,bottom]=d.obstacles[0].rect;
 Object.assign(g.forestRoad,{wave:0});
 position(g,left-290,bottom+17);
 const e=N.Adaptive222.spawnEnemy(g,'thug',top+8,right+24);
 let escaped=false;
 for(let i=0;i<540;i++){
  run(g,1);
  if(e.y>bottom&&e.x<right-35)escaped=true;
  if(e.x<left&&Math.abs(e.x-g.player.x)<95)break;
 }
 assert(escaped,'the pursuer must enter the open lane instead of pinning against the wreck');
 assert(e.x<left,`the pursuer must reach the far side (${e.x}, ${e.y}, ${g.player.x}, ${g.player.y}, ${e.act?.name}, ${g.zoneClear})`);
});

test('The diagnostic Director encounter toggle leaves authored waves playable',()=>{
 const g=new N.Brawler();
 F.start(g);
 g.encounters222Enabled=false;
 position(g,F.level(g).encounter.triggerX-5);
 run(g,95);
 assert.deepEqual(Array.from(g.enemies,e=>e.type),['thug','knifeThug']);
 assert.equal(g.zoneClear,false);
});

test('A completed Forest Road checkpoint resumes the exact section and keeps earned supplies',()=>{
 const g=new N.Brawler();
 g.selectHero('jack');
 F.start(g,'ranger-station');
 N.JackProtocols.selected(g,'orion');
 const d=F.level(g),prop=g.props.find(p=>p.id==='equipment-crate');
 g.revealFurniture(prop);
 g.items.find(p=>p.id==='ranger-supply').gone=true;
 const pipe=g.weaponDrops248.find(w=>w.id==='equipment-crate-weapon');
 assert(N.Weapons248.equip(g,pipe));
 const wallet=N.MasterItems319.state(g);
 wallet.wallet=823;
 g.player.hp-=17;
 g.player.defense-=25;
 g.forestRoad.cleared.push(d.key);
 g.zoneClear=true;
 const data=JSON.parse(JSON.stringify(g.saveEnvironment156()));
 assert.equal(F.savedCheckpoint(data).hero,'jack');
 assert.equal(F.savedCheckpoint(data).key,'ranger-station');
 const revised=new N.Brawler();
 revised.selectHero('jack');
 F.start(revised,F.savedCheckpoint(data).key);
 revised.loadEnvironment156(data);
 assert.equal(revised.player.hp,g.player.hp);
 assert.equal(revised.player.defense,g.player.defense);
 assert.equal(N.MasterItems319.state(revised).wallet,823);
 assert.equal(revised.player.heldWeapon248.id,pipe.id);
 assert.equal(revised.jackProtocolChoice,'orion');
 assert.equal(revised.environment156.elapsed,data.elapsed);
 assert(revised.zoneClear);
 assert(!revised.props.find(p=>p.id==='equipment-crate'));
 assert(!revised.items.find(item=>item.id==='ranger-supply'));
 position(revised,d.exit[2]-7);
 run(revised,46,{left:true});
 assert.equal(F.level(revised).key,'overlook');
});

test('A mid-fight save replays from the last safe Forest Road boundary',()=>{
 const g=new N.Brawler();
 F.start(g,'entrance');
 const d=F.level(g),startingHP=g.player.hp;
 const entry=JSON.parse(JSON.stringify(g.saveEnvironment156()));
 position(g,d.encounter.triggerX-5);
 run(g,86);
 assert(g.forestRoad.wave>=0&&g.enemies.length>0);
 g.player.hp-=20;
 N.MasterItems319.state(g).wallet+=200;
 const save=JSON.parse(JSON.stringify(g.saveEnvironment156()));
 assert.deepEqual(save.forestRoadCheckpoint,entry.forestRoadCheckpoint);
 const retry=new N.Brawler();
 F.start(retry,d.key);
 retry.loadEnvironment156(save);
 assert.equal(retry.player.hp,startingHP);
 assert.equal(retry.forestRoad.wave,-1);
 assert.equal(retry.enemies.length,0);
 assert.equal(retry.zoneClear,false);
 assert.equal(retry.environment156.elapsed,save.elapsed);
 position(retry,d.encounter.triggerX-5);
 run(retry,86);
 assert.equal(retry.enemies.length,2);
});

test('Westbound movement pulls the camera left and an eastbound input does not open the bridge exit',()=>{
 const {g,d}=eventLevel('lake-bridge');
 const start=g.camera,x=g.player.x;
 run(g,95,{left:true});
 assert(g.player.x<x-150);
 assert(g.camera<start-85);
 position(g,d.exit[2]-25);
 run(g,1,{right:true});
 assert.equal(g.transition,null);
 run(g,1,{left:true});
 assert.equal(g.transition?.to,'base-approach');
});

test('An older eastbound overlook save still resumes and now leads to the bridge',()=>{
 const g=new N.Brawler();
 F.start(g,'overlook');
 g.zoneClear=true;
 g.forestRoad.cleared.push('overlook');
 const world=JSON.parse(JSON.stringify(g.saveEnvironment156()));
 delete world.forestRoadCheckpoint.routeDirection;
 const restored=new N.Brawler();
 F.start(restored,'overlook');
 restored.loadEnvironment156(world);
 assert(restored.zoneClear);
 assert(restored.player.x>F.level(restored).end/2);
 position(restored,F.level(restored).exit[2]-20);
 run(restored,46,{left:true});
 assert.equal(F.level(restored).key,'lake-bridge');
 assert(!restored.zoneClear);
});
