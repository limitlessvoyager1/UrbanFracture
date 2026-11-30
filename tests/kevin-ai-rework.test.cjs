const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const W = N.Weapons248;


function fixture(gap, mood='aggressive', seed=19){
  vm.runInContext(`{
    let seed = ${seed} >>> 0;
    Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }`,context);
  const g=new N.Brawler();
  g.difficulty='normal';
  g.playing=true;
  g.time=2;
  g.camera=0;
  g.pending=[];
  g.props=[];
  const p=g.player;
  Object.assign(p,{x:450,y:470,dir:-1,act:null,down:0,inv:0,wakeInv:0,stun:0,cd:0});
  const e=N.actor('thug',p.x-gap,p.y);
  Object.assign(e,{mood,activeAt:0,cd:0,dir:1});
  g.enemies=[e];
  return{g,p,e};
}

const S=N.Street209;
const D=N.Director148;

function kevin(gap=53,seed=701){
  const {g,p}=fixture(gap,'aggressive',seed);
  const e=N.actor('knifeThug',p.x-gap,p.y);
  Object.assign(e,{mood:'aggressive',activeAt:0,cd:0,dir:1});
  g.enemies=[e];
  return{g,p,e};
}
function frames(g,n,input={}){
  for(let i=0;i<n;i++)g.tick(1/60,input);
}
function start(g,e,kind){
  if(kind==='hyperSlash')e.hp=21;
  if(['marcusCombo','hook'].includes(kind)){
    W.disarm(g,e,true);
    S.state(e).disarmReacted=true;
  }
  assert(S.startKevinAttack(g,e,kind),kind);
  g.ai=()=>{};
  return e.act;
}
function setApproach(g,p,e){
  p.x=e.x+64;
  p.prevX=p.x+5;
  p.y=p.prevY=e.y;
}

test('Kevin uses the approved contact windows and distinct hit, blocked and whiff recovery',()=>{
  const definitions={
    knife:[[[10,14]],20,27],
    knifeSlash:[[[13,18]],23,31],
    hyperSlash:[[[20,23],[28,31],[36,40]],35,48],
    hook:[[[14,18]],24,34],
    marcusCombo:[[[12,15],[22,25],[33,37]],29,37],
    defensive:[[[10,14]],24,32],
  };
  for(const [kind,[windows,onHit,onMiss]] of Object.entries(definitions)){
    for(const outcome of ['hit','block','miss']){
      const {g,p,e}=kevin();
      const a=start(g,e,kind),hp=p.hp;
      const actual=Array.from(a.kevinWindows,w=>[Math.round(w.at*60),Math.round(w.end*60)]);
      assert.deepEqual(actual,windows,kind);
      if(outcome==='miss')p.y+=42;
      const input=outcome==='block'?{block:true}:{};
      frames(g,windows[0][0]-1,input);
      assert.equal(p.hp,hp,kind);
      frames(g,windows.at(-1)[1]-windows[0][0]+4,input);
      assert.equal(a.kevinOutcome,outcome,kind);
      assert.equal(Math.round((a.total-a.recovery209)*60),outcome==='hit'?onHit:onMiss,kind);
      assert.equal(D.cost(e,a.name,a),['hyperSlash','hook'].includes(kind)?2:1);
      if(outcome==='hit'&&windows.length===3)assert.equal(a.contacts209.size,3,kind);
    }
  }
});

test('the knife releases once on frame 25 and can only rearm after a legitimate throw',()=>{
  const {g,e}=kevin(300),ai=g.ai;
  const a=start(g,e,'knifeThrow');
  frames(g,23);
  assert.equal(g.projectiles.length,0);
  frames(g,2);
  assert.equal(g.projectiles.length,1);
  assert.equal(e.weapon,null);
  assert.equal(Math.round((a.total-a.recovery209)*60),29);
  assert.equal(D.cost(e,a.name,a),2);
  g.ai=ai;
  frames(g,145);
  assert.equal(e.weapon,'knife');
  const knife=W.disarm(g,e,true);
  assert.equal(knife,'knife');
  assert.equal(W.disarm(g,e,true),null);
  assert(!S.startKevinAttack(g,e,'defensive'));
  assert(!S.startKevinAttack(g,e,'knifeThrow'));
  frames(g,120);
  assert.equal(e.weapon,null);
});

