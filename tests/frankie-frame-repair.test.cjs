const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const D=N.Director148,T=N.Enemies210;
function fixture(gap=63,dir=1,seed=701){
 vm.runInContext(`{let seed=${seed}; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}`,context);
 const g=new N.Brawler();
 g.difficulty='normal';g.playing=true;g.time=2;g.camera=0;g.props=[];g.pending=[];
 const p=g.player,e=N.actor('biker',430,470);
 Object.assign(e,{dir,activeAt:0,cd:0});
 Object.assign(p,{x:e.x+dir*gap,y:e.y,dir:-dir,act:null,down:0,inv:0,wakeInv:0,stun:0,cd:0});
 g.enemies=[e];
 return{g,e,p};
}
const frames=N.FrankieFrames;
const cases=[
 ['chainLash',150,22,6,27,38],
 ['chainSweep',215,28,6,30,42],
 ['chainFist',60,17,4,26,36],
 ['chainKick',64,16,5,25,35],
 ['chainRise',71,12,5,29,39],
];
function tick(g,n=1,input={}){
 for(let i=0;i<n;i++)g.tick(1/60,input);
}
function start(g,e,p,move,options={}){
 if(move==='chainRise'){
  p.jump=.45;
  const audit=N.Audit135.init(g);
  audit.airborne135=true;
  const d=D.init(g);
  d.airPlan={serial:audit.airSerial,allow:true};
  d.jumpAt=g.time-.3;
 }
 g.enemyAct(e,move,1,.3,{enemies210:true,...options});
 assert.equal(e.act?.name,move);
 g.ai=()=>{};
 return e.act;
}

test('all five attacks synchronize the first damage with the active pose in both facings',()=>{
 for(const [move,gap,startup,active,hit,miss] of cases){
  for(const dir of [-1,1]){
   const {g,e,p}=fixture(gap,dir);
   const a=start(g,e,p,move,{delay210:.15});
   const hp=p.hp;
   assert.equal(Math.round(a.hitAt*60),startup,move);
   assert.equal(Math.round(a.active*60),active,move);
   assert.equal(Math.round(a.total*60),startup+active+miss,move);
   tick(g,startup-1);
   assert.equal(p.hp,hp,move);
   assert.equal(frames.pose(a).contact,false,move);
   for(let i=0;i<active&&p.hp===hp;i++)tick(g);
   assert(p.hp<hp,move);
   assert.equal(frames.pose(a).contact,true,move);
   tick(g,active+1);
   assert.equal(a.frankieOutcome,'hit',move);
   assert.equal(Math.round(a.total*60),startup+active+hit,move);
   assert.equal(a.contacts210.size,1,move);
   assert.equal(frames.pose(a).contact,false,move);
  }
 }
});

test('a blocked move or a whiff takes the full recovery and retains the same action until it ends',()=>{
 for(const [move,gap,startup,active,,miss] of cases){
  for(const outcome of move==='chainRise'?['miss']:['blocked','miss']){
   const {g,e,p}=fixture(gap);
   const a=start(g,e,p,move);
   if(outcome==='miss')p.y+=45;
   const input={block:outcome==='blocked'};
   tick(g,startup+active+1,input);
   assert.equal(a.frankieOutcome,outcome,move);
   assert.equal(Math.round(a.total*60),startup+active+miss,move);
   g.enemyAct(e,'chainFist',1,.3,{enemies210:true});
   assert.equal(e.act,a,move);
   tick(g,miss+1,input);
   assert.notEqual(e.act,a,move);
  }
 }
});

test('interrupted startup and dodging off the lane cannot produce delayed contact',()=>{
 for(const [move,gap,startup,active] of cases){
  const {g,e,p}=fixture(gap,-1);
  const a=start(g,e,p,move);
  const hp=p.hp;
  tick(g,6);
  g.knockDown(e,-1);
  tick(g,startup+active);
  assert.equal(p.hp,hp,move);
  assert.equal(a.contacts210.size,0,move);
 }
 const {g,e,p}=fixture(64);
 const a=start(g,e,p,'chainKick');
 p.y+=43;
 tick(g,24);
 p.y=e.y;
 tick(g,20);
 assert.equal(a.frankieOutcome,'miss');
 assert.equal(a.contacts210.size,0);
});

