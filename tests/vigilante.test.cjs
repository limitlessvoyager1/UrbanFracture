'use strict';
const a=require('node:assert/strict');
const {test}=require('node:test');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const K=N.ConquerCity,V=N.Vigilante,M=N.MasterItems319;
const frames=(g,n)=>{while(n--)g.tick(1/60,{});};
function field(score){
 const g=new N.Brawler();
 a.ok(K.start(g));a.ok(K.change(g,score,{developer:true,source:'developer'}));
 a.ok(K.deploy(g,'civicRetail'));
 g.enemies=[];g.pending=[];g.zoneClear=true;g.player.inv=0;g.player.wakeInv=0;
 return g;
}
function fight(score=80){
 const g=field(score),e=V.spawn(g);
 a.ok(e);g.ai=()=>{};
 return {g,e,p:g.player};
}
test('vigilante requires strictly over 60, a clear civilian outing and no live hostiles',()=>{
 a.equal(V.spawn(field(60)),null);
 a.ok(V.probability(90)>V.probability(70));
 const g=field(90);g.enemies.push(N.actor('thug',500,480));a.equal(V.spawn(g),null);
 const hq=new N.Brawler();K.start(hq);a.equal(V.spawn(hq),null);
 const {g:active,e}=fight(61);
 a.equal(e.name,'Lockwarden');a.equal(e.hp,260);a.equal(V.spawn(active),null);
});
test('ordinary cleared outings raise notoriety and a high roll starts one solo pursuit',()=>{
 const g=field(55),e=N.actor('thug',520,480);
 e.hp=0;e.fade=.9;e.settled=true;g.enemies=[e];g.settledDefeats=()=>true;
 require('node:vm').runInContext('Math.random=()=>0',context);
 frames(g,110);
 a.equal(g.campaignCity.score,64);
 a.equal(g.enemies.filter(x=>x.hp>0).length,1);
 a.ok(V.target(g));
});
test('defeat drops one substantial reward, raises notoriety and starts the long cooldown',()=>{
 const {g,e,p}=fight();
 a.ok(g.damage(e,1000,1,true,{attacker:p,force:true}));
 a.equal(g.campaignCity.score,90);a.equal(V.state(g).wait,V.rules.victoryCooldown);
 const loot=g.items.find(i=>i.kind==='blacklineBounty');
 a.ok(loot);a.ok(M.collect(g,loot));a.equal(M.state(g).wallet,12000);
 a.equal(M.collect(g,loot),false);
});
test('arrest debits cash once, applies bail to future cash and survives campaign restore',()=>{
 const {g,e,p}=fight();M.state(g).wallet=1000;
 a.ok(g.damage(p,1000,-1,true,{attacker:e,force:true}));
 a.ok(g.vigilanteArrest);a.equal(g.campaignCity.score,75);
 a.equal(V.state(g).bailDue,2500);a.equal(M.state(g).wallet,0);
 a.equal(K.returnHQ(g),false);
 frames(g,260);a.ok(K.safe(g));a.equal(g.vigilanteArrest,null);
 a.ok(V.state(g).wait<=V.rules.arrestCooldown&&V.state(g).wait>V.rules.arrestCooldown-1);
 const h=new N.Brawler();a.ok(K.start(h,K.snapshot(g)));
 a.equal(V.state(h).bailDue,2500);
 const loot=M.create(h,'blacklineBounty',h.player.x,h.player.y,'bail-test');
 a.ok(M.collect(h,loot));a.equal(V.state(h).bailDue,0);
 a.equal(M.state(h).wallet,9500);
});
test('baton, stun shot, pellet detonation, kicks and dodge use native timings',()=>{
 for(const [key,gap] of [['baton',90],['stunShot',200],['pellets',190],['runningKick',147],['slide',155]]){
  const {g,p,e}=fight();
  Object.assign(p,{x:310,y:480,inv:0,wakeInv:0});
  Object.assign(e,{x:310+gap,y:480,dir:-1,cd:0});
  const before=p.hp;
  a.ok(V.begin(g,e,key),key);frames(g,75);
  a.ok(p.hp<before,key);
 }
 const {g,p,e}=fight();
 a.ok(V.begin(g,e,'backflip',{toX:e.x+65}));frames(g,9);
 g.damage(e,20,1,false,{attacker:p});a.equal(e.hp,260);
 frames(g,15);g.damage(e,20,1,false,{attacker:p});a.ok(e.hp<260);
});
