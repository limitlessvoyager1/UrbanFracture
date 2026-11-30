/* Gunner's autonomous leg bite uses the existing companion and Maul ownership. */
(function(root){'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,C=N.Companion126,T=N.GunnerTactics173,F=N.Forest125,M=N.Maul175;
if(N.Gunner499)return;
const config=Object.freeze({telegraph:.55,struggle:2,approachTimeout:2.5,mouthLocal:51.864,ankleLocal:12,contactTolerance:3,lane:8,takedown:.20});
const actors=new WeakMap(),active=new WeakMap();
// New choreography is opt-in only after BOTH source-verified presentation owners
// admit this exact victim. Candidate dog-only art cannot unlock native499.
const rollout={enabled:false};
function readyFor(g,v){
 const dog=root.Gunner499Art,victim=root.GunnerVictimView499;
 if(!rollout.enabled)return N.Gunner505?.readyFor?.(g,v)===true;
 if(!dog?.enabled||!victim?.enabled||dog.dogOnly!==false||!dog.pairRevision||dog.pairRevision!==victim.pairRevision||typeof dog.readyForPair!=='function'||typeof victim.readyForPair!=='function')return false;
 try{return dog.readyForPair(g,v,'standing-leg-bite')===true&&victim.readyForPair(g,v,'standing-leg-bite')===true;}catch{return false;}
}
function stamp(g,t,phase,start,duration){const v=t.enemy,d=g.gunner125,q={task:t,hero:g.player,dog:d,victim:v,phase,start,duration,until:start+duration,dir:t.dir499||t.dir||d.dir,mode:t.kind==='attack173'?'autonomous':'commanded'};for(const a of[d,v])if(a)actors.set(a,{...q,actor:a,id:a.id,type:a.type});return q;}
function visual(a,time){const q=a&&actors.get(a);if(!q||q.actor!==a||q.id!==a.id||q.type!==a.type||q.dog?.ai126?.task!==q.task||q.task.phase==='return'||time<q.start-1e-7||time>q.until+1e-7)return null;return{phase:q.phase,mode:q.mode,u:N.clamp((time-q.start)/Math.max(.0001,q.duration),0,1),dir:q.dir,isDog:a===q.dog,victim:q.victim,dog:q.dog,hero:q.hero};}
function clearArt(g,t){for(const a of[g.gunner125,t?.enemy])if(a&&actors.get(a)?.task===t)actors.delete(a);}
function release(g,t){const v=t?.enemy;if(!t?.auto499)return;if(v?.maulOwner175===t){delete v.maulOwner175;if(v.forestLock125===t.action499)v.forestLock125=null;}clearArt(g,t);if(active.get(g)===t)active.delete(g);}
function cancel(g,t){release(g,t);if(C.init(g)?.task===t)C.cancel(g);}
function live(g,t){const p=g.player,v=t.enemy;return p.type==='forest'&&p.hp>0&&g.enemies.includes(v)&&v.hp>0&&!v.dormant&&!v.fleeing&&!v.entering&&!v.entry&&!v.liftEntry&&!v.alleyWaiting&&!g.transition&&!g.uptownFade&&!g.finScene&&!g.alleyIntro&&!g.bossEnding&&!N.Lab149?.cinematic?.(g)&&C.available(g);}
function owned(g,t){const v=t.enemy,foreignInv=v.inv>0&&g.time+v.inv>(t.contactInvUntil499||0)+1e-6;return v.maulOwner175===t&&v.forestLock125===t.action499&&!v.down&&!foreignInv&&!v.wakeInv&&!v.heldBy&&!v.flight&&!v.jump&&!v.grappleSession119?.active&&!g.bossProtected(v);}
// Keep173's no-ordinary-auto-knockdown rule. Existing Maul hooks still own
// admission/release, but this specific leg bite holds a standing reaction.
const floor=F.floor;
F.floor=function(g,a,x){
 if(!a?.autoLegBite499)return floor(g,a,x);
 const v=a.victim,t=v?.maulOwner175;
 if(t?.action499!==a||t.phase!=='bite')return;
 if(v.down||v.flight||v.jump){cancel(g,t);return;}
 v.act=null;v.walk=0;v.stun=Math.max(v.stun||0,.1);v.stagger=Math.max(v.stagger||0,.1);
};
function contactDistance(g,t){
 const source=N.Gunner505?.contact?.(g,t);if(source)return source.distance;
 const visual=root.NightshadeWorld348?.visualFighterScale;
 const scale=f=>visual?visual(f,g):F.scale(f)*(g.zone===11?1.12:1);
 const arena=root.WrestlingArena?.ringScale?.(g,t.enemy.y)??1;
 return (config.mouthLocal*scale(g.gunner125)+config.ankleLocal*scale(t.enemy))*arena;
}
function move(g,t,dt,bite=false){const d=g.gunner125,v=t.enemy,source=N.Gunner505?.contact?.(g,t);g.gunnerDrive126=true;try{F.dogMove(g,source?.stopX??v.x-t.dir499*contactDistance(g,t),source?.stopY??v.y,dt,bite?50:T.mode(g)==='offensive'?500:430,{allowNearHero499:true});}finally{g.gunnerDrive126=false;}d.dir=t.dir499;d.z=0;d.state=bite?'bite':'run';}
const priorTask=T.tickTask;
T.tickTask=function(g,s,dt){const t=s.task;if(t?.kind!=='attack173')return priorTask(g,s,dt);
 if(!t.auto499&&!readyFor(g,t.enemy))return priorTask(g,s,dt);
 if(t.auto499&&!readyFor(g,t.enemy)){cancel(g,t);return true;}
 if(!t.auto499){if(t.enemy.maulOwner175){cancel(g,t);return true;}t.auto499=true;t.dir499=Math.sign(t.enemy.x-g.gunner125.x)||g.player.dir;t.action499={forest125:true,kind125:'maul',autoLegBite499:true,victim:t.enemy,groundY:t.enemy.y,dir125:t.dir499,events125:new Set()};t.action=t.action499;active.set(g,t);}
 const d=g.gunner125,v=t.enemy;if(!live(g,t)){cancel(g,t);return true;}
 if(t.phase==='return'){release(g,t);return priorTask(g,s,dt);}
 if(t.phase==='bite'){
  if(!owned(g,t)){cancel(g,t);return true;}
  F.floor(g,t.action499,v.x);move(g,t,dt,true);
  const age=g.time-t.contact499;stamp(g,t,'leg-bite',t.contact499,config.struggle);
  if(age+1e-7>=config.struggle){release(g,t);t.phase='return';t.returnAt=g.time;g.event('gunnerRelease499',{target:v.id});}return true;
 }
 if(!T.eligible(g,v)||!C.clearPath(g,d,v)){cancel(g,t);return true;}
 const age=g.time-t.start;if(age+1e-7<config.telegraph){d.z=0;d.state='guard';d.dir=t.dir499;stamp(g,t,'telegraph',t.start,config.telegraph);if(!t.growled499){t.growled499=true;g.event('gunnerGrowl499',{target:v.id,autonomous:true});}return true;}
 t.phase='approach499';stamp(g,t,'approach',t.start+config.telegraph,config.approachTimeout);move(g,t,dt);
 const source=N.Gunner505?.contact?.(g,t),touching=source?Math.hypot(d.x-source.stopX,d.y-source.stopY)<=source.tolerance:Math.abs((v.x-d.x)*t.dir499-contactDistance(g,t))<=config.contactTolerance&&Math.abs(d.y-v.y)<=config.lane;
 if(touching&&!t.spent){
  t.spent=true;const hp=v.hp,hitX=v.x,hitY=v.y,accepted=g.damage(v,t.damage,t.dir499,false,{attacker:g.player,gunnerAuto173:true,gunner126:true,push:6});
  if(!accepted||v.hp>=hp||v.hp<=0){t.phase='return';t.returnAt=g.time;clearArt(g,t);return true;}
  t.contact499=g.time;t.contactInvUntil499=g.time+(v.inv||0);t.phase='bite';v.maulOwner175=t;v.forestLock125=t.action499;v.act=null;v.walk=0;F.floor(g,t.action499,v.x);
  // A legal hit may push a light victim after the approach reached contact.
  // Follow only that accepted displacement and the already admitted tolerance;
  // keep the ordinary collision/path/boundary authority and every attack clock.
  const follow=source&&N.Gunner505?.contact?.(g,t);
  if(follow&&dt>0&&C.clearPath(g,d,{x:follow.stopX,y:follow.stopY})){
   const budget=Math.hypot(v.x-hitX,v.y-hitY)+source.tolerance;
   g.gunnerDrive126=true;try{F.dogMove(g,follow.stopX,follow.stopY,dt,Math.max(T.mode(g)==='offensive'?500:430,budget/dt),{allowNearHero499:true});}finally{g.gunnerDrive126=false;}
  }
  d.state='bite';d.z=0;g.event('gunnerLegBite499',{target:v.id,damage:hp-v.hp});stamp(g,t,'leg-bite',t.contact499,config.struggle);return true;
 }
 if(age>=config.telegraph+config.approachTimeout){t.phase='return';t.returnAt=g.time;clearArt(g,t);}return true;
};
// Commanded Maul and Forest177 keep every native clock, damage event and owner.
const maulTask=M.tickTask;M.tickTask=function(g,s,dt){const t=s.task,out=maulTask(g,s,dt);if(t?.kind!=='maul175')return out;if(s.task!==t||t.phase==='return'){clearArt(g,t);return out;}const phase=t.phase==='bite'?(g.time-t.contactAt<config.takedown?'takedown':'struggle'):['command','ack'].includes(t.phase)?'telegraph':t.phase==='hold177'?'held-command':'approach';const start=phase==='takedown'||phase==='struggle'?t.contactAt:g.time,duration=phase==='takedown'||phase==='struggle'?(t.biteDuration177??38/60):.1;stamp(g,t,phase,start,duration);return out;};
function reconcile(g){const t=active.get(g);if(!t)return;if(C.init(g)?.task!==t)release(g,t);else if(!live(g,t)||t.phase==='bite'&&!owned(g,t))cancel(g,t);}
const tick=P.tick;P.tick=function(dt,input={}){reconcile(this);const out=tick.call(this,dt,input);reconcile(this);return out;};
const cancelCompanion=C.cancel;C.cancel=function(g){const t=C.init(g)?.task;if(t?.auto499)release(g,t);return cancelCompanion(g);};
for(const key of['reset','selectHero']){const prior=P[key];P[key]=function(...args){const t=active.get(this);if(t)release(this,t);return prior.apply(this,args);};}
N.Gunner499={config,visual,release,contactDistance,rollout,readyFor};
})(typeof window!=='undefined'?window:globalThis);