test('post-throw defensive stab unlocks after get-up, preserves grabs and can resolve once',()=>{
  const {g,p,e}=kevin();
  const ai=g.ai;
  const action={victim:e,name:'throw'};
  p.act=action;
  g.knockDown(e,-1);
  p.act=null;
  g.ai=()=>{};
  assert(!N.Grab223.targetAllowed(g,e));
  assert(!S.tryKevinDefensiveStab(g,e));
  frames(g,150);
  const q=N.Grab223.state(e);
  assert(q.throwDefenseReadyAt!=null);
  assert(q.protectionUntil<=g.time);
  assert(N.Grab223.targetAllowed(g,e));
  g.ai=ai;
  let rolls=0;
  g.grabRandom198={next:()=>{rolls++;return .1;}};
  Object.assign(p,{x:e.x+76,y:e.y});
  for(let i=0;i<6&&!e.act?.kevinAttack;i++)g.tick(1/60,{left:true});
  const stab=e.act;
  assert.equal(stab?.kevinAttack,'defensive');
  assert.equal(rolls,1);
  assert.equal(e.inv,0);
  assert(!stab.armor);
  const hx=p.x,ex=e.x;
  g.ai=()=>{};
  frames(g,39);
  assert(hx+30<=p.x);
  assert(ex-30>=e.x);
  assert.equal(p.down,0);
  setApproach(g,p,e);
  S.tryKevinDefensiveStab(g,e);
  assert.equal(rolls,1);
});

