const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const C=N.CarmenBaton,D=N.Director148,T=N.Enemies210;
function setup(gap=82,dir=1){
 vm.runInContext('Math.random=()=>.11;',context);
 const g=new N.Brawler();
 const p=g.player,e=N.actor('cop',450,470);
 Object.assign(g,{difficulty:'normal',playing:true,time:3,camera:0,props:[],pending:[],enemies:[e]});
 Object.assign(e,{activeAt:0,cd:0,dir,weapon:'baton'});
 Object.assign(p,{x:e.x+dir*gap,y:e.y,dir:-dir,act:null,down:0,inv:0,wakeInv:0,stun:0,cd:0});
 return{g,e,p};
}
function tick(g,n=1,input={}){
 for(let i=0;i<n;i++)g.tick(1/60,input);
}
function attack(g,e,p,move){
 if(move==='batonRise'){
  p.jump=.55;
  const a=N.Audit135.init(g);
  a.airborne135=true;
  const d=D.init(g);
  d.airPlan={serial:a.airSerial,allow:true};
  d.jumpAt=g.time-.3;
 }
 g.enemyAct(e,move,1,.3,{enemies210:true});
 assert.equal(e.act?.name,move);
 g.ai=()=>{};
 return e.act;
}

test('Carmen prefers takedown within reach and moves through the gap below Taser Probe range',()=>{
 for(const distance of [60,115,116,127,179,180]){
  const {g,e}=setup(distance);
  const from=e.x;
  g.ai(e,1/60);
  if(distance<=115)assert.equal(e.act?.name,'batonTakedown');
  else if(distance===116)assert.equal(e.act?.name,'batonCombo');
  else {
   assert(!e.act);
   if(distance<180)assert(e.x>from);
  }
 }
 const {g,e}=setup();
 T.state(e).cd.batonTakedown=g.time+1;
 g.ai(e,1/60);
 assert.equal(e.act?.name,'batonCombo');
});

test('Taser Probe in its preferred band waits for a continuous clear second and resets if interrupted',()=>{
 const {g,e,p}=setup(200);
 const ai=g.ai;
 g.ai=()=>{};
 tick(g,35);
 assert(!C.aligned(g,e,p,T.state(e)));
 p.y+=30;
 tick(g,1);
 assert.equal(T.state(e).carmenAim,null);
 p.y=e.y;
 tick(g,60);
 assert(!C.aligned(g,e,p,T.state(e)));
 tick(g,2);
 assert(C.aligned(g,e,p,T.state(e)));
 g.ai=ai;
 g.ai(e,1/60);
 assert.equal(e.act?.name,'taserShot');
 const obstructed=setup(210);
 obstructed.g.ai=()=>{};
 obstructed.g.props=[{x:550,y:470,height205:185,solid:true,hp:100}];
 tick(obstructed.g,65);
 assert.equal(T.state(obstructed.e).carmenAim,null);
});

test('Baton Takedown is heavy and lands in both facings with a longer block or miss recovery',()=>{
 for(const dir of [-1,1])for(const outcome of ['hit','blocked','miss']){
  const {g,e,p}=setup(82,dir);
  const a=attack(g,e,p,'batonTakedown');
  const hp=p.hp;
  assert.equal(D.cost(e,a.name,a),2);
  assert.equal(D.category(e,a.name,a),'heavy');
  assert.equal(a.definition210.damage[0],18);
  if(outcome==='miss')p.y+=38;
  const input={block:outcome==='blocked'};
  tick(g,22,input);
  assert.equal(p.hp,hp);
  assert(!C.pose(a).active);
  tick(g,1,input);
  assert(C.pose(a).active);
  if(outcome==='hit')assert(p.down>0);
  tick(g,7,input);
  assert.equal(a.carmenOutcome,outcome);
  assert.equal(Math.round((a.total-a.recoveryStart210)*60),outcome==='hit'?34:46);
 }
});

test('the three-hit baton combo uses distinct contact windows and survives an opener whiff',()=>{
 for(const missedOpener of [false,true]){
  const {g,e,p}=setup(58);
  const a=attack(g,e,p,'batonCombo');
  if(missedOpener)p.y+=44;
  tick(g,21);
  p.y=e.y;
  tick(g,28);
  assert.deepEqual(Array.from(a.contacts210),missedOpener?[1,2]:[0,1,2]);
  assert.equal(Math.round(a.recoveryStart210*60),46);
  assert.equal(Math.round(a.total*60),74);
 }
});

test('rising baton uses an 11-frame startup and cannot hit a grounded target after commitment',()=>{
 for(const grounded of [false,true]){
  const {g,e,p}=setup(62);
  const a=attack(g,e,p,'batonRise');
  const hp=p.hp;
  if(grounded)p.jump=0;
  tick(g,10);
  assert.equal(p.hp,hp);
  tick(g,1);
  assert.equal(C.pose(a).active,true);
  tick(g,8);
  assert.equal(a.carmenOutcome,grounded?'miss':'hit');
  assert.equal(Math.round((a.total-a.recoveryStart210)*60),grounded?39:29);
 }
});

