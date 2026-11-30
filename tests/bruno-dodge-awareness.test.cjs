const { test } = require('node:test');
const assert = require('node:assert/strict');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const awareness=N.BrunoDodgeAwareness;
const D=N.Director148;
const { Reader }=require('../dist/gamepad.js');

function fixture(dir=1){
  const g=new N.Brawler();
  g.difficulty='normal';
  g.playing=true;
  g.time=2;
  g.camera=0;
  g.props=[];
  g.pending=[];
  const p=g.player,e=N.actor('enforcer',450,470);
  Object.assign(e,{dir,activeAt:0,cd:0});
  Object.assign(p,{x:e.x+dir*48,y:e.y,dir:-dir,act:null,down:0,inv:0,wakeInv:0,stun:0,cd:0});
  g.enemies=[e];
  return{g,p,e};
}
function frames(g,n){
  for(let i=0;i<n;i++)g.tick(1/60,{});
}
function readyPlayer(p,e,distance=58){
  Object.assign(p,{x:e.x+e.dir*distance,y:e.y,dir:-e.dir,inv:0,wakeInv:0,
    act:null,cd:0,dodgeCd:0,defense:100,stun:0,down:0});
}
function dodge(g,p,e){
  readyPlayer(p,e);
  g.command('dodge',e.dir===1?{left:true}:{right:true});
  assert.equal(p.act?.name,'dodge');
  frames(g,22);
  assert((p.x-e.x)*e.dir<0);
}
function count(g){
  return awareness.debug(g)[0].rearDodges;
}
function populate(g,p,e,n){
  const normal=g.ai;
  g.ai=()=>{};
  for(let i=0;i<n;i++)dodge(g,p,e);
  g.ai=normal;
  Object.assign(e,{cd:0,stagger:0,turnLock:0});
  p.inv=p.wakeInv=0;
}

test('only finished front-to-rear dodges count, once each and in either facing',()=>{
  for(const dir of [-1,1]){
    const {g,p,e}=fixture(dir);
    g.ai=()=>{};
    p.x=e.x-dir*40;
    frames(g,25);
    assert.equal(count(g),0);
    readyPlayer(p,e);
    p.defense=0;
    g.command('dodge');
    assert(!p.act);
    readyPlayer(p,e);
    p.dir=dir;
    g.command('dodge');
    frames(g,23);
    assert.equal(count(g),0);
    e.x=450;
    e.dir=dir;
    readyPlayer(p,e);
    g.command('dodge');
    const a=p.act;
    frames(g,23);
    assert.equal(count(g),1);
    g.finishHeroAction(p,a);
    assert.equal(count(g),1);
    e.dormant=true;
    dodge(g,p,e);
    assert.equal(count(g),1);
  }
});

test('two and three rear dodges reach each pivot threshold and only roll once per decision',()=>{
  for(const [n,roll,expected] of [[1,.1,false],[2,.199,true],[2,.2,false],[3,.349,true],[3,.35,false]]){
    const {g,p,e}=fixture();
    populate(g,p,e,n);
    let rolls=0;
    g.grabRandom198={next:()=>{rolls++;return roll;}};
    assert.equal(awareness.respond(g,e),expected);
    assert.equal(awareness.respond(g,e),false);
    assert.equal(rolls,n===1?0:1);
    if(!expected)continue;
    const hp=p.hp;
    const a=e.act;
    assert.equal(a.name,'brunoDefensivePivot');
    assert.equal(Math.round(a.total*60),22);
    g.ai=()=>{};
    frames(g,11);
    assert.equal(e.dir,1);
    frames(g,2);
    assert.equal(e.dir,-1);
    assert.equal(p.hp,hp);
    assert.equal(e.inv,0);
    assert(!N.Enemies210.armored(e));
  }
});

test('four rear dodges choose the rear elbow or pivot, decay, and respect the six-second elbow cooldown',()=>{
  for(const [roll,expected] of [[.19,'brunoBackElbow'],[.20,'brunoDefensivePivot'],[.649,'brunoDefensivePivot'],[.65,null]]){
    const {g,p,e}=fixture();
    populate(g,p,e,4);
    g.grabRandom198={next:()=>roll};
    assert.equal(awareness.respond(g,e),!!expected);
    assert.equal(e.act?.name??null,expected);
    if(!expected)continue;
    assert.equal(count(g),2);
    if(roll<.2)assert.equal(e.brunoDodgeAwareness.elbowAt,g.time+6);
    g.time+=8;
    assert.equal(count(g),0);
    assert(!awareness.respond(g,e));
  }
  const {g,p,e}=fixture();
  populate(g,p,e,4);
  e.brunoDodgeAwareness.elbowAt=g.time+6;
  g.grabRandom198={next:()=>.1};
  assert(!awareness.respond(g,e));
  assert(!e.act);
});