function defensiveTrials(){
  let activations=0,rolls=0;
  const seeds=[];
  for(let i=0;i<100;i++){
    const seed=2702+i*17939;
    const {g,p,e}=kevin(60,seed);
    const q=N.Grab223.state(e);
    q.throwDefenseReadyAt=q.stoodAt=g.time;
    setApproach(g,p,e);
    g.grabRandom198={next:()=>{rolls++;return ((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;}};
    const started=S.tryKevinDefensiveStab(g,e);
    if(started)activations++;
    assert(!S.tryKevinDefensiveStab(g,e));
    const opportunity=S.state(e).kevinOpportunity;
    seeds.push({seed,roll:opportunity.roll,started});
  }
  return{activations,rolls,seeds};
}
test('100 seeded opportunities roll exactly once and stay near the expected 40%',()=>{
  const {activations,rolls}=defensiveTrials();
  assert.equal(rolls,100);
  assert(activations>=31&&activations<=49);
});

test('the defensive stab observes timing, reach, weapon state and the Director',()=>{
  for(const reason of ['outside range','moving away','expired','cooldown','disarmed','director']){
    const {g,p,e}=kevin();
    const q=N.Grab223.state(e);
    q.throwDefenseReadyAt=q.stoodAt=g.time;
    setApproach(g,p,e);
    if(reason==='outside range'){p.x=e.x+76;p.prevX=p.x+5;}
    if(reason==='moving away')p.prevX=p.x-5;
    if(reason==='expired')g.time+=1.51;
    if(reason==='cooldown')S.state(e).kevinStabAt=g.time+6;
    if(reason==='disarmed')W.disarm(g,e,true);
    let rolls=0;
    g.grabRandom198={next:()=>{rolls++;return .1;}};
    const request=D.request;
    try{
      if(reason==='director')D.request=()=>false;
      assert(!S.tryKevinDefensiveStab(g,e),reason);
      assert(!e.act,reason);
      assert.equal(rolls,reason==='director'?1:0,reason);
    }finally{D.request=request;}
  }
});

test('Kevin’s defensive stab can be interrupted and his retreat stops at solid geometry',()=>{
  const interrupted=kevin();
  const a=start(interrupted.g,interrupted.e,'defensive');
  frames(interrupted.g,5);
  interrupted.g.damage(interrupted.e,5,1,false,{attacker:interrupted.p});
  frames(interrupted.g,40);
  assert.equal(a.contacts209.size,0);
  assert(!a.kevinResolved);
  const {g,p,e}=kevin();
  const x=e.x;
  start(g,e,'defensive');
  g.props=[{x:x-44,y:e.y,kind:'bench',solid:true,hp:100,w:20}];
  frames(g,40);
  assert(e.x<=x&&e.x>x-30);
  assert.equal(p.down,0);
});

function decisions(hp){
  const counts={};
  for(let i=0;i<100;i++){
    const {g,e}=kevin(45+(i*17)%29,2001+i*17939);
    e.hp=hp;
    g.ai(e,1/60);
    const outcome=e.act?.kevinAttack??(e.act?'tactic':S.state(e).kevinDecision?.choice??'movement');
    counts[outcome]=(counts[outcome]||0)+1;
  }
  return counts;
}
test('stab leads close-range decisions and Hyper Slash is available at 35% HP only',()=>{
  const healthy=decisions(60),low=decisions(21);
  assert(healthy.knife>healthy.knifeSlash);
  assert(low.hyperSlash>=10);
  const {g,e}=kevin();
  e.hp=22;
  assert(!S.startKevinAttack(g,e,'hyperSlash'));
  e.hp=21;
  assert(S.startKevinAttack(g,e,'hyperSlash'));
  e.act=null;
  assert(!S.startKevinAttack(g,e,'hyperSlash'));
});

function fight(type,seed,gap,extras=[]){
  const {g,p}=fixture(gap,'aggressive',seed);
  const primary=N.actor(type,p.x-gap,p.y);
  Object.assign(primary,{mood:'aggressive',activeAt:0,cd:0,dir:1});
  g.enemies=[primary];
  for(const [i,t] of extras.entries()){
    const e=N.actor(t,p.x+110+i*130,p.y+8);
    Object.assign(e,{mood:'patient',activeAt:0,cd:0,dir:-1});
    g.enemies.push(e);
  }
  Object.assign(p,{hp:10000,maxHp:10000});
  const seen=new Map();
  let maxAttackers=0,maxPressure=0;
  for(let i=0;i<1800;i++){
    const input=i%240>=165&&i%240<185?{down:true}:i%240>=185&&i%240<205?{up:true}:{};
    g.tick(1/60,input);
    const {rows}=D.pressure(g);
    maxAttackers=Math.max(maxAttackers,rows.length);
    maxPressure=Math.max(maxPressure,rows.reduce((sum,row)=>sum+row.weight,0));
    const a=primary.act;
    if(a&&['knife','knifeSlash','knifeThrow','hyperSlash','marcusCombo','hook'].includes(a.name))seen.set(a,a.name);
  }
  return{type,seed,gap,extras,starts:seen.size,maxAttackers,maxPressure,
    actions:[...seen.values()].reduce((counts,key)=>(counts[key]=(counts[key]??0)+1,counts),{})};
}
test('two Kevins and mixed groups stay within the Director pressure cap',()=>{
  for(const extras of [['knifeThug'],['thug'],['enforcer'],['robber']]){
    const summary=fight('knifeThug',333,130,extras);
    assert(summary.starts>0);
    assert(summary.maxAttackers<=D.config.maxAttackers);
    assert(summary.maxPressure<=D.config.budget);
  }
});

if(require.main===module&&process.env.KEVIN_BENCHMARK){
  const duels=[];
  for(const seed of [701,333,2041,3991,8231]){
    for(const gap of [60,145]){
      for(const type of ['thug','knifeThug'])duels.push(fight(type,seed,gap));
    }
  }
  fs.writeFileSync(1,JSON.stringify({
    close:{healthy:decisions(60),lowHp:decisions(21)},defensive:defensiveTrials(),duels,
  },null,2)+'\n');
  process.exit(0);
}

test('contacts can connect independently and never extend beyond the last active frame',()=>{
  const combo=kevin(51);
  const a=start(combo.g,combo.e,'marcusCombo');
  combo.p.y+=40;
  frames(combo.g,16);
  combo.p.y=combo.e.y;
  frames(combo.g,27);
  assert.deepEqual(Array.from(a.contacts209),[1,2]);
  const missed=kevin();
  const stab=start(missed.g,missed.e,'knife');
  missed.p.y+=40;
  frames(missed.g,14);
  missed.p.y=missed.e.y;
  frames(missed.g,10);
  assert.equal(stab.kevinOutcome,'miss');
  assert.equal(stab.contacts209.size,0);
});

test('an ordinary knockdown gives Kevin no retaliatory stab roll',()=>{
  const {g,p,e}=kevin();
  g.ai=()=>{};
  g.knockDown(e,-1);
  frames(g,155);
  setApproach(g,p,e);
  g.grabRandom198={next:()=>{throw new Error('ordinary knockdown must not consume a roll');}};
  assert(!S.tryKevinDefensiveStab(g,e));
});