test('Director denial, disarm, and interrupted startup cannot cause a phantom takedown',()=>{
 const denied=setup();
 const request=D.request;
 D.request=()=>false;
 try{
  denied.g.ai(denied.e,1/60);
  assert(!denied.e.act);
 }finally{D.request=request;}
 const disarmed=setup();
 disarmed.e.weapon=null;
 disarmed.e.disarmed=true;
 disarmed.g.ai(disarmed.e,1/60);
 assert.equal(disarmed.e.act?.name,'carmenSpray');
 const hit=setup();
 const a=attack(hit.g,hit.e,hit.p,'batonTakedown');
 tick(hit.g,10);
 hit.g.knockDown(hit.e,-1);
 tick(hit.g,30);
 assert.equal(a.contacts210.size,0);
});

test('standard Carmen probe releases at frame 28 with 34 recovery frames and six seconds from firing',()=>{
 const {g,e,p}=setup(305);
 const a=attack(g,e,p,'taserShot');
 assert.equal(Math.round(a.hitAt*60),28);
 assert.equal(Math.round((a.total-a.hitAt)*60),34);
 tick(g,27);
 assert.equal(g.projectiles.length,0);
 tick(g,1);
 assert.equal(g.projectiles.length,1);
 const k=g.projectiles[0],geometry=N.Taser206.geometry(g,k);
 assert(geometry.attached);
 assert.equal(k.kind,'taserProbe');
 assert(Math.abs(T.state(e).cd.taserShot-g.time-6)<1e-8);
});

test('clean taser hits inflict one shock with a proportion profile and existing control grace',()=>{
 const heroes=['reina','broxton','orion','nova','forest','niko','nightshade'];
 const profiles=new Set();
 for(const hero of heroes){
  const {g,e}=setup(230);
  g.selectHero(hero);
  const p=g.player;
  Object.assign(p,{x:e.x+230,y:e.y,dir:-1,act:null,down:0,inv:0,wakeInv:0,stun:0,cd:0});
  g.enemies=[e];
  attack(g,e,p,'taserShot');
  const hp=p.hp;
  for(let i=0;i<85&&!p.carmenShock;i++)tick(g);
  assert(p.carmenShock,hero);
  assert(p.hp<hp,hero);
  assert.equal(p.shock,1.2);
  assert(Math.abs(p.carmenShock.until-p.carmenShock.at-.6)<1e-8);
  assert(Math.abs(p.shockImmune210-g.time-4.2)<1e-8);
  profiles.add(JSON.stringify(N.CarmenTaser.profile(hero)));
  tick(g,70);
  assert.equal(g.events.filter(event=>event.type==='carmenTaserShock').length,1);
 }
 assert.equal(profiles.size,heroes.length);
});

test('real shot misses build pressure, clear-lane denial does not, and adaptation decays',()=>{
 const {g,e,p}=setup(250);
 const C=N.CarmenTaser,s=T.state(e);
 attack(g,e,p,'taserShot');
 g.props=[{kind:'table',x:e.x+145,y:e.y,solid:true,hp:40,height205:150,width205:40}];
 tick(g,72);
 assert.equal(s.shots.length,0);
 assert.equal(C.misses(g,s),0);
 g.props=[];
 s.cd.taserShot=0;e.cd=0;g.taserReady210=0;
 attack(g,e,p,'taserShot');
 p.y+=35;
 tick(g,110);
 assert.equal(C.misses(g,s),1);
 assert.equal(C.shotChance(g,s),.46);
 e.cd=0;s.cd.taserShot=0;g.taserReady210=0;p.y=e.y;
 attack(g,e,p,'taserShot');
 p.y+=35;
 tick(g,110);
 assert.equal(C.misses(g,s),2);
 assert.equal(C.shotChance(g,s),.16);
 g.time+=9;
 assert.equal(C.misses(g,s),0);
});

test('visible probe height allows a cleared jump while a low body crossing can connect',()=>{
 const {g,e,p}=setup(260);
 const k={life:1,x:p.x+10,y:p.y,z206:90,dir:1,owner:e};
 p.jump=.36;
 assert.equal(N.CarmenTaser.overlaps(g,k,p,p.x-12),false);
 p.jump=.04;
 assert.equal(N.CarmenTaser.overlaps(g,k,p,p.x-12),true);
 p.y+=40;
 assert.equal(N.CarmenTaser.overlaps(g,k,p,p.x-12),false);
});

test('every current hero can jump over the drawn probes in both facings',()=>{
 for(const hero of ['reina','broxton','orion','nova','forest','niko','nightshade']){
  for(const facing of [-1,1]){
   const {g,e}=setup(300,facing);
   g.selectHero(hero);
   Object.assign(g,{enemies:[e],props:[],pending:[],time:3});
   const p=g.player;
   Object.assign(p,{x:e.x+facing*300,y:e.y,dir:-facing,inv:0,wakeInv:0,cd:0});
   attack(g,e,p,'taserShot');
   tick(g,23);
   g.command('jump',{});
   tick(g,5);
   const k=g.projectiles[0];
   assert(k,hero+' fires while the hero jumps');
   assert.equal(N.Taser206.geometry(g,k).z,N.CarmenTaser.probeHeight(g,k));
   tick(g,84);
   assert.equal(p.carmenShock,undefined,hero);
   assert.equal(N.CarmenTaser.misses(g,T.state(e)),1,hero);
  }
 }
});
