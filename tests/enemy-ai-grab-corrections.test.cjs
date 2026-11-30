const test=require('node:test');
const assert=require('node:assert/strict');
const {N}=require('./enemy-rework-runtime.cjs')();
const F=1/60;

function setup(type, gap=42){
 const g=new N.Brawler(),p=g.player,e=N.actor(type,440-gap,470);
 Object.assign(g,{time:4,playing:true,difficulty:'normal',camera:0,pending:[],props:[],enemies:[e]});
 Object.assign(p,{x:440,y:470,dir:-1,inv:0,wakeInv:0,cd:0});
 Object.assign(e,{dir:1,activeAt:0,cd:0,inv:0});
 g.ai=g.reinforce=()=>{};
 return {g,p,e};
}
function step(g,n,input={}){
 for(let i=0;i<n;i++)g.tick(F,input);
}
function until(g,condition){
 for(let i=0;i<600;i++){
  if(condition())return;
  step(g,1);
 }
 assert.fail('simulation did not reach expected state');
}

test('ordinary fighters can be grabbed when the actual get-up ends',()=>{
 for(const type of ['thug','knifeThug','biker','cop','flint','sato','akari','robber','enforcer','boss']){
  const {g,p,e}=setup(type);
  p.act={name:'throw',victim:e};
  g.knockDown(e,-1,1.45,true);
  assert.equal(N.Grab223.targetAllowed(g,e),false,type);
  p.act=null;
  until(g,()=>!e.down&&N.Grab223.state(e).stoodAt!=null);
  if(['enforcer','boss'].includes(type)){
   assert.equal(N.Grab223.targetAllowed(g,e),false,type);
   assert(Math.abs(N.Grab223.state(e).protectionUntil-g.time-1.2)<1e-9,type);
  }else{
   assert.equal(e.grabImmune,0,type);
   assert(N.Grab223.targetAllowed(g,e),type);
   assert(g.acquireGrab(e,false),type+' native grab');
   assert.equal(p.hold?.victim,e,type);
  }
 }
});

test('Akari cannot turn or cut short the 39-frame missed high kick or intercept',()=>{
 for(const [name,kind] of [['martialHigh','high'],['martialIntercept212','intercept']]){
  const {g,p,e}=setup('akari');
  assert.equal(N.Martial212.definition(e,kind).missRecovery,39);
  p.jump=.48;p.jumpVx=-100;p.jumpApex=75;
  const audit=N.Audit135.init(g),director=N.Director148.init(g);
  audit.airborne135=true;
  director.airPlan={serial:audit.airSerial,allow:true};
  director.jumpAt=g.time-.4;
  g.enemyAct(e,name,1,.2,{antiAir:true});
  const a=e.act;
  assert(a);
  p.x=e.x-140;
  step(g,28);
  assert.equal(a.contacts212.size,0);
  assert(Math.abs((a.total-a.recoveryStart212)*60-39)<1e-7);
  g.enemyAct(e,'martialCombo',1,.2);
  assert.equal(e.act,a);
  assert.equal(e.dir,1);
  until(g,()=>!e.act);
 }
});

test('the martial counter classifies the Nightshade flying kick and skips baton and laser contacts',()=>{
 const classify=N.Martial212.classify;
 for(let stage348=0;stage348<4;stage348++){
  const a={name:'choreo348',move348:'melee',stage348,hitAt:Infinity,definition257:{start:25}};
  assert.equal(classify(a),stage348===3?'kick':null);
  assert.equal(N.Plane304.contactTime(a),25/60);
 }
 assert.equal(classify({name:'laser',orion205:true,kind205:'beam'}),null);
 assert.equal(classify({name:'throwWeapon',weapon:'pipe',weapon248:'throw'}),null);
});

test('Carmen spray uses a visible commitment, 0.8s stun, 1.2s impaired movement and shared grace',()=>{
 const {g,p,e}=setup('cop',75);
 g.enemyAct(e,'carmenSpray',1,.2);
 assert.equal(e.act?.name,'carmenSpray');
 until(g,()=>!!p.pepperImpairedUntil);
 const start=g.time;
 assert(Math.abs(p.pepperImpairedUntil-start-2)<1e-9);
 assert(Math.abs(p.shockImmune210-start-5)<1e-9);
 assert(p.stun>.75);
 const x=p.x;
 step(g,40,{right:true,run:true});
 assert.equal(p.x,x);
 until(g,()=>p.stun<=0);
 step(g,8,{right:true,run:true});
 assert(p.x>x);
 assert.equal(p.running,false);
 assert.equal(N.Enemies210.shock(g,p,1.2),false);
 until(g,()=>g.time>=start+5);
 assert(N.Enemies210.shock(g,p,1.2));
});

test('Jesse switches permanently to a protected knife when disarmed during a grab',()=>{
 const {g,p,e}=setup('robber');
 assert(g.acquireGrab(e,false));
 g.command('pickup',{});
 assert(N.Jesse213.state(e).gunTaken);
 assert.equal(e.weapon,'knife');
 assert.equal(N.Weapons248.canSteal(g,e),false);
 assert.equal(N.Jesse213.disarmGun(g,e),false);
 g.release(p);
 Object.assign(e,{cd:0,stun:0,recovering:0,standingLock:0});
 e.ammo=6;
 g.enemyAct(e,'gunFire',1,.5);
 assert(!e.act);
 N.Jesse213.ai(g,e,F);
 assert.equal(e.act?.name,'robberStab');
});

test('Jesse keeps the gun and cannot lose it after the knife is stolen',()=>{
 const {g,p,e}=setup('robber');
 assert.equal(N.Weapons248.steal(g,e)?.kind,'knife');
 assert.equal(N.Jesse213.disarmGun(g,e),false);
 p.x=e.x+300;
 e.stun=0;
 until(g,()=>{N.Jesse213.ai(g,e,F);return e.act?.name==='gunFire';});
});

test('Flint builds exertion across missed attacks, then has a punishable winded beat',()=>{
 const {g,p,e}=setup('flint');
 e.weapon='bat';
 const near=e.x+80;
 const s=N.Flint211.state(e);
 for(let i=0;i<6&&!(s.windedUntil>g.time);i++){
  until(g,()=>e.cd<=1e-8&&e.recovering<=0);
  p.x=near;
  g.enemyAct(e,'flintWild',1,.2);
  assert(e.act,JSON.stringify({cd:e.cd,stun:e.stun,recovering:e.recovering,denied:e.denied135,flint:N.Flint211.state(e).lastDenied}));
  p.x=e.x+470;
  until(g,()=>!e.act);
 }
 assert(s.windedUntil>g.time);
 assert.equal(e.guarding,0);
 g.enemyAct(e,'flintHeavy',1,.2);
 assert.equal(e.act,null);
 assert(N.Grab223.targetAllowed(g,e));
});
