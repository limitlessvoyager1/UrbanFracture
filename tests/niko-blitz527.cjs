'use strict';
const assert=require('node:assert/strict');
const {N}=require('./broxton497-runtime.cjs')();

function fixture({dir=1,distance=82,depth=0,energy=60,hz=60}={}){
 const g=new N.Brawler();
 g.selectHero('niko');
 Object.assign(g,{playing:true,difficulty:'normal',downtown345:true,pending:[],items:[],props:[],enemies:[],encounters222Enabled:false,encounter222:null});
 g.ai=g.reinforce=g.reinforceFinancial=()=>{};
 Object.defineProperty(g,'camera',{get:()=>120,set(){}});
 const p=g.player;
 Object.assign(p,{x:480,prevX:480,y:475,prevY:475,dir,inv:0,wakeInv:0,cd:0,defense:energy,maxDefense:100});
 const spawn=(x,y)=>{
  const e=N.actor('thug',x,y);
  Object.assign(e,{dir:-dir,hp:1000,maxHp:1000,activeAt:0,inv:0,wakeInv:0,cd:0,weapon:null});
  g.enemies.push(e);
  return e;
 };
 const e=spawn(p.x+dir*distance,p.y+depth);
 const forward=dir===1?{right:true}:{left:true};
 const tick=frames=>{for(let i=0;i<Math.round(frames*hz/60);i++)g.tick(1/hz,{});};
 const blitz=()=>{
  g.directionInput(dir);g.directionInput(0);g.directionInput(dir);
  g.attackInput(true,forward);g.attackInput(false,forward);
  assert.equal(p.act?.kind185,'kneeBlitz');
 };
 return {g,p,e,dir,forward,tick,blitz,spawn};
}

for(const dir of [-1,1])for(const hz of [60,120]){
 const {g,p,e,tick,blitz,spawn}=fixture({dir,hz});
 const bystander=spawn(p.x+dir*78,p.y+29);
 const from=p.x;
 blitz();tick(12);
 assert.equal(e.hp,1000);
 tick(1);
 assert.equal(e.hp,989);
 assert.ok(e.stun>0);
 assert.equal(p.nikoBlitzWindow?.target,e);
 assert.ok(Math.abs(p.x-from)<=42);
 const energy=p.defense;
 assert.equal(g.command('special'),true);
 assert.equal(p.defense,energy);
 tick(11);
 assert.equal(p.act?.kind185,'nikoBlitzUppercut');
 assert.equal(p.defense,energy-20);
 tick(7);
 assert.deepEqual([p.nikoPose185.sheet,p.nikoPose185.index],[4,1]);
 tick(5);
 assert.deepEqual([p.nikoPose185.sheet,p.nikoPose185.index],[4,2]);
 assert.equal(e.hp,957);
 assert.equal(e.flight?.style,'nikoBlitzUppercut');
 assert.equal(e.flight.arc,34);
 assert.ok(Math.abs(e.flight.to-e.flight.from)>70);
 tick(5);
 assert.deepEqual([p.nikoPose185.sheet,p.nikoPose185.index],[4,3]);
 tick(14);
 assert.ok(e.down>0);
 assert.equal(e.fall287.back,true);
 assert.equal(e.downTotal,2.10);
 assert.ok(Math.abs(e.x-p.x)>90);
 assert.equal(bystander.hp,1000);
}

for(const dir of [-1,1]){
 const {g,p,e,forward,tick,blitz}=fixture({dir});
 blitz();tick(24);
 const energy=p.defense;
 assert.equal(g.command('special',forward),true);
 assert.equal(p.act?.kind185,'nikoBlitzThrow');
 assert.equal(p.defense,energy-30);
 tick(7);
 const grabGap=(e.x-p.x)*dir;
 tick(7);
 assert.ok((e.x-p.x)*dir<grabGap-8);
 assert.ok(e.pairVisual);
 assert.equal(e.hp,989);
 tick(8);
 assert.equal(e.hp,963);
 assert.ok(e.down>0);
 assert.ok(!e.pairVisual&&!e.forestLock125&&!e.flight);
 assert.equal(e.fall287.back,true);
 assert.ok(Math.abs(e.x-p.x)<=46.001);
 assert.equal(e.downTotal,1.80);
 const landedX=e.x,hopStart=p.x;
 tick(10);
 assert.deepEqual([p.nikoPose185.sheet,p.nikoPose185.index],[4,4]);
 assert.ok(N.Plane304.height(g,p)>0);
 assert.equal(p.dir,dir);
 tick(18);
 assert.equal(N.Plane304.height(g,p),0);
 assert.equal(p.dir,dir);
 assert.ok(Math.abs((hopStart-p.x)*dir-18)<1e-5);
 assert.ok(Math.abs(e.x-p.x)<70);
 assert.equal(e.x,landedX);
 assert.equal(e.hp,963);
}