test('Fake Lash shares the visible 12-frame windup, checks for 5 frames and never becomes active',()=>{
 const feint=fixture(175),lash=fixture(175);
 const a=start(feint.g,feint.e,feint.p,'chainFeint210');
 const b=start(lash.g,lash.e,lash.p,'chainLash');
 const hp=feint.p.hp;
 assert.equal(Math.round(a.total*60),29);
 assert.equal(Math.round(a.recoveryStart210*60),17);
 assert.equal(a.active,0);
 for(let i=0;i<29;i++){
  assert.equal(frames.pose({...a,t:i/60}).contact,false);
  if(i<12)assert.equal(frames.pose({...a,t:i/60}).phase,frames.pose({...b,t:i/60}).phase);
  tick(feint.g);
 }
 assert.equal(feint.p.hp,hp);
 assert.notEqual(feint.e.act,a);
 assert.equal(a.contacts210.size,0);
 assert(!D.pressure(feint.g).rows.some(r=>r.enemy===feint.e));
});

test('the timing repair leaves move damage and lengths of existing cooldowns intact',()=>{
 const expected=[16,18,20,18,16];
 for(const [i,[move,gap]] of cases.entries()){
  const {g,e,p}=fixture(gap);
  const a=start(g,e,p,move);
  assert.equal(a.definition210.damage[0],expected[i]);
 }
 assert.equal(T.config.cooldowns.chainLash,2);
 assert.equal(T.config.cooldowns.chainSweep,3);
 assert.equal(T.config.cooldowns.chainRise,2.5);
});

function decisions(hpRatio,gap=55,jumps=0){
 const outcomes={};
 for(let i=0;i<100;i++){
  const {g,e,p}=fixture(gap,1,701+i*17939);
  p.maxHp=120;
  p.hp=p.maxHp*hpRatio;
  if(jumps)e.frankieAI={spacing:'hold',jumps:Array(jumps).fill(g.time-1),feintAt:0};
  g.ai(e,1/60);
  const choice=e.act?.name??(e.walk?'movement':'idle');
  outcomes[choice]=(outcomes[choice]??0)+1;
 }
 return outcomes;
}

test('normal spawn HP is 75 and Chain-Fist rises only below half effective hero HP',()=>{
 const {g,e}=fixture();
 assert.equal(e.hp,75);
 assert.equal(e.maxHp,75);
 g.reset(2);
 const spawned=g.enemies.find(enemy=>enemy.type==='biker');
 assert.equal(spawned.maxHp,75);
 const healthy=decisions(.50),weakened=decisions(.49);
 assert(healthy.chainKick>healthy.chainFist);
 assert(weakened.chainFist>weakened.chainKick);
 assert(weakened.chainFist>=healthy.chainFist+15);
});

test('Frankie repositions toward the mid-range band in both directions and can hold it',()=>{
 for(const startGap of [115,270]){
  const {g,e,p}=fixture(startGap);
  p.maxHp=p.hp=10000;
  const from=e.x;
  p.inv=10; p.wakeInv=0;
  tick(g,85);
  const distance=Math.abs(p.x-e.x);
  assert(distance>=130&&distance<=210);
  assert((e.x-from)*(startGap<130?-1:1)>0);
 }
 const baseline=decisions(1,185),tracked=decisions(1,185,4);
 assert(baseline.chainLash+baseline.chainSweep>80);
 assert(tracked.chainFeint210>baseline.chainFeint210);
 assert(tracked.chainFeint210<=25);
});

test('a clean spacing kick lands near 120 px while a block and obstacles limit displacement',()=>{
 for(const dir of [-1,1])for(const gap of [32,64,90]){
  const {g,e,p}=fixture(gap,dir);
  const a=start(g,e,p,'chainKick');
  tick(g,55);
  assert.equal(Math.round(Math.abs(p.x-e.x)),120);
  assert.equal(a.frankieOutcome,'hit');
  assert(!N.Enemies210.armored(e));
 }
 const {g,e,p}=fixture(52);
 const a=start(g,e,p,'chainKick');
 g.props=[{kind:'table',solid:true,hp:100,x:p.x+75,y:p.y}];
 tick(g,55);
 assert.equal(a.frankieOutcome,'hit');
 assert(p.x<g.props[0].x-40);
 const blocked=fixture(64);
 start(blocked.g,blocked.e,blocked.p,'chainKick');
 tick(blocked.g,55,{block:true});
 assert.equal(Math.abs(blocked.p.x-blocked.e.x),64);
});

