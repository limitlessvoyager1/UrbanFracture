/* Campaign-only civilians. Encounters use the native actor, threat and damage paths. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,base=N.SyndicateBase,city=N.ConquerCity;
const roster=Object.freeze([
 ['Darnell','male','street',106,.29,.25],
 ['Marisol','female','street',102,.34,.36],
 ['Walter','male','work',83,.44,.25],
 ['Tasha','female','fitness',119,.32,.73],
 ['Brian','male','office',93,.47,.20],
 ['Yuna','female','office',91,.48,.29],
 ['Dean','male','work',91,.42,.32],
 ['Nate','male','street',112,.34,.63],
 ['Keisha','female','fitness',115,.37,.63],
 ['Greg','male','office',87,.52,.22],
 ['Mei','female','service',99,.44,.36]
].map(([name,sex,role,speed,hesitation,kicks],pose)=>Object.freeze({name,sex,role,speed,hesitation,kicks,pose})));
const melee=['knife','scalpel','dagger','shiv','bat','woodBat','pipe','plank','crowbar','metalRod','chain','stick','club','baton'];
const firearms=['pistol','revolver','shotgun','rifle','smg'];
const weapons=Object.freeze([...melee,'taser',...firearms]);
const active=g=>city.active(g)&&!city.safe(g)&&g.campaignCity.mission===g.syndicateBase?.key
 &&Object.hasOwn(base.fieldRooms,g.syndicateBase.key);
const roll=(rng,count)=>Math.min(count-1,Math.floor(rng()*count));
function available(key){
 const d=base.fieldRooms[key];
 return d?roster.filter(r=>d.tags.includes(r.role)):[];
}
function waves(g,key,rng=Math.random){
 if(!active(g)||g.campaignCity.mission!==key)return [];
 const pool=available(key);
 return Array.from({length:2},(_,wave)=>{
  const count=(wave===0&&rng()<.20?1:2+roll(rng,wave===0?2:3));
  const deck=pool.slice();
  return {civilianWave538:Array.from({length:count},()=>{
   const contact=deck.splice(roll(rng,deck.length),1)[0]??pool[roll(rng,pool.length)];
   const hp=contact.sex==='male'?71+roll(rng,10):60+roll(rng,11);
   return {contact,hp,weapon:rng()<.55?null:weapons[roll(rng,weapons.length)]};
  })};
 });
}
const practiceRoster=Object.freeze(Object.fromEntries(roster.map(contact=>['civilian-'+contact.name.toLowerCase(),contact])));
function create(g,contact,x,y,hp,weapon=null){
 const e=N.actor('civilian538',x,y);
 Object.assign(e,{civilian538:contact,name:contact.name,hp,maxHp:hp,weapon,
  ammo:firearms.includes(weapon)?3:weapon==='taser'?2:0});
 g.enemies.push(e);
 return e;
}
function spawnPractice(g,id,x,y){
 const contact=Object.hasOwn(practiceRoster,id)?practiceRoster[id]:null;
 if(!g.practice278||!contact)return null;
 return create(g,contact,x,y,contact.sex==='male'?75:65);
}
function spawnWave(g,plan){
 if(!active(g)||!plan?.civilianWave538?.length)return false;
 const p=g.player,bounds=g.bounds,lanes=g.groundBounds;
 plan.civilianWave538.forEach(({contact,hp,weapon},i)=>{
  const roomRight=p.x<(bounds.min+bounds.max)/2;
  const right=i%3!==2?roomRight:!roomRight,dir=right?-1:1;
  const x=N.clamp(p.x-dir*(192+i*42),bounds.min+35,bounds.max-35);
  const y=N.clamp(p.y+[-17,17,-29,29][i],lanes.min+5,lanes.max-5);
  const fromX=right?Math.max(x,g.camera+1000):Math.min(x,g.camera-40);
  const e=create(g,contact,fromX,y,hp,weapon);
  Object.assign(e,{dir,cd:.5+i*.17,activeAt:g.time+.3,
   entry:{fromX,fromY:y,toX:x,toY:y,t:0,speed239:184+i*9}});
  g.event('reinforcement',{enemy:e.name,civilian538:true,weapon});
 });
 return true;
}
function loadout(e){
 const k=e.weapon;
 if(firearms.includes(k)&&e.ammo>0)return {name:'gunFire',reach:k==='shotgun'?245:375,damage:k==='shotgun'?14:10,time:.69,ranged:true};
 if(k==='taser'&&e.ammo>0)return {name:'taserShot',reach:165,damage:7,time:.62,ranged:true};
 const metal=k==='baton'||N.Weapons248.category(k)==='long';
 if(metal)return {name:k,reach:k==='chain'?118:94,damage:10,time:.50};
 if(N.Weapons248.category(k)==='short')return {name:'knife',reach:65,damage:9,time:.42};
 const kick=Math.random()<e.civilian538.kicks;
 return kick?{name:'frontKick',reach:72,damage:7,time:.44}:{name:'hook',reach:62,damage:6,time:.38};
}
function route(g,e,x,y,dt,pace){
 const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);
 if(d<2){e.walk=0;return;}
 const step=Math.min(d,pace*dt),b=g.bounds,l=g.groundBounds;
 const next={x:N.clamp(e.x+dx/d*step,b.min,b.max),y:N.clamp(e.y+dy/d*step,l.min,l.max)};
 let available=next;
 if(!N.Companion126.clearPath(g,e,next)){
  const lane={x:e.x,y:N.clamp(e.y+Math.sign(dy||e.civilianLane538||1)*step,l.min,l.max)};
  if(!N.Companion126.clearPath(g,e,lane)){e.walk=0;return;}
  available=lane;
 }
 const moved=Math.hypot(available.x-e.x,available.y-e.y);
 e.x=available.x;e.y=available.y;e.walk=moved>0.01?1:0;
 e.walkPhase=(e.walkPhase+moved/87)%1;
}
function ai(g,e,dt){
 const p=g.player;
 if(e.hp<=0||e.entry||e.down||e.flight||e.stun||e.shock||e.heldBy||e.act||e.activeAt>g.time||p.hp<=0)return;
 const dx=p.x-e.x,dy=p.y-e.y,range=Math.abs(dx),f=e.civilian538;
 const group=g.enemies.filter(o=>o!==e&&o.civilian538&&o.hp>0&&!o.entry&&!o.down&&!o.flight
  &&Math.abs(o.x-p.x)<200&&Math.abs(o.y-p.y)<60).length;
 e.dir=Math.sign(dx)||e.dir;e.running=false;
 e.civilianLane538??=e.id%2?-1:1;
 if(e.civilianPlan538?.weapon!==e.weapon||e.civilianPlan538?.ranged&&!e.ammo)delete e.civilianPlan538;
 const plan=e.civilianPlan538??={...loadout(e),weapon:e.weapon};
 const min=plan.ranged?74:0,lane=plan.ranged?17:22;
 if(!p.down&&!p.heldBy&&!p.jump&&e.cd<=0&&Math.abs(dy)<lane&&range>=min&&range<plan.reach
  &&N.Companion126.clearPath(g,e,p)){
  if(Math.random()<f.hesitation*(group?.38:1)){
   e.cd=.22+Math.random()*.39;
   e.walk=0;return;
  }
  const startup=plan.time+Math.random()*.19+(group?0:.08);
  const total=startup+.43+Math.random()*.20;
  const accepted=g.enemyAct(e,plan.name,total,startup,{...plan,civilianAttack538:true,weapon:e.weapon,
   aimDir213:e.dir,plane213:e.y,aimY:p.y,events213:new Set(),maxShots:1});
  if(accepted!==false&&e.act?.civilianAttack538){delete e.civilianPlan538;e.walk=0;return;}
 }
 const reach=plan.ranged&&e.ammo>0?Math.min(160,plan.reach*.65):44;
 // Adjacent lanes spread a crowd without synchronized attack starts.
 const offset=group&&range>73?e.civilianLane538*(16+e.id%3*5):0;
 route(g,e,p.x-e.dir*reach,p.y+offset,dt,f.speed*(group?1.13:1));
}
const nativeAI=P.ai;
P.ai=function(e,dt){
 if(e.civilian538&&(this.practice278||active(this))){
  if(this.advanceEntry(e,dt))return;
  return ai(this,e,dt);
 }
 return nativeAI.call(this,e,dt);
};
const enemyHit=P.enemyHit;
P.enemyHit=function(e,a){
 if(!a.civilianAttack538||!e.civilian538||!(this.practice278||active(this)))return enemyHit.call(this,e,a);
 if(a.weapon!==e.weapon)return;
 if(a.name==='gunFire')return N.Jesse213.shot(this,e,a);
 if(a.name==='taserShot'){
  if(e.ammo<=0)return;
  e.ammo--;
  const p=this.player;
  if(!p.down&&!p.jump&&(p.x-e.x)*a.aimDir213>=0&&Math.abs(p.x-e.x)<a.reach
   &&Math.abs(p.y-a.aimY)<17&&N.Companion126.clearPath(this,e,p)
   &&this.damage(p,a.damage,e.dir,false,{attacker:e})&&!p.blocking)p.shock=Math.max(p.shock,.35);
  return;
 }
 return enemyHit.call(this,e,a);
};
N.SyndicateCivilians538={active,roster,weapons,waves,available,spawnWave,loadout,practiceRoster,spawnPractice};
})(globalThis);
