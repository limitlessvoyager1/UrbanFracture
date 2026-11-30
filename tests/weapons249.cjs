'use strict';const assert=require('node:assert/strict'),{load}=require('../tools/qa242/runtime.cjs');const {N,sb}=load(249),W=N.Weapons248;let checks=0;const ok=(v,m)=>{checks++;assert.ok(v,m)};function setup(hero='reina',type='thug'){const g=new N.Brawler();g.selectHero(hero);g.playing=true;g.enemies=[];g.pending=[];g.reinforce=()=>{};g.ai=()=>{};Object.assign(g.player,{x:480,y:480,dir:1,inv:0,cd:0});const e=N.actor(type,520,480);Object.assign(e,{hp:1000,maxHp:1000,dir:-1,inv:0,wakeInv:0,wakeArmor:0,guarding:0});g.enemies=[e];return {g,p:g.player,e};}
const heroes=['reina','broxton','nova','niko','orion'];for(const cat of ['short','long']){const P=heroes.map(h=>W.profile(h,cat));ok(new Set(P.map(p=>p.motion)).size===5,'five distinct motions '+cat);for(const h of heroes){const{g,p,e}=setup(h);e.x=p.x+(cat==='long'?109.25:69);W.equip(g,cat==='short'?'knife':'pipe');ok(g.command('attack',{}),'starts '+h+cat);const a=p.act,d=a.profile249;ok(a.total===((d.slices?.at(-1)??d.startup)+d.active+d.recovery)/60,'single authoritative timeline');a.t=(d.startup-1)/60;W.advance(g,p,a);ok(e.hp===1000,'no startup damage');for(let f=d.startup;f<d.startup+d.active;f++){a.t=f/60;W.advance(g,p,a);}ok(e.hp<1000,'visible arc contacts '+h+cat);const hp=e.hp;for(let f=(d.slices?.at(-1)??d.startup)+d.active;f<(d.slices?.at(-1)??d.startup)+d.active+d.recovery;f++){a.t=f/60;W.advance(g,p,a);ok(e.hp===hp,'no recovery contact');}ok(!g.command('attack',{}),'no early recovery cancellation');}}
for(const h of heroes.filter(h=>h!=='reina'))ok(W.profile('reina','short').startup<W.profile(h,'short').startup,'Reina fastest knife');for(const h of heroes.filter(h=>h!=='broxton'))ok(W.profile('broxton','long').startup<W.profile(h,'long').startup,'Broxton fastest long');for(const h of ['reina','broxton','niko'])for(const cat of ['short','long']){ok(W.profile('orion',cat).startup>W.profile(h,cat).startup,'Orion deliberate startup');ok(W.profile('orion',cat).recovery>W.profile(h,cat).recovery,'Orion deliberate recovery');}
for(const cat of ['short','long']){ok(W.config.profiles.orion[cat]>Math.max(...heroes.filter(h=>h!=='orion').map(h=>W.config.profiles[h][cat])),'Orion highest damage');ok(W.profile('nova',cat).startup>W.profile('orion',cat).startup,'Nova slowest');}
{const{g,p,e}=setup('nova');W.equip(g,'knife');g.command('attack',{});const a=p.act;g.damage(p,9,-1,false,{attacker:e});ok(p.act!==a&&p.hp<p.maxHp,'Nova startup interruptible');}
for(const roll of [.0,.499999,.5,.99999]){const{g,p}=setup('broxton');W.equip(g,'pipe');const old=sb.Math.random;let calls=0;sb.Math.random=()=>{calls++;return roll};g.knockDown(p,-1,1);const initial=calls;ok(!!p.heldWeapon248===(roll>=.5),'50 percent exact boundary '+roll);ok((g.weaponDrops248||[]).length===0,'lost weapon not collectible');g.knockDown(p,-1,1);ok(calls===initial,'one roll only per knockdown');sb.Math.random=old;}
for(const type of ['enforcer','bouncer','security','flint','boss','gangster','dorian']){const{g,p,e}=setup('orion',type);e.act={name:'hook',t:.3,hitAt:.35,total:1};e.wakeArmor=1;const hp=e.hp;g.damage(e,24,1,false,{attacker:p,weapon248:'pipe',weaponArmor249:true,electric:true});ok(e.hp===hp-24,'full weapon damage through armor '+type);ok(e.act===null,'armor does not suppress weapon stagger '+type);ok(e.electricHit249?.until>g.time,'electric reaction '+type);}
for(const state of ['inv','wakeInv','dormant']){const{g,p,e}=setup();e[state]=state==='dormant'?true:1;g.damage(e,24,1,false,{attacker:p,weaponArmor249:true});ok(e.hp===1000,'armor bypass preserves '+state);}
{const{g,p,e}=setup('reina','enforcer');e.guarding=1;g.damage(e,24,1,false,{attacker:p,weaponArmor249:true});ok(e.hp>976,'armor bypass preserves ordinary guard');}
for(const type of ['thug','knifeThug','biker','cop','enforcer','security','bouncer','boss','gangster','dorian','sato','akari','flint','ethan','nora','dockWorker','heavyDockWorker','spectre']){const{g,p,e}=setup('orion',type);e.shock=0;g.damage(e,3,1,false,{attacker:p,electric:true});ok(e.electricHit249?.until>g.time,'universal electric visual '+type);e.electric205={until:999,last:0,repeats:3};N.Orion205.shock(g,e,null,'test249');ok(!e.shock,'retrigger immunity unchanged '+type);}
console.log(JSON.stringify({suite:'weapon249 proficiency/armor/electric/knockdown',checks,passed:true}));
// Verify the drawn tip's reach hierarchy, not a disconnected rectangular range constant.
const reach={};for(const h of heroes){const p=N.actor(h,0,480),d=W.profile(h,'long'),a={t:0,profile249:d,dir248:1,weaponInfo248:{kind:'pipe',category:'long'}};let max=0;for(let i=0;i<100;i++){a.t=(d.startup+d.active*i/100)/60;const q=W.rig(p,a);max=Math.max(max,(q.hand[0]+Math.cos(q.angle)*q.length)*N.Forest125.scale(p)+d.step);}reach[h]=max;}ok(reach.broxton>Math.max(...heroes.filter(h=>h!=='broxton').map(h=>reach[h])),'Broxton longest actual shaft reach');ok(reach.orion<reach.broxton&&reach.orion>reach.broxton*.8,'Orion slightly shorter actual reach');
for(const h of heroes)for(const dir of [-1,1]){const{g,p,e}=setup(h);p.dir=dir;e.x=p.x+dir*90;W.equip(g,'pipe');g.command('attack',{});const a=p.act,d=a.profile249;for(let f=0;f<=d.startup+d.active+d.recovery;f++){a.t=f/60;W.advance(g,p,a);}ok(e.hp<1000,'actual weapon contact both facings '+h+dir);}
for(const kind of ['colt204','baylor237']){const{g,p,e}=setup('orion','enforcer');e[kind]=true;g.damage(e,24,1,false,{attacker:p,weaponArmor249:true});ok(e.hp===976,'bespoke boss armor bypass '+kind);}
console.log('PASS249 actual reach',JSON.stringify(reach),'both facings and bespoke armor');

