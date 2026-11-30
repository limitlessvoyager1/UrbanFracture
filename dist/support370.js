/* Syndicate Backup assignment 2. Shared controller; role art/moves register later. */
(function(r){'use strict';const N=r.NeonCombat,B=N.SyndicateBackup365,P=N.Brawler.prototype;
const roles=['bruiser','gunner','hammer','enforcer','cutter'];
const profiles={bruiser:{speed:105,min:28,max:64},gunner:{speed:170,min:170,max:290,plane:48},hammer:{speed:190,min:22,max:55},enforcer:{speed:135,min:64,max:112},cutter:{speed:155,min:32,max:74}};
const config={think:.08,maxLeash:600,maxChase:4,plane:24,responseGap:.22,targetGap:.5,approachRate:1.15,catchupRate:1.45};
const states=['ENTER','FOLLOW','ACQUIRE_TARGET','APPROACH_IDEAL_RANGE','POSITION','ATTACK','RECOVER','REASSESS','HITSTUN','KNOCKDOWN','DEFEATED','GET_UP','LIMP_EXIT','DISENGAGE','EXIT'];
const providers=new Map();
function hash(s){if(r.UrbanEnvironment156?.hash)return r.UrbanEnvironment156.hash(s);let x=2166136261;for(const ch of String(s)){x^=ch.charCodeAt(0);x=Math.imul(x,16777619);}return x>>>0;}
function seeded(seed){if(r.UrbanEnvironment156?.Random){const rng=new r.UrbanEnvironment156.Random(seed);return()=>rng.next();}let x=(seed>>>0)||370;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function valid(g,e){return g.enemies.includes(e)&&e.hp>0&&!e.dormant&&!e.fleeing&&!e.entry&&!e.entering&&!e.heldBy&&!e.flight&&!e.down&&!e.grappleSession119?.active&&!(e.activeAt>g.time)&&!g.bossProtected?.(e)&&Math.abs(e.x-g.player.x)<=config.maxLeash&&e.x>=(g.camera||0)-40&&e.x<=(g.camera||0)+1000;}
function availability(g,role){
 const provider=providers.get(role);
 if(!provider||provider.available?.(g)===false)return 'Unavailable here';
 return '';
}
function select(g,requestId,rng,eligible=roles.filter(k=>!B.contactBlock(g,k))){
 const seed=hash([g.environment156?.seed??g.seed??'urban-fracture',g.zone,requestId].join(':'));
 rng??=seeded(seed);
 return {role:eligible[Math.floor(rng()*eligible.length)]??null,seed,availableRoles:eligible.slice()};
}
function state(g){return g.support370??={actors:[],owner:null,nextAttackAt:0,targetUntil:new Map(),events:[],lastRole:null};}
function event(g,type,data={}){const s=state(g);s.events.push({type,at:g.time,...data});if(s.events.length>120)s.events.shift();}
function connected(g,q){
 if(B.state(g).request!==q||q.status!=='awaiting-roster'||!roles.includes(q.role))return false;
 if(!B.answer(g,q.id,[q.role]))return false;
 state(g).lastRole=q.role;event(g,'selected',{role:q.role,request:q.id});return true;
}
function register(role,provider){if(!roles.includes(role)||!provider||typeof provider.create!=='function'||!Array.isArray(provider.moves)||provider.moves.length!==2||new Set(provider.moves.map(m=>m.id)).size!==2||provider.moves.some(m=>!m.id||!Number.isFinite(m.startup)||m.startup<=0||!Number.isFinite(m.active)||m.active<=0||!Number.isFinite(m.recovery)||m.recovery<=0||typeof m.impact!=='function'))throw Error('Support role needs a native actor factory and exactly two complete moves');if(providers.has(role))throw Error('Support role already registered');providers.set(role,provider);return()=>providers.delete(role);}
function arrival(g,q){
 const s=state(g),phone=B.state(g);
 if(phone.request!==q||q.status!=='awaiting-roster'||s.actors.length||q.arrivalActors370?.length)return false;
 const role=q.role,provider=providers.get(role),reason=B.contactBlock(g,role);
 if(reason){
  phone.notice={text:(B.names[role]||'BACKUP')+' · '+reason,until:g.time+4};
  event(g,'unavailable',{id:q.id,role,reason});B.departed(g,q.id);return false;
 }
 if(provider.canArrive&&!provider.canArrive(g,0)){
  q.arriveAt=g.time+.5;
  phone.notice={text:B.names[role].toUpperCase()+' · WAITING FOR A CLEAR ENTRANCE',until:g.time+1};
  event(g,'entrance-wait',{id:q.id,role});return false;
 }
 const a=provider.create(g,{role,index:0,requestId:q.id});
 if(!a||a===g.player||g.enemies.includes(a)||a.hp<=0||!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.name!==B.names[role])
  throw Error('Support factory must return the requested living native ally');
 a.team370='friendly';
 a.support370={role,requestId:q.id,state:'ENTER',think:0,target:null,chaseAt:g.time,recoverUntil:0,blocked:new Map(),provider};
 s.actors.push(a);q.status='entering';q.arrivalActors370=[a];event(g,'entering',{role,id:q.id});return true;
}
function transition(g,a,to){if(a.support370.state===to)return;a.support370.state=to;event(g,'state',{actor:a.id,state:to});}
function release(g,a,reason='interrupted'){const s=state(g),ac=a.act?.support370?a.act:a.support370.action370;if(ac&&!ac.finished370){ac.finished370=true;ac.move370.finish?.(g,a,ac,reason);}a.support370.action370=null;if(s.owner===a){s.owner=null;s.nextAttackAt=Math.max(s.nextAttackAt,g.time+config.responseGap);}if(a.act?.support370)a.act=null;}
function clearPath(g,a,b){return N.Companion126?.clearPath(g,a,b)??false;}
function reachable(g,a,e){return valid(g,e)&&Math.abs(a.y-e.y)<100&&Math.abs(a.x-e.x)<config.maxLeash&&clearPath(g,a,e);}
function priority(g,a,e){const p=g.player,d=Math.hypot(e.x-a.x,(e.y-a.y)*2);return(p.heldBy===e?10000:0)+(e.act?.target===p||e.act?.lockedPlayer===p.id?5000:0)+(e.act&&!e.act.done&&Math.abs(e.x-p.x)<150?2000:0)+(Math.abs(e.x-a.x)>=profiles[a.support370.role].min&&Math.abs(e.x-a.x)<=profiles[a.support370.role].max?500:0)-d;}
function acquire(g,a){
 const m=a.support370,p=g.player;
 const candidates=g.enemies.filter(e=>reachable(g,a,e)&&(m.blocked.get(e.id)||0)<=g.time
  &&(m.role!=='enforcer'||Math.abs(e.x-p.x)<=185&&Math.abs(e.y-p.y)<=45));
 const density=e=>candidates.filter(other=>Math.abs(e.x-other.x)<=98&&Math.abs(e.y-other.y)<=36).length;
 const regular=e=>Number(N.Grab223.classify(e)==='REGULAR');
 const startup=e=>Number(e.act&&!e.act.done&&e.act.hitAt-e.act.t>=10/60&&Math.abs(e.x-a.x)<=68&&Math.abs(e.y-a.y)<=24);
 function roleOrder(x,y){
  switch(m.role){
   case 'bruiser': return density(y)-density(x);
   case 'gunner': return Number(N.Backup371.lane(g,a,y))-Number(N.Backup371.lane(g,a,x));
   case 'cutter': return y.hp-x.hp;
   case 'hammer': return regular(y)-regular(x)||startup(y)-startup(x);
   default: return 0;
  }
 }
 return candidates.sort((x,y)=>roleOrder(x,y)||priority(g,a,y)-priority(g,a,x)||x.id-y.id)[0]||null;
}
function move(g,a,x,y,dt){const tx=N.clamp(x,g.bounds.min,g.bounds.max),ty=N.clamp(y,g.groundBounds.min,g.groundBounds.max),dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),rate=a.support370.target?config.approachRate:Math.abs(a.x-g.player.x)>180?config.catchupRate:1,step=Math.min(d,profiles[a.support370.role].speed*rate*dt);a.walk=0;a.running=false;if(d<2)return true;const bx=a.x,by=a.y,b={x:a.x+dx/d*step,y:a.y+dy/d*step};if(!clearPath(g,a,b))return false;a.x=b.x;a.y=b.y;a.dir=Math.sign(dx)||a.dir;a.walk=Math.hypot(a.x-bx,a.y-by)>.001?1:0;
a.running=!!a.walk&&a.support370.role==='hammer'&&d>70;a.walkPhase=((a.walkPhase||0)+Math.hypot(a.x-bx,(a.y-by)*1.4)/102)%1;return true;}
function safe(g,a,e){return a.x>=Math.max(g.bounds.min,(g.camera||0)+24)&&a.x<=Math.min(g.bounds.max,(g.camera||0)+936)&&reachable(g,a,e)&&Math.abs(a.y-e.y)<=(profiles[a.support370.role].plane||config.plane)&&!e.inv&&!e.wakeInv&&!e.stun&&!e.shock&&!e.guarding&&!e.blocking&&!a.stun&&!a.shock&&!a.down&&!a.heldBy&&!a.recovering&&g.time>=(a.reassessUntil274||0)&&!a.act;}
function beginAttack(g,a,e){const s=state(g),m=a.support370,p=profiles[m.role],distance=Math.abs(e.x-a.x);if(s.owner||g.time<s.nextAttackAt||g.time<(s.targetUntil.get(e.id)||0)||!safe(g,a,e)||distance<p.min||distance>(m.provider.engageRange||p.max))return false;const candidates=m.provider.moves.filter(v=>!v.canStart||v.canStart(g,a,e));if(!candidates.length)return false;const chosen=m.provider.choose?.(g,a,e,candidates),v=candidates.includes(chosen)?chosen:candidates[(m.cycle||0)%candidates.length];m.cycle=(m.cycle||0)+1;a.dir=Math.sign(e.x-a.x)||a.dir;g.start(a,v.nativeName||'punch',(v.startup+v.active+v.recovery)/60,v.startup/60,{support370:true,move370:v,target370:e,done:false});if(!a.act?.support370)return false;s.owner=a;s.lastAttacker=a;m.action370=a.act;v.begin?.(g,a,a.act,e);transition(g,a,'ATTACK');event(g,'attack',{actor:a.id,target:e.id,move:v.id});return true;}
function action(g,a,dt){const ac=a.act,m=a.support370,s=state(g);if(!ac?.support370)return false;const v=ac.move370,previous=ac.t*60;ac.t+=dt;const f=ac.t*60;v.advance?.(g,a,ac,previous,f,dt);if(!v.advance&&f>=v.startup&&previous<v.startup+v.active&&!ac.done){ac.done=true;const e=ac.target370;if(reachable(g,a,e)&&Math.abs(a.y-e.y)<=(profiles[a.support370.role].plane||config.plane)&&!e.guarding&&!e.blocking&&!e.stun&&!e.shock&&!e.inv&&!e.wakeInv&&Math.abs(a.x-e.x)<=profiles[m.role].max+8){v.impact(g,a,e,ac);s.targetUntil.set(e.id,g.time+config.targetGap);}}if(f>=(ac.activeEnd371??v.startup+v.active))transition(g,a,'RECOVER');if(ac.t+1e-8>=ac.total){release(g,a,'complete');transition(g,a,'REASSESS');m.think=0;}return true;}
function cleanup(g,reason){const s=state(g);for(const a of s.actors){release(g,a);a.support370.target=null;a.support370.blocked.clear();}s.actors=[];s.owner=null;s.lastAttacker=null;s.targetUntil.clear();s.nextAttackAt=0;event(g,'cleanup',{reason});}
function stepActor(g,a,dt){const m=a.support370;a.prevX=a.x;a.prevY=a.y;a.walk=0;for(const k of ['stun','shock','inv','wakeInv','cd','recovering','standingLock','hitFlash','grabImmune'])a[k]=Math.max(0,(a[k]||0)-dt);if(a.hp<=0){if(!m.injury376){release(g,a);if(!a.knocked&&!a.flight)g.knockDown(a,a.dir,.8,true);m.injury376={at:g.time,exitAt:g.time+1.35};B.state(g).injury376??={};B.state(g).injury376[m.role]=300;a.entry=null;a.fade=1;event(g,'injured',{actor:a.id,role:m.role,cooldown:300});}if(a.exited371)return;const age=g.time-m.injury376.at;a.fade=1;a.hp=0;if(age<.65){transition(g,a,'DEFEATED');g.advanceDefeated(a,dt);return;}a.down=0;a.flight=null;a.stun=0;a.shock=0;if(age<1.35){transition(g,a,'GET_UP');return;}if(!m.injury376.announced){m.injury376.announced=true;const text=m.role==='gunner'?"I'm out, big guy. Stay sharp.":"I'm pulling back. Keep swinging.";B.state(g).subtitles.push({speaker:B.names[m.role].toUpperCase(),text,until:g.time+2.8,departure375:true});g.event('backup365',{backupEvent365:'subtitle',speaker:B.names[m.role].toUpperCase(),text,departure375:true,role375:m.role,injured376:true});}transition(g,a,'LIMP_EXIT');a.dir=a.exit371||-1;a.walk=1;const phase=(age-1.35)% .72;a.walkPhase=phase/.72;const speed=(m.role==='gunner'?220:185)*(phase<.42?1.25:.65);a.x+=a.dir*speed*dt;if(a.dir<0?a.x<g.camera-180:a.x>g.camera+1140)a.exited371=true;return;}if(a.down||a.flight){release(g,a);transition(g,a,'KNOCKDOWN');g.advanceDefeated(a,dt);return;}if(a.stun||a.shock||a.heldBy){release(g,a);transition(g,a,'HITSTUN');return;}if(a.backupDepart365){if(a.act?.support370){action(g,a,dt);return;}release(g,a);m.target=null;if(g.time<(B.state(g).request?.departureWalkAt375||0)){transition(g,a,'DISENGAGE');return;}transition(g,a,'EXIT');m.provider.exit?.(g,a,dt);return;}if(a.entry||m.state==='ENTER'){transition(g,a,'ENTER');if(a.entry&&g.advanceEntry(a,dt))return;transition(g,a,'FOLLOW');return;}if(a.act?.support370){action(g,a,dt);return;}if(state(g).owner===a){release(g,a);m.recoverUntil=g.time+.35;}if(g.time<m.recoverUntil||g.time<(a.reassessUntil274||0)||a.recovering||a.cd||a.act){transition(g,a,'RECOVER');return;}
if(N.LockedBattles222?.active(g)&&!N.LockedBattles222.visible(g,a)){transition(g,a,'FOLLOW');m.target=null;const previousSpeed=a.walkSpeed;a.walkSpeed=profiles[m.role].speed*config.catchupRate;try{N.LockedBattles222.reentry(g,a,dt);}finally{a.walkSpeed=previousSpeed;}return;}
if(m.target&&(!reachable(g,a,m.target)||g.time-m.chaseAt>config.maxChase)){if(g.time-m.chaseAt>config.maxChase||!clearPath(g,a,m.target))m.blocked.set(m.target.id,g.time+1);m.target=null;transition(g,a,'REASSESS');}
m.think-=dt;if(m.think<=0){m.think=config.think;transition(g,a,'ACQUIRE_TARGET');const t=acquire(g,a);if(t!==m.target)m.chaseAt=g.time;m.target=t;}
const e=m.target;
if(m.role==='enforcer'&&(Math.abs(a.x-g.player.x)>158||Math.abs(a.y-g.player.y)>36)){
 transition(g,a,'FOLLOW');move(g,a,g.player.x+g.player.dir*64,g.player.y,dt);return;
}
if(e&&m.provider.position?.(g,a,e,dt,move)){transition(g,a,'POSITION');return;}if(!e){transition(g,a,'FOLLOW');const offset=m.role==='enforcer'?g.player.dir*64:-90;
move(g,a,g.player.x+offset,g.player.y+(m.role==='enforcer'?0:-18),dt);return;}const p=profiles[m.role],dx=e.x-a.x,range=Math.abs(dx);if(range<p.min||range>(m.provider.engageRange||p.max)||Math.abs(e.y-a.y)>(p.plane||config.plane)){transition(g,a,'APPROACH_IDEAL_RANGE');const x=e.x-(Math.sign(dx)||a.dir)*(p.min+p.max)/2;if(!move(g,a,x,e.y,dt)){m.blocked.set(e.id,g.time+2);m.target=null;transition(g,a,'REASSESS');}return;}a.dir=Math.sign(dx)||a.dir;transition(g,a,'POSITION');beginAttack(g,a,e);}
function tick(g,dt){const s=state(g);if(!s.actors.length)return;for(const [id,until]of s.targetUntil)if(until<=g.time)s.targetUntil.delete(id);for(const a of s.actors)for(const [id,until]of a.support370.blocked)if(until<=g.time)a.support370.blocked.delete(id);for(const a of s.actors.slice().sort((a,b)=>Number(a===s.lastAttacker)-Number(b===s.lastAttacker))){const oldDir=a.dir;stepActor(g,a,dt);if((a.role377||a.roleCutter)&&a.dir!==oldDir&&!a.act&&a.hp>0&&!a.entry)a.turnUntil377=g.time+.12;}const q=B.state(g).request;if(q&&['entering','active'].includes(q.status)){const ready=s.actors.filter(a=>a.support370.requestId===q.id&&!a.support370.ready370&&a.hp>0&&!a.entry&&a.support370.state!=='ENTER');if(ready.length&&B.combatReady(g,q.id,ready))for(const a of ready)a.support370.ready370=true;if(s.actors.every(a=>a.hp<=0))B.end(g,'ally defeated before ready');}if(q?.status==='departing'&&s.actors.every(a=>a.support370.provider.departed?.(g,a))){cleanup(g,'departed');B.departed(g,q.id);}}
function sceneChanged(g,previous){const s=state(g),q=B.state(g).request;if(!q)return;const remapped=previous.room!==g.downtownRoom345?.id||Math.abs(g.player.x-previous.x)>700;for(const a of s.actors){const ac=a.act?.support370?a.act:a.support370.action370,remaining=ac?Math.max(0,ac.total-ac.t):0;release(g,a,'scene carry');if(remaining){a.cd=Math.max(a.cd||0,remaining);a.support370.recoverUntil=Math.max(a.support370.recoverUntil||0,g.time+remaining);if(a.role371==='gunner')a.reloadUntil371=Math.max(a.reloadUntil371||0,g.time+remaining+(N.Backup371?.config.reload||0));}a.support370.target=null;a.support370.blocked.clear();a.support370.think=0;if(remapped&&a.hp<=0&&a.support370.injury376){a.x=a.prevX=g.camera+(a.exit371>0?1141:-181);a.exited371=true;}if(remapped&&a.hp>0){const plan=N.Backup371?.entryPlan(g,s.actors.indexOf(a));if(plan){a.x=a.prevX=plan.fromX;a.y=a.prevY=plan.fromY;a.entry={...plan,t:0,speed239:profiles[a.support370.role].speed};a.entrance374={...plan};a.support370.state='ENTER';}}}event(g,'scene-carried',{from:previous.zone,to:g.zone,actors:s.actors.length,deadline:q.deadline,remapped});}
function byronThreat(g,e){
 const ally=state(g).actors[0];
 if(!ally||ally.support370.role!=='bruiser'||ally.support370.state==='ENTER'||ally.hp<=0||ally.entry
  ||ally.backupDepart365||!valid(g,e)||e.type!=='thug'||e.weapon||e.npcIdentity||e.marcusVariant209
  ||Math.abs(e.x-ally.x)>125||Math.abs(e.y-ally.y)>38||!clearPath(g,e,ally))return null;
 const crowd=g.enemies.filter(other=>valid(g,other)&&Math.abs(other.x-ally.x)<175);
 if(crowd.length<2)return null;
 const candidates=crowd.filter(other=>other.type==='thug'&&!other.weapon&&!other.npcIdentity&&!other.marcusVariant209
  &&Math.abs(other.x-ally.x)<=125&&Math.abs(other.y-ally.y)<=38&&clearPath(g,other,ally))
  .sort((a,b)=>Math.abs(a.x-ally.x)-Math.abs(b.x-ally.x)||a.id-b.id);
 return candidates.slice(0,Math.min(2,crowd.length-1)).includes(e)?ally:null;
}
const ai=P.ai;
P.ai=function(e,dt){
 const ally=!e.act&&!e.stun&&!e.shock&&!this.player.heldBy&&byronThreat(this,e);
 if(!ally)return ai.call(this,e,dt);
 const dx=ally.x-e.x,dy=ally.y-e.y;
 e.dir=Math.sign(dx)||e.dir;
 if(Math.abs(dx)<=66&&Math.abs(dy)<=23){
  e.walk=0;
  if(!e.cd){
   this.enemyAct(e,'hook',1.15,.58,{damage:16,reach:65,knock:true,allyTarget537:ally});
   if(e.act?.allyTarget537===ally)event(this,'byron-drew-attack',{enemy:e.id,ally:ally.id});
  }
  return;
 }
 const next={x:N.clamp(e.x+(Math.abs(dx)>52?Math.sign(dx)*72*dt:0),this.bounds.min,this.bounds.max),
  y:N.clamp(e.y+(Math.abs(dy)>16?Math.sign(dy)*48*dt:0),this.groundBounds.min,this.groundBounds.max)};
 if(!clearPath(this,e,next))return ai.call(this,e,dt);
 e.walk=Math.hypot(e.x-next.x,e.y-next.y)>.001?1:0;e.x=next.x;e.y=next.y;
 if(e.walk)e.walkPhase=((e.walkPhase||0)+72*dt/90)%1;
};
const enemyHit=P.enemyHit;
P.enemyHit=function(e,a){
 const ally=a.allyTarget537;
 if(!ally)return enemyHit.call(this,e,a);
 if(state(this).actors.includes(ally)&&ally.hp>0&&!ally.down&&!ally.flight&&!ally.heldBy
  &&(ally.x-e.x)*e.dir>=0&&Math.abs(ally.x-e.x)<=a.reach&&Math.abs(ally.y-e.y)<24&&clearPath(this,e,ally))
  this.damage(ally,a.damage,e.dir,!!a.knock,{attacker:e});
};
// Hooks are called by the phone's lexical lifecycle, not a replacement command.
B.support370={connected,arrival};
const oldTick=P.tick;P.tick=function(dt,i={}){const time=this.time,p=this.player,x=p.x,y=p.y,pan=N.LockedBattles222?.active(this)?.pan269,result=oldTick.call(this,dt,i);if((pan||N.LockedBattles222?.active(this)?.pan269)&&this.time===time&&this.playing&&p.hp>0){const dx=p.x-x,dy=p.y-y;for(const a of state(this).actors){a.prevX=a.x;a.prevY=a.y;a.x+=dx;a.y+=dy;const v=a.hold?.victim;if(v?.heldBy===a){v.prevX=v.x;v.prevY=v.y;v.x+=dx;v.y+=dy;if(v.pairVisual?.owner===a){v.pairVisual.cx+=dx;v.pairVisual.cy+=dy;v.pairVisual.groundY+=dy;}}a.walk=!a.act&&Math.hypot(dx,dy)>.001?1:0;a.walkPhase=((a.walkPhase||0)+Math.hypot(dx,dy)/102)%1;} }if(this.playing&&!this.transition&&this.player.hp>0&&this.player.type==='broxton'&&this.time>time)tick(this,Math.min(this.time-time,.04));return result;};
N.FriendlySupport370={config,states,roles,profiles,ready:g=>roles.some(k=>providers.has(k)&&!(g&&B.contactBlock(g,k))),availability,select,seeded,register,state,sceneChanged,connected,arrival,acquire,safe,beginAttack,tick,cleanup,debug(g){const s=state(g);return{assignment:N.Backup377?4:N.Backup371?3:2,registeredRoles:[...providers.keys()],lastRole:s.lastRole,owner:s.owner?.id??null,actors:s.actors.map(a=>({id:a.id,role:a.support370.role,name:B.names[a.support370.role],hp:a.hp,state:a.support370.state,target:a.support370.target?.id??null})),events:s.events};}};
})(globalThis);