{
 const {g,p,e,forward,tick,blitz}=fixture({energy:0});
 blitz();tick(13);
 const energy=p.defense,hp=p.hp;
 assert.equal(g.command('special',forward),true);
 tick(11);
 assert.equal(p.act,null);
 assert.equal(p.defense,energy);
 assert.equal(p.hp,hp);
 assert.equal(e.hp,989);
}

for(const fixtureOptions of [{distance:130},{depth:27}]){
 const {p,e,tick,blitz}=fixture(fixtureOptions);
 blitz();tick(26);
 assert.equal(p.nikoBlitzWindow,undefined);
 assert.equal(e.hp,1000);
}

{
 const {g,p,e,forward,tick,blitz}=fixture();
 blitz();tick(13);g.command('special',forward);
 p.act=null;
 tick(1);
 assert.equal(p.nikoBlitzWindow,undefined);
 assert.equal(e.hp,989);
}

{
 const {g,p,e,forward,tick,blitz}=fixture();
 blitz();tick(31);
 assert.equal(p.nikoBlitzWindow,undefined);
 assert.equal(g.command('special',forward),true);
 tick(5);
 assert.equal(p.act?.kind185,'dashThrow');
 assert.equal(e.hp,989);
}
console.log('Niko knee blitz, buffered uppercut, pull-in throw, energy, cancellation and existing forward special verified');

for(const dir of [-1,1])for(const hz of [30,60,120]){
 const {g,p,e,forward,spawn}=fixture({dir,hz,distance:153});
 const tick=()=>g.tick(1/hz,{});
 const legalEdge=dir>0?755:201;
 Object.defineProperty(g,'bounds',{get:()=>dir>0?{min:160,max:legalEdge}:{min:legalEdge,max:805}});
 const other=spawn(p.x+dir*120,p.y+28);
 assert.equal(g.command('special',forward),true);
 for(let i=0;i<hz*.12&&!p.act;i++)tick();
 assert.equal(p.act?.kind185,'dashThrow');
 assert.equal(p.defense,30);
 const action=p.act;
 let stride=false;
 for(let i=0;i<hz/2&&!action.victim;i++){
  tick();stride||=action.dashStride284;
 }
 assert.ok(stride,'the dash cycles legs while covering ground');
 assert.equal(e.heldBy,p);
 assert.equal(e.forestLock125,action);
 const grabbedX=e.x;
 let pulled=false;
 while(p.act===action&&!e.flight){
  tick();
  if(e.heldBy===p&&(grabbedX-e.x)*dir>8)pulled=true;
 }
 assert.ok(pulled,'visible pull-in before release');
 assert.equal(e.flight?.to,legalEdge);
 assert.equal(e.hp,990);
 assert.ok(!e.heldBy&&!e.forestLock125&&!e.pairVisual&&!g.nikoPair185);
 while(e.flight)tick();
 assert.equal(e.x,legalEdge);
 assert.equal(e.y,p.y);
 assert.equal(e.downTotal,2.45,'native landing duration plus one second');
 assert.equal(other.hp,1000);
 assert.equal(g.events.filter(q=>q.type==='nikoDashThrowRelease').length,1);
}
for(const mode of ['interrupted','removed','protected','lethal']){
 const {g,p,e,forward,tick}=fixture({distance:88});
 if(mode==='protected')e.act={name:'scripted',t:0,hitAt:90,total:20,unbreakable:true};
 if(mode==='lethal')e.hp=5;
 g.command('special',forward);
 tick(22);
 if(mode==='protected'){
  tick(55);
  assert.equal(e.hp,1000);
  assert.ok(!e.flight&&!e.heldBy);
  continue;
 }
 assert.equal(e.heldBy,p);
 if(mode==='interrupted')p.act=null;
 if(mode==='removed')g.enemies=[];
 tick(60);
 assert.ok(!e.heldBy&&!e.forestLock125&&!g.nikoPair185);
 assert.equal(e.hp,mode==='lethal'?0:1000);
 if(mode==='lethal'){
  assert.ok(e.landed);
  assert.equal(e.x,Math.min(g.bounds.max,g.combatBounds.max));
 }
}
console.log('Niko dashing throw verified for both facings, three tick rates, pull-in, arena edge, delayed wake, protection and cleanup');