for(const hz of [30,60,120])for(const dir of [-1,1])for(const weapon of ['knife','pipe']){
 const {g,p,e}=setup('forest');
 p.dir=dir;e.x=p.x+dir*175;
 const floor={id:'forest-floor',weapon,uses:3,x:p.x-dir*24,y:p.y,zone:g.zone};
 const farther={...floor,id:'farther',x:p.x+dir*38};
 const wrongLane={...floor,id:'off-lane',x:p.x,y:p.y+70};
 W.drops(g).push(floor,farther,wrongLane);
 ok(!W.equip(g,weapon),'Forest cannot equip foreign weapons');
 ok(g.command('pickup',{}),'Forest scoops with the normal pickup input');
 const a=p.act;
 assert.equal(a.weapon248,'pickupThrow');
 assert.equal(p.dir,-dir,'Forest turns toward the dropped object');
 ok(!g.command('pickup',{}),'a second input cannot duplicate the throw');
 let collects=0,releases=0,previous=false;
 for(let tick=0;tick<Math.ceil(hz*.95);tick++){
  g.tick(1/hz,{});
  assert(!p.heldWeapon248,'Forest never equips a scooped weapon');
  if(a.taken248&&!previous){
   assert(a.t+1e-7>=W.forestThrow.pickup);
   ok(!W.drops(g).includes(floor),'pickup frame consumes the nearest in-lane drop');
   collects++;
  }
  previous=!!a.taken248;
  if(a.thrown248&&releases===0){
   const shot=g.thrownWeapons248[0];
   assert(a.t+1e-7>=W.forestThrow.release);
   assert.equal(shot?.w,weapon);
   assert.equal(shot.dir,dir,'throws in facing at button press');
   assert(!shot.charged);
   releases++;
  }
 }
 assert.equal(collects,1);
 assert.equal(releases,1);
 assert.equal(e.hp,984,'the projectile does normal throw damage');
 assert(!p.act&&!p.weaponAction248);
 ok(W.drops(g).includes(farther)&&W.drops(g).includes(wrongLane),'only one eligible weapon was consumed');
}
for(const phase of ['before pickup','after pickup','after release']){
 const {g,p,e}=setup('forest');
 const floor={id:'forest-floor',weapon:'knife',uses:4,x:p.x+24,y:p.y,zone:g.zone};
 W.drops(g).push(floor);
 ok(g.command('pickup',{}),'starts interruptible scoop');
 const a=p.act;
 const time={'before pickup':.1,'after pickup':.32,'after release':.47}[phase];
 while(a.t<time-1e-7)g.tick(1/60,{});
 g.damage(p,9,-1,false,{attacker:e});
 g.tick(1/60,{});
 assert.notEqual(p.act,a);
 assert.equal(W.drops(g).filter(q=>q.id===floor.id).length,phase==='after release'?0:1);
 assert(!p.heldWeapon248);
}
console.log('PASS248 Forest one-button pickup, automatic projectile, interruption and cleanup at three tick rates');
