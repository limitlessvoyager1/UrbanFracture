'use strict';
const a=require('node:assert/strict');
const {test}=require('node:test');
const {N}=require('./enemy-rework-runtime.cjs')();
const K=N.ConquerCity,B=N.RivalBlades;
const frames=(g,n,inputs={})=>{while(n--)g.tick(1/60,inputs);};
function boot(id){
 const g=new N.Brawler();
 a.ok(K.start(g));a.ok(B.start(g,id));
 g.player.hp=g.player.maxHp=1000;
 frames(g,330);
 return g;
}
function setup(id,dx=55){
 const g=boot(id),p=g.player,e=g.enemies.find(B.get);
 g.ai=()=>{};
 for(const q of [p,e])Object.assign(q,{act:null,cd:0,stun:0,shock:0,down:0,flight:null,inv:0,wakeInv:0,heldBy:null,hold:null});
 Object.assign(p,{x:420,y:480,dir:1,blocking:false});
 Object.assign(e,{x:p.x+dx,y:p.y,dir:-1});
 return {g,p,e};
}
test('Conquer the City offers solo and duo encounters with no other enemies',()=>{
 for(const [id,names] of Object.entries(B.encounters)){
  const g=boot(id);
  a.deepEqual(Array.from(g.enemies,e=>e.rivalBlade),Array.from(names));
  for(const e of g.enemies){
   a.equal(e.maxHp,B.profiles[e.rivalBlade].hp);
   a.equal(N.Weapons248.drop(g,e),null);
  }
  for(const e of g.enemies)g.damage(e,1000,1,true,{force:true,attacker:g.player});
  frames(g,180);a.equal(g.zoneClear,true);
  a.ok(K.retryDistrict(g));a.equal(g.syndicateBase.review.rival,id);
  a.ok(K.returnHQ(g));a.ok(K.safe(g));
 }
 const g=new N.Brawler();
 a.equal(B.spawn(g,'harrow',450,480),null);
 a.equal(B.start(g,'wraith'),false);
});
test('Harrow uses frontal sword guard, close slash, cross and long leap',()=>{
 const {g,p,e}=setup('harrow');
 a.ok(B.begin(g,e,'guard'));frames(g,7);
 const before=e.hp;
 g.damage(e,20,1,false,{attacker:p});
 a.ok(before-e.hp<20);
 for(const [move,dx] of [['slash',55],['cross',156],['leap',217]]){
  const {g,p,e}=setup('harrow',dx),hp=p.hp;
  a.ok(B.begin(g,e,move));frames(g,34);
  a.ok(p.hp<hp,move);
 }
});
test('Dash protection ends and Wraith stops at the advertised point',()=>{
 const {g,p,e}=setup('wraith');
 const dest={x:560,y:510};
 a.ok(B.begin(g,e,'dash',{rivalDestination:dest}));
 frames(g,6);
 const hp=e.hp;
 g.damage(e,14,1,false,{attacker:p});a.equal(e.hp,hp);
 frames(g,10);a.equal(e.x,dest.x);a.equal(e.y,dest.y);
 g.damage(e,14,1,false,{attacker:p});a.ok(e.hp<hp);
});
test('Wraith throws from range and keeps her protected blades',()=>{
 const {g,p,e}=setup('wraith',200);
 const hp=p.hp;
 a.ok(B.begin(g,e,'throw'));frames(g,45);
 a.ok(p.hp<hp);
 a.equal(e.weapon,'knife');a.equal(N.Weapons248.drop(g,e),null);
});
test('Wraith stance has a trigger window, and her rear strike ignores guard',()=>{
 const {g,p,e}=setup('wraith');
 a.ok(B.begin(g,e,'stance'));frames(g,8);
 const hp=e.hp;
 g.damage(e,20,1,false,{attacker:p});a.equal(e.hp,hp);
 a.equal(e.rivalState.retaliation,true);
 a.ok(B.begin(g,e,'retaliation',{rivalDestination:{x:366,y:480}}));
 p.dir=-1;
 const prior=p.hp;
 frames(g,22,{block:true});
 a.equal(e.x,366);
 a.ok(p.hp<prior);
 const miss=setup('wraith');
 a.ok(B.begin(miss.g,miss.e,'stance'));frames(miss.g,32);
 miss.g.damage(miss.e,15,1,false,{attacker:miss.p});a.ok(miss.e.hp<95);
});
