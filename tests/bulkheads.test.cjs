'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {N}=require('./enemy-rework-runtime.cjs')();
const K=N.ConquerCity,B=N.Bulkheads;
const frames=(g,n,input={})=>{while(n--)g.tick(1/60,input);};

function boot(id){
 const g=new N.Brawler();
 assert.ok(K.start(g));
 g.player.hp=69;
 assert.ok(B.start(g,id));
 g.player.hp=g.player.maxHp=1000;
 g.ai=()=>{};
 frames(g,330);
 return g;
}

function setup(id,dx=55,y=480){
 const g=boot(id),p=g.player,e=g.enemies[0];
 for(const a of [p,e])Object.assign(a,{act:null,cd:0,stun:0,shock:0,down:0,flight:null,entry:null,
  inv:0,wakeInv:0,heldBy:null,hold:null,activeAt:0});
 g.props=[];
 Object.assign(e,{x:650,y:480,dir:-1});
 Object.assign(p,{x:650-dx,y,dir:1,blocking:false});
 return {g,p,e};
}
test('all solo, duo and trio outings use only the selected Bulkheads and have the specified HP',()=>{
 const health={'big-lou':130,grizzly:140,leona:120};
 assert.equal(Object.keys(B.encounters).length,7);
 for(const [id,roster] of Object.entries(B.encounters)){
  const g=boot(id);
  assert.deepEqual(Array.from(g.enemies,e=>[e.bulkhead,e.maxHp]),Array.from(roster,key=>[key,health[key]]));
  assert.equal(g.pending.length,0);
  assert.equal(B.spawn(g,'grizzly',500,480),null);
  for(const e of g.enemies)g.damage(e,1000,1,true,{attacker:g.player,force:true});
  frames(g,160);
  assert.equal(g.zoneClear,true);
  assert.ok(K.retryDistrict(g));
  assert.equal(g.syndicateBase.review.bulkheads,id);
  assert.ok(K.returnHQ(g));
  assert.ok(K.safe(g));
  assert.equal(g.player.hp,69);
 }
 assert.equal(B.start(new N.Brawler(),'trio'),false);
});
test('Big Lou hits a different plane with his sweep and his pull confirms a synchronized finish',()=>{
 const {g,p,e}=setup('big-lou',172,528);
 assert.ok(B.begin(g,e,'sweep'));
 const hp=p.hp;
 frames(g,37);
 assert.ok(p.hp<hp);
 const snare=setup('big-lou',196);
 assert.ok(B.begin(snare.g,snare.e,'snare'));
 frames(snare.g,36);
 assert.ok(snare.p.heldBy===snare.e);
 assert.equal(snare.p.pairVisual?.action,snare.e.act);
 frames(snare.g,72);
 assert.equal(snare.p.heldBy,null);
 assert.equal(snare.p.pairVisual,null);
 assert.ok(snare.p.hp<1000);
});
test('Grizzly uses a fixed splash landing and gives a long whiff punish',()=>{
 const {g,p,e}=setup('grizzly',132,501);
 assert.ok(B.begin(g,e,'splash'));
 const target={...e.act.bulkheadTarget};
 assert.ok(Math.abs(target.y-480)<=11);
 p.y=447;p.x=335;
 frames(g,53);
 assert.equal(p.hp,1000);
 assert.equal(e.act.bulkheadMove,'splash');
 assert.equal(e.act.bulkheadTarget.y,target.y);
 assert.ok(e.act.total-e.act.t>.8);
});
test('all confirmed holds finish without leaving the hero linked and Leona applies leg break',()=>{
 for(const [id,move,reach] of [['big-lou','choke',55],['grizzly','sit',56],['leona','suplex',53],['leona','legLock',110]]){
  const {g,p,e}=setup(id,reach);
  assert.ok(B.begin(g,e,move));
  frames(g,42);
  assert.ok(p.heldBy===e,move);
  frames(g,96);
  assert.equal(p.heldBy,null,move);
  assert.equal(p.pairVisual,null,move);
  assert.ok(p.hp<1000,move);
  if(move==='legLock')assert.ok(N.Niko185.liveStatus(g,p,'leg'));
 }
});
test('Leona guard distinguishes punches from kicks and exposes whiff recovery',()=>{
 for(const [name,injury] of [['palmStrike','arm'],['runKick','concussion']]){
  const {g,p,e}=setup('leona');
  assert.ok(B.begin(g,e,'guard'));
  frames(g,11);
  const hp=e.hp;
  g.damage(e,12,1,false,{attacker:p,action169:{name}});
  assert.equal(e.hp,hp);
  assert.ok(p.heldBy===e);
  frames(g,62);
  assert.ok(N.Niko185.liveStatus(g,p,injury));
 }
 const {g,p,e}=setup('leona');
 assert.ok(B.begin(g,e,'guard'));frames(g,37);
 const hp=e.hp;
 g.damage(e,12,1,false,{attacker:p,action169:{name:'palmStrike'}});
 assert.ok(e.hp<hp);
 assert.equal(p.heldBy,null);
});
test('Bulkheads reject even special grabs and resist normal knockdowns while taking damage',()=>{
 const {g,p,e}=setup('big-lou',35);
 assert.equal(g.tryGrab(false),false);
 assert.ok(p.stun>0);
 assert.equal(g.acquireGrab(e,false,true,true),false);
 assert.equal(p.hold,null);
 assert.equal(g.launch(e,1,18),false);
 const hp=e.hp,starting=e.x;
 assert.ok(g.damage(e,12,1,true,{attacker:p}));
 assert.ok(e.hp<hp);
 assert.equal(e.down,0);
 assert.ok(e.x-starting<3);
});
test('an interrupted held sequence releases the hero immediately',()=>{
 const {g,p,e}=setup('grizzly');
 assert.ok(B.begin(g,e,'sit'));
 frames(g,28);
 assert.ok(p.heldBy===e);
 g.damage(e,300,1,true,{force:true,attacker:p});
 assert.equal(p.heldBy,null);
 assert.equal(p.pairVisual,null);
});
test('ordinary attacks connect, and a blocked dropkick retains its long recovery',()=>{
 for(const [id,key,reach] of [['big-lou','knuckle',53],['grizzly','crash',137],['grizzly','splash',129],
  ['leona','dropkick',113],['leona','punch',54]]){
  const {g,p,e}=setup(id,reach);
  assert.ok(B.begin(g,e,key));
  frames(g,52);
  assert.ok(p.hp<1000,key);
 }
 const {g,p,e}=setup('leona',113);
 assert.ok(B.begin(g,e,'dropkick'));
 frames(g,29,{block:true});
 assert.ok(p.hp>975&&p.hp<1000);
 assert.equal(p.down,0);
 assert.ok(e.act.total-e.act.t>.7);
});
test('shipped pose atlases load and the renderer registers the correct image',async()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const {context}=require('./enemy-rework-runtime.cjs')();
 context.Image=class{
  set src(url){
   assert.match(url,/^assets\/bulkheads\/[a-z-]+\.webp$/);
   const img=fs.readFileSync(path.join(__dirname,'../artwork',url));
   assert.equal(img.toString('ascii',0,4),'RIFF');
   assert.equal(img.toString('ascii',8,12),'WEBP');
   this.url=url;this.naturalWidth=2720;this.onload();
  }
 };
 context.PolishedSprites={ready:Promise.resolve()};
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/bulkheads-view.js'),'utf8'),context);
 const V=context.BulkheadsView;
 await V.ready;
 for(const [id,p] of Object.entries(B.profiles)){
  let row;
  const c={save(){},restore(){},scale(){},drawImage(...args){row=args;}};
  assert.ok(V.draw(c,{bulkhead:id,hp:p.hp}));
  assert.ok(row[0].url.endsWith(id+'.webp'));
  assert.deepEqual(row.slice(1,5),[0,0,340,296]);
 }
});
