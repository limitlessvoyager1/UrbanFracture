'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../tools/qa242/runtime.cjs');
const {N,sb}=load(242);
for(const file of ['flint351-art.js','flint-grip.js']){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),sb,{filename:file});
}
const F=1/60, T=N.Flint211;
function fixture(w,dir=1){
 const g=new N.Brawler();
 Object.assign(g,{time:4,playing:true,props:[],pending:[],locked:true});
 const e=N.actor('flint',405,484),p=g.player;
 Object.assign(e,{weapon:w,dir,cd:0,activeAt:0,inv:0});
 Object.assign(p,{x:e.x+dir*75,y:e.y,inv:0,dir:-dir});
 g.enemies=[e];g.reinforce=g.ai=()=>{};
 return {g,e,p};
}
test('Flint shares a fixed weapon and pose socket across the entire contact window',()=>{
 for(const weapon of ['knife','pipe','plank','woodBat'])for(const dir of [-1,1]){
  const {g,e}=fixture(weapon,dir);
  for(const heavy of [false,true]){
   e.act=null;e.cd=0;
   g.enemyAct(e,heavy?'flintHeavy':'flintWild',1,.3);
   const a=e.act;
   assert(a?.flint211);
   const definition=a.def211;
   assert.equal(definition.stages.length,heavy?1:3);
   for(const stage of definition.stages)for(let f=stage.at+.01;f<stage.end;f+=.25){
    const sample=T.world(e,a,f*F);
    const scale=N.Forest125.scale(e);
    assert(sample.front);
    assert.equal(sample.length,N.FlintGrip.length(weapon));
    assert.equal(sample.armIndex351,4);
    assert.equal(sample.hand.x,sb.FlintArmed351.frames[4].hand[0]);
    assert.equal(sample.hand.y,sb.FlintArmed351.frames[4].hand[1]);
    assert(Math.abs(Math.hypot(sample.B.x-sample.A.x,sample.B.y-sample.A.y)-sample.length*scale)<1e-7);
    assert(Math.abs(sample.B.x-e.x-dir*sample.tip.x*scale)<1e-7);
   }
   g.player.inv=0;
  }
 }
});
test('Retained weapon survives knockdown and disarm yields one ground prop',()=>{
 for(const w of ['knife','pipe','plank','woodBat']){
  const {g,e}=fixture(w);
  g.enemyAct(e,'flintWild',1,.3);
  g.knockDown(e,-1,1.45);
  assert.equal(e.act,null);
  assert.equal(e.weapon,w);
  assert.equal(N.Weapons248.drops(g).length,0);
  assert.equal(N.Weapons248.disarm(g,e,false),w);
  const [drop]=N.Weapons248.drops(g);
  assert.equal(drop.weapon,w);
  assert.equal(drop.uses,5);
  assert.equal(drop.flintDrawScale,N.Forest125.scale(e));
  g.tick(F,{});
  assert.equal(e.weapon,null);
  assert.equal(N.Weapons248.disarm(g,e,false),null);
  assert.equal(N.Weapons248.drops(g).length,1);
 }
});
test('A Flint counter drop effect transfers its scale once to the collectible',()=>{
 const {g,e}=fixture('pipe');
 const scale=N.FlintGrip.dropScale(g,e);
 const effect={kind:'droppedWeapon',weapon:e.weapon,x:e.x,y:e.y,life:2,appearAt122:g.time+3*F,flintDrawScale:scale};
 g.effects.push(effect);
 g.tick(F,{});
 assert.equal(N.Weapons248.drops(g).length,0);
 for(let f=0;f<18;f++)g.tick(F,{});
 const [drop]=N.Weapons248.drops(g);
 assert.equal(N.Weapons248.drops(g).length,1);
 assert.equal(drop.weapon,'pipe');
 assert.equal(drop.flintDrawScale,scale);
 assert.equal(drop.uses,5);
});
