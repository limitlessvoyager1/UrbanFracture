'use strict';
const A=require('node:assert/strict');
const {test}=require('node:test');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const {Wanderers:W,ConquerCity:K,Practice282:P}=N;
const ids=['nails','brenna','tommy','sledge'];
const tick=(g,frames)=>{for(let i=0;i<frames;i++)g.tick(1/60,{});};
function practice(id){
 const g=new N.Brawler(),e=P.setup(g,{id,scene284:'casino-penthouse'});
 g.player.hp=g.player.maxHp=900;
 return {g,e,p:g.player};
}
test('all five Conquer district outings open with Wanderers and keep campaign scope',()=>{
 const hq=new N.Brawler();
 A.ok(K.start(hq));A.equal(hq.pending.length,0);
 A.equal(W.spawn(hq,'nails',610,480),null);
 for(const [id,d] of Object.entries(N.SyndicateBase.fieldRooms)){
  const g=new N.Brawler();
  A.ok(K.start(g));A.ok(K.deploy(g,id));A.equal(g.pending.length,2,id);
  tick(g,230);
  A.ok(g.enemies.length>0);
  A.ok(g.enemies.every(e=>W.get(e)&&!e.entry),id);
  const hero=new N.Brawler();
  A.ok(context.NeonScenes71.start(hero,d.scene));
  tick(hero,80);
  A.equal(hero.enemies.some(W.get),false,id);
  A.ok(K.returnHQ(g));
  A.equal(g.enemies.length,0,id);
 }
});
test('developer practice spawns every variant with its own HP and real actions',()=>{
 for(const [i,id] of ids.entries()){
  const {g,e,p}=practice(id);
  A.equal(e.maxHp,[85,70,75,100][i]);
  A.ok(e.practiceTarget282);
  const seen=new Set();
  for(let step=0;step<1200;step++){
   tick(g,1);
   if(e.act?.wandererMove)seen.add(e.act.wandererMove);
  }
  A.ok(seen.has(['combo','sweep','shot','crush'][i]),id);
  if(id==='tommy')A.ok(seen.has('reload'));
  A.ok(p.hp<900,id);
 }
});
test('Nails links the three-hit grab and releases its victim',()=>{
 const {g,e,p}=practice('nails');
 Object.assign(e,{x:500,y:470,activeAt:0,cd:0});Object.assign(p,{x:451,y:470,inv:0});
 A.ok(W.begin(g,e,'grab'));
 tick(g,31);
 A.equal(p.heldBy,e);
 const pair=e.act;
 tick(g,49);
 A.equal(p.heldBy,null);
 A.deepEqual(Array.from(pair.wandererContacts),[14,26,40]);
 A.ok(p.hp<=885);
});
test('Wanderers wait for a committed attack and Tommy checks friendly lanes',()=>{
 const g=new N.Brawler();
 P.setup(g,{group282:ids.map(id=>({id,count:1}))});
 const [nails,brenna,tommy,sledge]=g.enemies,p=g.player;
 Object.assign(p,{x:400,y:470,hp:900,maxHp:900});
 for(const [e,x] of [[nails,462],[brenna,500],[tommy,710],[sledge,542]])Object.assign(e,{x,y:470,activeAt:0,cd:0});
 A.equal(W.begin(g,tommy,'shot'),false);
 A.ok(W.begin(g,nails,'combo'));
 A.equal(W.begin(g,brenna,'sweep'),false);
 A.equal(W.begin(g,sledge,'crush'),false);
 for(let i=0;i<780;i++){
  tick(g,1);
  A.ok(g.enemies.filter(e=>e.act?.wandererMove&&e.act.wandererMove!=='reload').length<=1);
 }
 A.ok(g.enemies.filter(e=>e.wandererAI.count>0).length>=2);
});
