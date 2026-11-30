const {test}=require('node:test');
const assert=require('node:assert/strict');
const {N}=require('./enemy-rework-runtime.cjs')();
const M=N.Martial212;
function setup(type='sato',distance=60,dir=1){
 const g=new N.Brawler(),e=N.actor(type,460,470),p=g.player;
 Object.assign(g,{time:4,playing:true,props:[],pending:[],enemies:[e],camera:0});
 Object.assign(e,{dir,activeAt:0,cd:0,inv:0});
 Object.assign(p,{x:e.x+dir*distance,y:e.y,dir:-dir,inv:0,wakeInv:0,cd:0});
 g.ai=g.reinforce=()=>{};
 return {g,e,p};
}
function tick(g,n,hz=60){
 for(let i=0;i<n;i++)g.tick(1/hz,{});
}
test('Saito has 90 HP and owns three distinct offensive kick windows',()=>{
 const {e}=setup();
 assert.equal(e.hp,90);
 const d=M.definition(e,'combo');
 assert.deepEqual(Array.from(d.stages,q=>[q.at,q.end]),[[16,20],[29,33],[43,48]]);
 assert.equal(Math.round(d.total*60),75);
 assert.deepEqual(Array.from(d.damage),[8,9,14]);
 const akari=M.definition({type:'akari'},'combo');
 assert.deepEqual(Array.from(akari.stages,q=>[q.at,q.end]),[[11,15],[35,39],[64,69]]);
 assert.equal(akari.missRecovery,undefined);
});
test('legacy sliding attack cannot start through AI or direct action entry for Saito',()=>{
 const {g,e}=setup();
 for(const name of ['martialCounter','martialFlip','dashPunch','weaponRush','hook']){
  assert.equal(g.enemyAct(e,name,.72,.25,{damage:15}),false);
  assert.equal(g.start(e,name,.72,.25,{damage:15}),false);
  assert.equal(e.act,null);
 }
});
test('restored legacy dash is cleared before contact while native kicks still run',()=>{
 const {g,e,p}=setup();
 const hp=p.hp;
 e.act={name:'dashPunch',t:.24,total:.7,hitAt:.25,damage:150,reach:200};
 tick(g,2);
 assert.equal(e.act,null);
 assert.equal(p.hp,hp);
 assert(g.enemyAct(e,'martialCombo',1,.2)!==false);
 assert(e.act?.martial212);
});
test('live Saito AI uses authored offense at close and mid range',()=>{
 const actions=new Set();
 for (const distance of [58,191]) {
  for (let i=0;i<100;i++) {
   const {g,e}=setup('sato',distance);
   N.Brawler.prototype.ai.call(g,e,1/60);
   if (e.act) {
    assert(e.act.martial212,e.act.name);
    actions.add(e.act.name);
   }
  }
 }
 assert(actions.has('martialCombo'));
 assert(actions.has('martialFly'));
});
test('planted kick opener lands without forward slide or early contact in either facing',()=>{
 for(const dir of [-1,1]){
  const {g,e,p}=setup('sato',49,dir),x=e.x,hp=p.hp;
  g.enemyAct(e,'martialCombo',1,.2);
  const a=e.act;
  tick(g,15);
  assert.equal(p.hp,hp);
  tick(g,2);
  assert(p.hp<hp);
  assert.equal(a.contacts212.size,1);
  assert.equal(e.x,x);
  tick(g,32);
  assert.equal(Math.round(a.total*60),75);
  assert.equal(e.x,x);
 }
});
test('whiffed opener releases the remaining combo contacts and gets full miss recovery',()=>{
 const {g,e,p}=setup('sato',350),hp=p.hp;
 g.enemyAct(e,'martialCombo',1,.2);
 const a=e.act;
 tick(g,22);
 assert.equal(Math.round((a.total-a.recoveryStart212)*60),38);
 p.x=e.x+48;
 tick(g,40);
 assert.equal(p.hp,hp);
});
test('flying kick stays grounded in the windup and locks its facing and lane',()=>{
 for(const hz of [30,60,120])for(const dir of [-1,1]){
  const {g,e,p}=setup('sato',184,dir),x=e.x,y=e.y,hp=p.hp;
  g.enemyAct(e,'martialFly',1,.2);
  const a=e.act;
  tick(g,Math.floor(13*hz/60),hz);
  assert.equal(e.x,x);
  assert.equal(p.hp,hp);
  p.y+=38;
  tick(g,Math.ceil(22*hz/60),hz);
  assert((e.x-x)*dir>0);
  assert.equal(e.y,y);
  assert.equal(e.dir,dir);
  assert.equal(p.hp,hp);
  assert.equal(Math.round((a.total-a.recoveryStart212)*60),46);
  assert.equal(a.lift212,0);
 }
});
test('intercept can hit an airborne hero at the authored height and has a longer whiff',()=>{
 for(const miss of [false,true]){
  const {g,e,p}=setup('sato',56),hp=p.hp;
  p.jump=.48;p.jumpVx=-100;p.jumpApex=75;
  N.Audit135.init(g).airborne135=true;
  const d=N.Director148.init(g);
  d.airPlan={serial:N.Audit135.init(g).airSerial,allow:true};d.jumpAt=g.time-.4;
  g.enemyAct(e,'martialIntercept212',1,.2,{antiAir:true});
  const a=e.act;
  assert(a?.antiAir);
  assert.equal(Math.round(a.hitAt*60),10);
  if(miss)p.y+=39;
  tick(g,16);
  assert.equal(p.hp<hp,!miss);
  assert.equal(Math.round((a.total-a.recoveryStart212)*60),miss?35:25);
 }
});
