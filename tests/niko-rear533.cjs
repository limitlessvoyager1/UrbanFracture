'use strict';
const assert=require('node:assert/strict');
const {load}=require('../tools/qa242/runtime.cjs');
const {N}=load(533),C=N.NikoRear533.config;

function setup(dir,type,atWall=false,hp=90){
  const g=new N.Brawler();
  g.selectHero('niko');
  N.Practice282.setup(g,{id:type});
  g.ai=g.tryGrab=()=>{};
  g.bossProtected=()=>false;
  g.grabRandom198={next:()=>.99};
  const p=g.player,v=g.enemies[0];
  const x=atWall?(dir>0?g.bounds.max-68:g.bounds.min+68):400;
  Object.assign(p,{x,prevX:x,y:480,prevY:480,dir,cd:0,inv:0});
  Object.assign(v,{x:x+dir*42,y:480,dir,hp,inv:0,wakeInv:0,grabImmune:0,cd:0,activeAt:0});
  assert.ok(g.acquireGrab(v,true));
  p.act=null;
  p.cd=0;
  assert.ok(g.command('attack',dir>0?{right:true}:{left:true}));
  assert.equal(p.act.kind185,'rearLeg');
  return {g,p,v,a:p.act};
}

for(const fps of [30,60,120]){
  for(const dir of [-1,1]){
    for(const type of ['thug','enforcer']){
      for(const atWall of [false,true]){
        const {g,p,v,a}=setup(dir,type,atWall,40);
        a.bonusCap185=0;
        g.nikoRandom185={next:()=>0};
        const phases=new Set();
        for(let i=0;i<=Math.ceil(fps*C.frames/60)+2;i++){
          g.tick(1/fps,{});
          if(p.act!==a)continue;
          const s=N.NikoRear533.sample(a);
          phases.add(s.stage);
          assert.equal(p.rear533.stage,s.stage);
          assert.equal(v.rear533.stage,s.stage);
          assert.equal(v.rear533.ordinary,type==='thug');
          assert.ok(N.Niko283.ownsVisual(v));
          assert.ok(p.x>=g.bounds.min&&p.x<=g.bounds.max&&v.x>=g.bounds.min&&v.x<=g.bounds.max);
          assert.equal(p.y,v.y);
          assert.equal(v.dir,dir);
          assert.equal(v.flight,null);
          assert.equal(v.act,null);
          assert.equal(v.hp,40-(s.frame>=C.kick?14:s.frame>=C.turn?8:s.frame>=C.knee?4:0));
          assert.equal(!!v.injuries185?.leg,s.frame>=C.knee);
          assert.equal(!!v.injuries185?.concussion,s.frame>=C.turn);
          assert.equal(!!v.down,s.grounded);
          if(s.phase==='Pause')assert.ok(s.kneel===1&&s.turn===0);
        }
        assert.equal(phases.size,C.stages.length);
        assert.equal(g.events.filter(e=>e.type==='nikoRearLanding533').length,1);
        assert.deepEqual(Array.from(g.events.filter(e=>e.type==='nikoImpact185'),e=>e.contact),
          ['rear-knee533','rear-turn533','rear-kick533']);
        assert.equal(v.hp,26);
        assert.ok(!p.act&&!p.hold&&!v.pairVisual&&!v.rear533&&!v.forestLock125&&!v.heldBy);
        for(let i=0;i<fps*4;i++)g.tick(1/fps,{});
        assert.ok(!v.down&&!v.rearGround533);
      }
    }
  }
}

for(const at of [2,44,72,107]){
  const {g,p,v}=setup(1,'thug');
  for(let i=0;i<at;i++)g.tick(1/60,{});
  g.damage(p,5,-1,false,{stageHazard:true,force:true});
  g.tick(1/60,{});
  assert.ok(!p.act&&!p.hold&&!v.pairVisual&&!v.rear533&&!v.forestLock125&&!v.heldBy);
}

const {g,p,v}=setup(1,'thug',false,1);
for(let i=0;i<C.frames+2;i++)g.tick(1/60,{});
assert.equal(v.hp,0);
assert.ok(!p.act&&!v.forestLock125&&!v.heldBy);
console.log('Niko rear-forward grab passed at 30/60/120 Hz, both facings and wall edges, with ordered hits, injuries and cleanup.');