test('Jump Awareness observes one forward jump, ignores away and stationary jumps, and expires',()=>{
 const {g,p,e}=fixture(190);
 g.ai=()=>{};
 p.jump=.65;
 p.jumpVx=-180;
 tick(g,10);
 assert.equal(e.frankieAI.jumps.length,1);
 p.jump=0;
 tick(g);
 p.x=e.x+170;
 p.jump=.63;
 p.jumpVx=180;
 tick(g,10);
 assert.equal(e.frankieAI.jumps.length,1);
 p.jump=0;
 tick(g);
 p.x=e.x+170;
 p.jump=.65;
 p.jumpVx=0;
 tick(g,8);
 assert.equal(e.frankieAI.jumps.length,1);
 g.time+=10;
 p.jump=0;
 tick(g);
 assert.equal(e.frankieAI.jumps.length,0);
});

test('Frankie can answer a forward jump after Fake Lash completes its full 29 frames',()=>{
 const {g,e,p}=fixture(165,1,102);
 g.enemyAct(e,'chainFeint210',1,.3,{enemies210:true});
 const fake=e.act,base=g.time;
 assert.equal(fake?.name,'chainFeint210');
 tick(g,3);
 p.jump=.72;
 p.jumpVx=-173;
 const director=D.init(g);
 director.airPlan={serial:N.Audit135.init(g).airSerial+1,allow:true};
 vm.runInContext('Math.random=()=>.01;',context);
 for(let i=0;i<40&&e.act?.name!=='chainRise';i++)tick(g);
 assert.equal(e.act?.name,'chainRise');
 assert(fake.t>=29/60-1e-9);
 assert(g.time-base>=29/60-1e-9);
 assert.equal(Math.round(e.act.hitAt*60),12);
 assert.equal(fake.contacts210.size,0);
});

test('Frankie commits to real chains after a feint and respects ally lanes and Director denial',()=>{
 for(const prior of ['chainFeint210','chainKick']){
  const {g,e}=fixture(175);
  T.state(e).history.push({at:g.time-9,attack:prior});
  if(prior==='chainKick')e.frankieAI={spacing:'hold',jumps:[],feintAt:0,preferChain:true};
  vm.runInContext('Math.random=()=>.01;',context);
  g.ai(e,1/60);
  assert(['chainLash','chainSweep'].includes(e.act?.name));
 }
 const {g,e,p}=fixture(178);
 const ally=N.actor('thug',p.x-65,e.y);
 g.enemies.push(ally);
 g.ai(e,1/60);
 assert(!e.act);
 assert.notEqual(e.y,p.y);
 const isolated=fixture(178);
 const request=D.request;
 D.request=()=>false;
 try {
  isolated.g.ai(isolated.e,1/60);
  assert(!isolated.e.act);
 } finally {
  D.request=request;
 }
});

test('Frankie introduces himself alone before native Downtown reinforcements',()=>{
 const {g}=fixture();
 g.reset(2);
 g.ai=(enemy,dt)=>g.advanceEntry(enemy,dt);
 assert.deepEqual(Array.from(g.enemies,e=>e.type),['biker']);
 const frankie=g.enemies[0];
 for(let i=0;i<120;i++)g.tick(1/60,{});
 assert.equal(g.enemies.filter(e=>e.hp>0).length,1);
 assert.equal(frankie.maxHp,75);
 assert(N.LockedBattles222.active(g)?.scripted);
 frankie.inv=0;
 g.damage(frankie,1000,1,true,{attacker:g.player});
 for(let i=0;i<150;i++)g.tick(1/60,{});
 assert(g.encounter222.scriptedFirstDone);
 assert(g.enemies.some(e=>e.type!=='biker'&&e.hp>0));
 g.reset(4);
 assert(g.enemies.some(e=>e.type==='biker'&&!e.dormant));
 assert(g.enemies.some(e=>e.type==='thug'&&!e.dormant));
});

test('a throw can open one vulnerable seeded defensive kick after Frankie finishes getting up',()=>{
 const {g,e,p}=fixture();
 const ai=g.ai;
 p.act={name:'throw',victim:e};
 g.knockDown(e,1);
 p.act=null;
 g.ai=()=>{};
 assert(!N.Grab223.targetAllowed(g,e));
 tick(g,150);
 assert(e.grab223.throwDefenseReadyAt!=null);
 assert(N.Grab223.targetAllowed(g,e));
 g.ai=ai;
 T.state(e).decision=0;
 p.x=e.x-101;
 p.dir=1;
 p.y=e.y;
 let rolls=0;
 g.grabRandom198={next:()=>{rolls++;return .2;}};
 for(let i=0;i<6&&!e.act;i++)g.tick(1/60,{right:true});
 assert.equal(rolls,1);
 assert.equal(e.act?.name,'chainKick');
 assert.equal(Math.round(e.act.hitAt*60),16);
 assert(!N.Enemies210.armored(e));
 assert(g.events.some(event=>event.type==='frankiePostThrowKick'&&event.started));
});
