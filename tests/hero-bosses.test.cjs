'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {N}=require('./enemy-rework-runtime.cjs')();
const K=N.ConquerCity,H=N.HeroBosses;
const frames=(g,n,input={})=>{while(n--)g.tick(1/60,input);};
function run(id){
 const g=new N.Brawler();
 assert.ok(K.start(g));g.player.hp=63;
 assert.ok(H.start(g,id));g.player.hp=g.player.maxHp=1000;
 g.ai=()=>{};
 frames(g,230);
 return g;
}
function setup(id,distance){
 const g=run(id),p=g.player,e=g.enemies[0];
 g.props=[];
 for(const a of [p,e])Object.assign(a,{act:null,cd:0,stun:0,shock:0,down:0,jump:0,flight:null,
  inv:0,wakeInv:0,entry:null,heldBy:null,hold:null});
 Object.assign(e,{x:650,y:480,dir:-1});
 Object.assign(p,{x:e.x-distance,y:480,dir:1,blocking:false});
 return {g,p,e};
}
test('all eight heroes have a Conquer-only solo challenge with a retry and safe return',()=>{
 assert.deepEqual(Object.keys(H.profiles).sort(),Object.keys(N.HEROES).filter(id=>id!=='kiyomi').sort());
 assert.equal(H.start(new N.Brawler(),'reina'),false);
 const hq=new N.Brawler();assert.ok(K.start(hq));assert.equal(H.start(hq,'kiyomi'),false);
 for(const [id,profile] of Object.entries(H.profiles)){
  const g=run(id);
  assert.equal(g.enemies.length,1);
  const [e]=g.enemies;
  assert.equal(e.heroBoss,id);
  assert.equal(e.maxHp,profile.hp);
  assert.equal(H.spawn(g,id,600,490),null);
  assert.equal(g.pending.length,0);
  g.damage(e,999,1,true,{attacker:g.player,force:true});
  frames(g,180);
  assert.ok(g.zoneClear,id);
  assert.ok(K.retryDistrict(g));
  assert.equal(g.syndicateBase.review.heroBoss,id);
  assert.ok(K.returnHQ(g));
  assert.ok(K.safe(g));
  assert.equal(g.player.hp,63);
 }
});
test('each signature attack connects through the native encounter action loop',()=>{
 for(const [id,key,distance] of [
  ['reina','sword',131],['broxton','lariat',128],['nova','dropkick',133],['forest','gunner',132],
  ['forest','bolts',180],['niko','heel',108],['orion','beam',210],['nightshade','shot',207],
  ['jack','rush',139]
 ]){
  const {g,p,e}=setup(id,distance);
  assert.ok(H.begin(g,e,key),id);
  frames(g,57);
  assert.ok(p.hp<1000,id+'/'+key);
 }
});
test('the paired hero-boss finishers use native hold and release on confirmed contact',()=>{
 for(const [id,move] of [['broxton','slam'],['nova','suplex'],['orion','slam']]){
  const {g,p,e}=setup(id,53);
  assert.ok(H.begin(g,e,move));
  frames(g,31);
  assert.ok(p.heldBy===e,id);
  assert.ok(p.pairVisual?.action===e.act,id);
  frames(g,67);
  assert.ok(p.hp<1000,id);
  assert.equal(p.heldBy,null);
  assert.equal(p.pairVisual,null);
 }
});
test('guard and armor are timed, hold damage can be interrupted, and a late hit is punishable',()=>{
 const {g,p,e}=setup('niko',55);
 assert.ok(H.begin(g,e,'guard'));
 frames(g,12);
 g.damage(e,20,1,false,{attacker:p});
 assert.equal(e.hp,185);
 assert.equal(e.heroChallenge.counter,true);
 frames(g,26);
 g.damage(e,20,1,false,{attacker:p});
 assert.equal(e.hp,165);
 const h=setup('broxton',55);
 assert.ok(H.begin(h.g,h.e,'slam'));frames(h.g,29);
 assert.ok(h.p.heldBy===h.e);
 h.g.damage(h.e,999,1,true,{attacker:h.p,force:true});
 assert.equal(h.p.heldBy,null);
 assert.equal(h.p.pairVisual,null);
});
test('bosses use attacks autonomously and enter their second phase at half HP',()=>{
 for(const id of Object.keys(H.profiles)){
  const g=new N.Brawler();assert.ok(K.start(g));assert.ok(H.start(g,id));
  g.player.hp=g.player.maxHp=1200;
  frames(g,760);
  const e=g.enemies[0];
  assert.ok(e.heroChallenge.count>0,id);
  assert.ok(g.player.hp<1200,id);
  e.hp=Math.floor(e.maxHp*.5);
  frames(g,260);
  assert.ok(e.heroChallenge.phase,id);
 }
});
test('boss rendering selects the original hero sprite and keeps wardrobe isolated from the player',()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const {context}=require('./enemy-rework-runtime.cjs')();
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/hero-bosses-view.js'),'utf8'),context);
 const V=context.HeroBossesView;
 const C={save(){},restore(){},translate(){}};
 for(const [id,d] of Object.entries(H.profiles)){
  const {p,e}=setup(id,60);
  let companion;
  assert.ok(V.draw(C,e,0,1,(_c,actor)=>{companion=actor;return true;}));
  assert.equal(companion.type,id);
  assert.equal(companion.costume,d.costume);
  assert.equal(p.type,'kiyomi');
  assert.notEqual(p,companion);
  assert.equal(e.type,'heroChallenge');
 }
});
test('Training lists all eight hero bosses and spawns their full combat AI',()=>{
 const g=new N.Brawler();
 const rows=N.Practice278.options(g).filter(q=>q.id.startsWith('hero-boss-'));
 assert.deepEqual(Array.from(rows,q=>q.id),Object.keys(H.profiles).map(id=>'hero-boss-'+id));
 assert.ok(rows.every(q=>q.available&&q.kind==='Boss'));
 assert.equal(N.Practice278.supported('hero-boss-kiyomi'),false);
 for(const q of rows){
  const room=new N.Brawler();
  const e=N.Practice282.setup(room,{id:q.id,scene284:'hq-training431'});
  assert.equal(room.enemies.length,1);
  assert.equal(e,room.enemies[0]);
  assert.equal(e.heroBoss,H.practiceId(q.id));
  assert.equal(e.maxHp,H.profiles[e.heroBoss].hp);
  assert.equal(H.active(room),false);
  assert.equal(K.active(room),false);
  let acted=false;
  for(let i=0;i<400&&!acted;i++){
   frames(room,1);
   acted=!!e.act?.heroBossMove;
  }
  assert.ok(acted,q.id);
 }
 assert.throws(()=>N.Practice282.normalize(g,{group282:rows.slice(0,2).map(q=>({id:q.id,count:1}))}),/at most one scripted boss/);
});
