'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {N}=require('./enemy-rework-runtime.cjs')(),J=N.Jesse213,F=1/60;
function setup(hero='reina',dir=1){
 const g=new N.Brawler();g.selectHero(hero);
 const p=g.player,e=N.actor('robber',450,470);
 Object.assign(g,{time:4,playing:true,props:[],pending:[],locked:true,enemies:[e]});
 Object.assign(e,{dir,ammo:6,maxAmmo:6,cd:0,activeAt:0,inv:0});
 Object.assign(p,{x:e.x+dir*300,y:e.y,dir:-dir,inv:0,wakeInv:0,cd:0});
 g.reinforce=g.ai=()=>{};
 return {g,e,p};
}
function step(g,n,input={}){for(let i=0;i<n;i++)g.tick(F,input);}
function align(g,e,n=75){J.ai(g,e,F);for(let i=0;i<n;i++){step(g,1);J.ai(g,e,F);}}
test('Jesse resets continuous alignment before authorizing a 50-frame first draw and aim',()=>{
 const {g,e,p}=setup();
 align(g,e,74);assert.equal(e.act,null);
 p.y+=35;step(g,1);J.ai(g,e,F);p.y=e.y;
 align(g,e,74);assert.equal(e.act,null);
 step(g,1);J.ai(g,e,F);
 assert.equal(e.act?.name,'gunFire');
 assert.equal(e.act.hitAt,50*F);
 assert.equal(e.act.drawFrames213,32);
});
test('Interruption during draw creates no projectile and consumes no ammo',()=>{
 const {g,e,p}=setup();align(g,e);step(g,16);
 assert(g.damage(e,1,-1,false,{force:true,attacker:p}));
 step(g,70);
 assert.equal(e.ammo,6);assert.equal(g.projectiles.length,0);
 assert.equal(!!J.state(e).drawn,false);
});
test('A visible round leaves at discharge and resolves a hit only after traveling, in both directions',()=>{
 for(const dir of [-1,1]){
  const {g,e,p}=setup('reina',dir);const hp=p.hp;
  align(g,e);const a=e.act,m=J.muzzle(g,e,a);
  step(g,49,{block:true});assert.equal(e.ammo,6);
  step(g,1,{block:true});const k=g.projectiles[0];
  assert.equal(k?.jesseBullet,true);assert.equal(k.x,m.x);assert.equal(k.screenY,m.y);
  assert.equal(e.ammo,5);assert.equal(p.hp,hp);
  step(g,30,{block:true});
  assert(p.hp<hp,'ordinary block does not stop the shot');assert.equal(g.projectiles.length,0);
  align(g,e);
  assert.equal(e.act?.hitAt,18*F);assert.equal(e.act.drawFrames213,0);
 }
});
test('Every hero can react to visible aim with native movement or dodge',()=>{
 for(const hero of Object.keys(N.HEROES)){
  const {g,e,p}=setup(hero);
  align(g,e);
  const hp=p.hp;
  if(hero==='nightshade'){
   step(g,34);
   step(g,73,{down:true});
  }else{
   step(g,50);
   assert(g.projectiles[0]?.jesseBullet);
   g.command('dodge',{down:true});
   step(g,57);
  }
  assert.equal(p.hp,hp,hero);
 }
});
test('Locked shots miss a changed lane and stop at intervening cover',()=>{
 for(const mode of ['lane','cover']){
  const {g,e,p}=setup(),hp=p.hp;
  align(g,e);const a=e.act;
  if(mode==='lane')p.y-=38;
  step(g,50);const k=g.projectiles[0];assert(k?.jesseBullet);
  assert.equal(k.y,a.aimY);
  if(mode==='cover')g.props.push({x:k.x+55,y:e.y,solid:true,hp:100,width205:30,height205:205});
  step(g,60);assert.equal(p.hp,hp);assert.equal(g.projectiles.length,0);
  if(mode==='cover')assert.equal(J.state(e).lastResult.reason,'solid cover');
 }
});
test('Normal Director denies an overlapping gun commitment',()=>{
 const {g,e,p}=setup();
 p.x=480;e.x=180;
 const other=N.actor('robber',780,e.y);
 Object.assign(other,{activeAt:0,cd:0,ammo:6});
 g.enemies.push(other);
 J.state(e).laneSince=g.time-2;
 g.enemyAct(e,'gunFire',1,.5);assert.equal(e.act?.name,'gunFire');
 J.state(other).laneSince=g.time-2;
 g.enemyAct(other,'gunFire',1,.5);assert.equal(other.act,null);
 assert.equal(other.denied135?.reason,'one firearm commitment');
 step(g,50);assert(g.projectiles[0]?.jesseBullet);
 assert(Math.abs(g.gunCoordinator213.readyAt-g.gunCoordinator213.lastShot-.60)<1e-8);
});
