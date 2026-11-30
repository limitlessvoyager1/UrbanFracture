'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),vm=require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const K=N.ConquerCity,C=N.Chinatown235,M=N.Martial212,W=N.Weapons248;
const tick=(g,n,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
const tao=g=>g.enemies.find(e=>e.martialArtist542);
function setup(room){
 const g=new N.Brawler();
 A.ok(K.start(g));A.ok(K.deploy(g,'chinatown-martial'));
 g.player.maxHp=g.player.hp=2000;
 if(room!==1)C.start(g,room,true);
 tick(g,300);
 return g;
}
function clear(g){
 for(const e of g.enemies){
  e.inv=e.wakeInv=0;
  A.ok(g.damage(e,e.hp+10,1,true,{force:true,attacker:g.player}));
 }
 tick(g,160);A.ok(g.zoneClear);
}
function place(g,d){
 const e=tao(g),p=g.player;
 g.enemies=[e];g.director148=null;g.camera=0;
 const clear={act:null,down:0,flight:null,heldBy:null,hold:null,stun:0,shock:0,inv:0,wakeInv:0,recovering:0,standingLock:0,guarding:0,cd:0};
 Object.assign(p,clear,{x:335,y:478,dir:1,hp:105,maxHp:105});
 Object.assign(e,clear,{x:335+d,y:478,dir:-1,activeAt:0});
 e.martial212=null;
 return {e,p};
}

test('Native Chinatown approach and dojo progression scope Tao to Conquer the City',()=>{
 const g=setup(1);
 A.equal(K.context(g).district,'chinatown-market');
 A.equal(g.zoneDefinition,C.levels[1]);
 A.equal(g.enemies.length,2);A.equal(tao(g).name,'Tao');A.equal(tao(g).maxHp,90);
 const sampled=tao(g).weapon;
 A.ok(K.retryDistrict(g));tick(g,300);A.equal(tao(g).weapon,sampled);
 clear(g);A.ok(C.travel(g,2));tick(g,400);
 A.equal(g.zoneDefinition,C.levels[2]);A.equal(tao(g).weapon,null);
 clear(g);A.ok(C.travel(g,3));tick(g,400);
 A.equal(g.zoneDefinition,C.levels[3]);A.equal(tao(g).weapon,'daoSword542');
 A.equal(g.enemies.filter(e=>e.martialArtist542).length,1);
 clear(g);A.equal(C.portals(g).length,0);A.ok(K.returnHQ(g));A.ok(K.safe(g));
 const hero=new N.Brawler();
 C.start(hero,3);
 A.deepEqual(Array.from(hero.chinatown235.pair,e=>e.name),['Saito','Akari']);
 A.deepEqual(Array.from(hero.pending,q=>q.type),Array.from(C.plans[3]));
 A.ok(!hero.enemies.some(e=>e.martialArtist542));
});

test('Tao keeps Saito’s unarmed moves and class, and applies a 10% decision interval reduction',()=>{
 const g=setup(2),e=tao(g),s=N.actor('sato',0,0);
 A.equal(N.Grab223.classify(e),N.Grab223.classify(s));A.equal(e.maxHp,s.maxHp);
 for(const name of Object.keys(M.definitions.sato))A.deepEqual(M.definition(e,name),M.definition(s,name));
 for(const n of [0,.5,1])A.ok(Math.abs(M.decisionWait(e,n)/M.decisionWait(s,n)-.9)<1e-9);
 let state=82392,count=0;
 for(let i=0;i<10000;i++){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  if(C.patrolSword(state,1))count++;
 }
 A.ok(count>1900&&count<2100,count);
});

test('Tao’s armed AI commits to a slash up close and rushes at distance through the weapon budget',()=>{
 for(const [d,kind,wind,nominal]of [[113,'sword',19,19],[212,'swordRush',23,23]]){
  const g=setup(3),{e,p}=place(g,d);
  M.ai(g,e,1/60);
  const a=e.act;
  A.equal(a.kind212,kind);A.equal(a.def212.damage[0],nominal);
  A.equal(N.Director148.category(e,a.name,a),'weaponString');
  A.equal(N.WeaponCounters122.kind(e,a),'bat');
  A.equal(Math.round(a.hitAt*60),wind);
  A.ok(!g.enemyAct(e,'martialFly',1,.4));
  g.ai=()=>{};
  const before=e.x;
  tick(g,wind-1);A.equal(p.hp,105);tick(g,3);
  A.ok(p.hp<105,'the projected blade hit in the active window');
  if(kind==='swordRush')A.ok(before-e.x>98);
  tick(g,8);A.ok(M.recovery(g,e)>0);
 }
});

test('An armed Tao can blade-block, and a native counter permanently disarms him through retry',()=>{
 const g=setup(3),{e,p}=place(g,114);
 const random=vm.runInContext('Math.random',context);
 vm.runInContext('Math.random=()=>0',context);
 p.act={name:'kiyomiPunch',t:.18,hitAt:.25,total:.38};
 M.ai(g,e,1/60);A.ok(e.act?.bladeBlock542);
 e.act=null;p.act=null;e.guarding=0;const ai=g.ai;g.ai=()=>{};
 A.ok(M.begin(g,e,'martialWeaponSlash542'));
 tick(g,14);A.ok(g.command('counter',{}));
 tick(g,79);A.equal(e.weapon,null);A.ok(e.disarmed122);
 A.ok(W.drops(g).some(w=>w.kind==='daoSword542'));
 g.ai=ai;A.ok(K.retryDistrict(g));tick(g,300);
 A.ok(tao(g));A.equal(tao(g).weapon,null);
 A.equal(W.drops(g).filter(w=>w.kind==='daoSword542').length,1);
 const {e:unarmed}=place(g,75);
 A.ok(M.begin(g,unarmed,'martialCombo'));
 vm.runInContext('Math',context).random=random;
});