test('the rear elbow has a valid seeded Director commitment and hit, block or whiff timing in both facings',()=>{
  for(const dir of [-1,1])for(const outcome of ['hit','blocked','miss']){
    const {g,p,e}=fixture(dir);
    populate(g,p,e,4);
    p.x=e.x-dir*55;
    p.dir=dir;
    g.grabRandom198={next:()=>.1};
    assert(awareness.respond(g,e));
    const a=e.act,hp=p.hp,x=p.x;
    assert.equal(D.pressure(g).rows.find(row=>row.enemy===e)?.weight,1);
    if(outcome==='miss')p.y+=40;
    if(outcome==='blocked'){p.blocking=true;p.defense=100;}
    g.ai=()=>{};
    for(let i=0;i<12;i++)g.tick(1/60,{block:outcome==='blocked'});
    assert.equal(p.hp,hp);
    for(let i=0;i<12;i++)g.tick(1/60,{block:outcome==='blocked'});
    assert.equal(a.brunoOutcome,outcome);
    assert.equal(Math.round((a.total-a.brunoRecovery)*60),outcome==='hit'?25:34);
    assert.equal(e.dir,dir);
    assert.equal(p.down,0);
    if(outcome==='hit'){
      assert(p.hp<hp);
      assert.equal(Math.round((x-p.x)*dir),30);
    }
  }
});

test('controller dodge during a committed hook or grab preserves direction, recovery, and the rear punish',()=>{
  for(const move of ['hook','bombGrab']){
    const {g,p,e}=fixture();
    populate(g,p,e,3);
    readyPlayer(p,e);
    g.enemyAct(e,move,1,.3,{enemies210:true});
    const committed=e.act;
    assert.equal(committed?.name,move);
    frames(g,13);
    const reader=new Reader();
    const pad={id:'DualSense Wireless Controller',mapping:'standard',index:0,
      axes:[-1,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    reader.sample([pad]);
    pad.buttons[1]={pressed:true,value:1};
    const input=reader.sample([pad]);
    assert.deepEqual(input.pressed,['dodge']);
    for(const key of input.pressed)g.command(key,input.held);
    assert(!reader.sample([pad]).pressed.includes('dodge'));
    const hp=p.hp;
    g.grabRandom198={next:()=>.1};
    frames(g,22);
    assert.equal(count(g),4);
    assert.equal(p.hp,hp);
    assert.equal(p.heldBy,null);
    assert.equal(e.dir,1);
    assert.equal(e.act,committed);
    assert(!awareness.respond(g,e));
    const startAt=g.time;
    for(let i=0;i<96&&!g.events.some(event=>event.type==='brunoDodgeDecision');i++)frames(g,1);
    const decision=g.events.find(event=>event.type==='brunoDodgeDecision');
    assert(decision?.accepted,move);
    assert(g.time-startAt>.65);
    assert.equal(e.act?.name,'brunoBackElbow');
  }
});

test('pressure retaliation and multiple Director commitments prevent a second response',()=>{
  const {g,p,e}=fixture();
  populate(g,p,e,4);
  e.counterAfterGuard200=true;
  let rolls=0;
  g.grabRandom198={next:()=>{rolls++;return .1;}};
  assert(!awareness.respond(g,e));
  assert.equal(rolls,0);
  e.counterAfterGuard200=false;
  for(const [type,name,hitAt] of [['thug','hook',.45],['knifeThug','knife',.85]]){
    const other=N.actor(type,p.x+42,p.y+5);
    Object.assign(other,{activeAt:0,cd:0});
    g.enemies.push(other);
    // Seed two already-admitted threats to exercise the actual budget gate.
    other.act={name,t:0,total:1.25,hitAt,active:4/60};
    D.register(g,other,other.act);
  }
  assert.equal(D.pressure(g).rows.length,2);
  assert(!awareness.respond(g,e));
  assert.equal(rolls,1);
  assert.equal(e.act,null);
  assert.equal(D.pressure(g).rows.length,2);
  assert.equal(e.brunoDodgeAwareness.lastDecision.accepted,false);
  assert.equal(count(g),4);
});

test('the approved Bruno atlas maps pivot and both-facing elbows to native clock phases',()=>{
  for(const dir of [-1,1]){
    const {g,p,e}=fixture(dir);
    populate(g,p,e,4);
    g.grabRandom198={next:()=>.1};
    assert(awareness.respond(g,e));
    const a=e.act;
    for(const [frame,active,mirror] of [[0,false,false],[10,false,true],[13,true,true],[16,true,true],[17,false,true],[45,false,false]]){
      const q=N.Attack297.plan({...e,act:{...a,t:frame/60}});
      assert.equal(q.family,'bruno');
      assert.equal(q.contact,active);
      assert.equal(!!q.mirror,mirror);
    }
  }
});

test('hitstun, knockdown and allied variants never consume an awareness decision',()=>{
  for(const condition of ['stun','down','heldBy','recovering','stagger','baylor237']){
    const {g,p,e}=fixture();
    populate(g,p,e,4);
    e[condition]=condition==='heldBy'?p:1;
    g.grabRandom198={next:()=>{throw new Error('ineligible state rolled');}};
    assert(!awareness.respond(g,e),condition);
  }
});

test('four normal dodge cooldowns fit within the rolling eight-second window',()=>{
  const {g,p,e}=fixture();
  g.ai=()=>{};
  p.defense=100;
  for(let i=0;i<4;i++){
    Object.assign(p,{x:e.x+58,y:e.y,dir:-1});
    g.command('dodge',{left:true});
    assert.equal(p.act?.name,'dodge');
    frames(g,22);
    assert.equal(count(g),i+1);
    if(i<3)frames(g,105);
  }
  assert.equal(count(g),4);
});
