'use strict';
const {test}=require('node:test');
const A=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {N,context}=require('./defense496-runtime.cjs')();
vm.runInContext(readFileSync(require('node:path').join(__dirname,'../dist/forest-grab501.js'),'utf8'),context);
const K=N.ForestGrab501;
function fixture(rear=false,face=1,type='thug'){
 const g=new N.Brawler();
 g.selectHero('forest');
 Object.assign(g,{playing:true,downtown345:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false,encounter222:null});
 g.ai=g.reinforce=g.reinforceFinancial=()=>{};
 const p=g.player;
 Object.assign(p,{x:500,y:475,dir:face,cd:0});
 const e=N.actor(type,500+face*41,475);
 Object.assign(e,{dir:rear?face:-face,entry:false,entering:false,inv:0,wakeInv:0,dormant:false,hp:300,maxHp:300});
 g.enemies.push(e);
 return {g,p,e};
}
function tick(g,n=1,input={}){for(let i=0;i<n;i++)g.tick(1/60,input);}
function hold(f){
 const {g,p,e}=f;
 A.ok(g.tryGrab(true));
 for(let i=0;i<100&&g.forestGrab501?.phase==='approach';i++)tick(g);
 A.equal(g.forestGrab501?.phase,'hold');
 A.equal(e.heldBy,null);
 A.equal(p.hold,null);
 A.equal(e.forestLock125,p.act);
 return f;
}
test('ordinary contact auto-starts and holds the opposite side in both directions',()=>{
 for(const rear of [false,true])for(const dir of [-1,1]){
  const {g,p,e}=hold(fixture(rear,dir));
  A.equal(g.forestGrab501.rear,rear);
  A.equal(Math.sign(g.gunner125.x-e.x),dir);
  A.equal(g.gunner125.dir,-dir);
  A.equal(g.command('jump',{}),false);
  A.equal(g.command('grab',{}),false);
  A.equal(g.forestGrab501.rear,rear);
  tick(g,119);
  A.equal(e.forestLock125,p.act);
  tick(g,1);
  A.equal(e.forestLock125,null);
  A.equal(g.forestGrab501.phase,'escape');
  tick(g,23);
  A.equal(g.forestGrab501,null);
  A.equal(p.act,null);
 }
});
test('four edge-triggered follow-ups hit, clear locks, and preserve the bolt until get-up',()=>{
 for(const [rear,forward,key] of [[false,false,'poison'],[false,true,'spine'],[true,true,'kick'],[true,false,'stab']]){
  const {g,p,e}=hold(fixture(rear));
  g.grabRandom198={next:()=>0};
  tick(g,1,{attack:true,right:forward});
  A.equal(g.forestGrab501?.key,key);
  if(key==='kick'){
   tick(g,62);
   A.ok(e.down&&e.forestBolt501);
   tick(g,19);
   A.equal(e.forestBolt501,undefined);
  }
  tick(g,110);
  A.ok(e.hp<280,key+' meaningful damage');
  A.equal(e.forestLock125,null);
  A.equal(g.forestGrab501,null);
  A.equal(N.Companion126.init(g).task?.kind==='grab501',false);
  if(key==='stab')A.ok(g.events.some(e=>e.type==='gunnerBite125'));
 }
});
test('poison uses class chances, halved repeat odds and five seconds',()=>{
 for(const [type,first,again] of [['thug',.4,.2],['bouncer',.25,.125]]){
  const {g,e}=fixture(false,1,type);
  let roll=first-.001;
  g.grabRandom198={next:()=>roll};
  A.equal(K.poison(g,e),true);
  A.equal(e.poison177.until,g.time+5);
  A.equal(e.poison177.attackRate,.75);
  roll=again+.001;A.equal(K.poison(g,e),false);
  roll=again-.001;A.equal(K.poison(g,e),true);
  const hp=e.hp;
  tick(g,299);
  A.equal(hp-e.hp,10);
  tick(g,2);
  A.equal(e.poison177,undefined);
 }
});
test('damage, hero switch and staging clean up the dog-owned hold',()=>{
 const {g,p,e}=hold(fixture());
 A.ok(g.damage(p,5,-1,false,{force:true,attacker:e}));
 A.equal(g.forestGrab501,null);
 A.equal(e.forestLock125,null);
 const next=hold(fixture());
 next.g.selectHero('reina');
 A.equal(next.g.forestGrab501,null);
 A.equal(next.e.forestLock125,null);
});
test('poison stab holds, yanks on frame 28, then shoves on frame 40',()=>{
 const {g,e}=hold(fixture());
 g.grabRandom198={next:()=>0};
 A.ok(g.command('attack',{}));
 tick(g,12);
 A.equal(e.hp,277);
 const heldX=e.x;
 tick(g,15);
 A.equal(e.x,heldX);
 A.equal(g.events.filter(x=>x.type==='forestPoisonYank501').length,0);
 tick(g,1);
 A.equal(g.events.filter(x=>x.type==='forestPoisonYank501').length,1);
 tick(g,11);
 A.equal(e.x,heldX);
 tick(g,2);
 A.ok(e.x>heldX);
 A.equal(g.events.filter(x=>x.type==='forestPoisonShove501').length,1);
 A.equal(e.hp,277);
});
test('Gunner continues the single rear finishing bite through frame 72',()=>{
 const {g,e}=hold(fixture(true));
 A.ok(g.command('attack',{}));
 tick(g,57);
 A.equal(g.gunner125.state,'bite');
 A.equal(e.hp,260);
 tick(g,15);
 A.equal(g.gunner125.state,'bite');
 A.equal(g.events.filter(x=>x.type==='gunnerBite125').length,1);
 tick(g,1);
 A.notEqual(g.gunner125.state,'bite');
 A.equal(e.hp,260);
});
