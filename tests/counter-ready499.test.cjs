'use strict';
const {test}=require('node:test'),A=require('node:assert/strict');
const {N}=require('./defense496-runtime.cjs')();
const roster=['reina','niko','broxton','nova','jack','nightshade','orion','forest'];
function captured(type,kind='punch'){
 const g=new N.Brawler();g.selectHero(type);
 Object.assign(g,{playing:true,downtown345:true,enemies:[],pending:[],props:[],items:[],encounters222Enabled:false,encounter222:null});
 g.ai=g.reinforce=g.reinforceFinancial=()=>{};
 const p=g.player;Object.assign(p,{x:500,y:475,dir:1,cd:0,defense:100});
 const e=N.actor(kind==='knife'?'knifeThug':'thug',p.x+48,p.y);
 Object.assign(e,{dir:-1,entry:false,entering:false,inv:0,wakeInv:0,dormant:false});
 g.enemies.push(e);
 g.enemyAct(e,kind,1,.3,{damage:10,reach:100});
 A.ok(g.command('counter',{}));
 A.ok(g.catchPunch(e,e.act),type+' captures '+kind);
 A.equal(p.act?.name,'counterHold248');
 A.equal(e.heldBy,p);
 return {g,p,e};
}
const tick=(g,frames)=>{for(let i=0;i<frames;i++)g.tick(1/60,{});};
test('six heroes wait eight frames and then execute their native punch and kick counters',()=>{
 for(const hero of roster.slice(2))for(const kind of ['punch','kick']){
  const {g,p}=captured(hero,kind);
  A.equal(p.act.auto248,true);
  tick(g,7);A.equal(p.act.name,'counterHold248',hero+' cue beat');
  tick(g,1);A.equal(p.act.name,hero==='jack'?'jackAction':'counterMove248',hero+' auto follow-up');
  A.equal(p.defense,75,hero+' exactly one capture debit');
 }
});
test('Jack completes the paired injury or disarm after the automatic cue',()=>{
 for(const [kind,injury] of [['punch','arm'],['kick','leg'],['knife',null]]){
  const {g,p,e}=captured('jack',kind);
  e.hp=e.maxHp=1000;
  tick(g,83);
  A.equal(p.hp,p.maxHp);
  if(injury)A.ok(e.injuries185?.[injury]?.until>g.time);
  else{
   A.equal(p.heldWeapon248?.kind,'knife');
   A.equal(e.weapon,null);
   A.equal(N.Weapons248.drops(g).length,0);
  }
  A.equal(p.hold,null);
  A.equal(e.heldBy,null);
 }
});
test('Reina and Niko hold for manual input or release at two seconds',()=>{
 for(const hero of roster.slice(0,2)){
  const {g,p,e}=captured(hero);
  A.equal(p.act.auto248,false);
  tick(g,119);A.equal(p.act.name,'counterHold248');A.equal(e.heldBy,p);
  tick(g,1);A.equal(p.hold,null);A.equal(e.heldBy,null);
  A.notEqual(p.act?.name,'counterMove248');
 }
});
test('manual heroes can select either chase-up button after a catch',()=>{
 for(const hero of roster.slice(0,2))for(const key of ['attack','special']){
  const {g,p}=captured(hero,'kick');
  tick(g,12);
  A.ok(g.command(key,{}));
  A.equal(p.act.name,'counterMove248');
  A.equal(p.act.special248,key==='special');
 }
});
test('a landed enemy hit releases either fighter and keeps the normal damage',()=>{
 for(const hero of ['reina','jack'])for(const target of ['hero','victim']){
  const {g,p,e}=captured(hero);
  const other=N.actor('thug',p.x+15,p.y);g.enemies.push(other);
  const who=target==='hero'?p:e,previous=who.hp;
  who.inv=1;
  A.equal(g.damage(who,8,1,false,{attacker:other}),false,'ignored attack preserves capture');
  A.equal(e.heldBy,p);
  who.inv=0;
  A.ok(g.damage(who,8,1,false,{attacker:other,force:true}));
  A.ok(who.hp<previous);
  A.equal(e.heldBy,null);A.equal(p.hold,null);A.equal(p.counterHold248,undefined);
  tick(g,10);A.notEqual(p.act?.name,'counterMove248');A.notEqual(p.act?.jack,'arm');
 }
});
