/* Nightshade counters extend Counter248 and its shared119 lifecycle. */
(function(r){'use strict';const N=r.NeonCombat,P=N.Brawler.prototype,K=N.Counter248,C=N.clamp;
const config=Object.freeze({punchFrames:76,kickFrames:54,weaponFrames:42,kickContact:20,spinContact:26,missileRelease:38,kickDamage:8,missileDamage:16,spinDamage:24,missileSpeed:820,blastRadius:64,jumpApex:125.58});
K.moves.nightshade={punch:{label:'FRONT KICK / DRONE MISSILE'},kick:{label:'TURNING HEAD KICK'},short:{label:'ROLL UNDER / BEHIND'},long:{label:'ROLL UNDER / BEHIND'}};
const valid=(g,v)=>!!v&&v.hp>0&&g.enemies.includes(v)&&!v.dormant&&!v.entering&&!g.bossProtected(v);
function detach(g,a,interrupted=false){const p=g.player,v=a?.victim;if(!v)return;if(a.grappleSession119?.active)N.GrappleRecovery119.end(g,a.grappleSession119,interrupted);if(v.heldBy===p)v.heldBy=null;if(p.hold?.victim===v)p.hold=null;v.pairVisual=null;v.grappleZ=v.grappleAngle=0;v.forestLock125=null;delete p.counterHold248;a.detached496=true;}
function bounds(g,x){return C(x,g.combatBounds.min+12,g.combatBounds.max-12);}
function hit(g,a,v,n,knock,key){if(!valid(g,v)||a.hits496.has(key+':'+v.id))return false;a.hits496.add(key+':'+v.id);v.inv=0;v.guarding=0;return g.damage(v,n,a.dir248,knock,{attacker:g.player,action169:a,damageEvent169:'counter496-'+key,force:true,grab:true,releaseDefeat97:true,counter248:true});}
function execute(g,hold){const p=g.player,v=hold.victim;if(!valid(g,v)){K.clear(g,hold);return false;}
 if(hold.grappleSession119?.active)N.GrappleRecovery119.end(g,hold.grappleSession119);
 const kind=hold.kind248,total=kind==='punch'?config.punchFrames:kind==='kick'?config.kickFrames:config.weaponFrames;
 g.start(p,'counterMove248',total/60,Infinity,{counter248:true,nightshadeCounter496:true,victim:v,kind248:kind,dir248:hold.dir248,from248:p.x,enemyX248:v.x,enemyDir248:v.dir,ground248:p.y,hits496:new Set(),events496:new Set(),phase248:'startup',energyClass316:'COUNTER'});
 p.counterHold248=null;p.inv=0;p.walk=0;g.counterDebug248.phase=K.moves.nightshade[kind].label;g.counterDebug248.confirmation='automatic';g.event('counterSuccess');return true;}
function advance(g,p,a){const v=a.victim;if(!valid(g,v)||p.hp<=0){detach(g,a,true);p.act=null;return;}
 const f=a.t*60,weapon=['short','long'].includes(a.kind248);p.y=a.ground248;p.walk=0;p.running=false;
 if(!a.detached496){v.act=null;v.walk=0;v.running=false;v.heldBy=p;v.x=a.enemyX248;v.y=a.ground248;p.dir=a.dir248;}
 if(weapon){const u=C((f-6)/22,0,1),desired=a.from248+(a.enemyX248+a.dir248*52-a.from248)*(u*u*(3-2*u)),to=N.Drone344.wall(g,p.x,desired,p.y,0);p.x=bounds(g,to);a.phase248=f<6?'startup':f<29?'roll':'recovery';
  if(f>=29&&!a.events496.has('evaded')){a.events496.add('evaded');detach(g,a);p.dir=-a.dir248;v.dir=a.enemyDir248;v.stun=Math.max(v.stun,.18);g.event('nightshadeWeaponCounter496',{target:v.id,behind:(p.x-v.x)*a.dir248>0});}return;}
 if(a.kind248==='kick'){a.phase248=f<18?'startup':f<30?'active':'recovery';if(f>=config.spinContact&&!a.events496.has('spin')){a.events496.add('spin');detach(g,a);hit(g,a,v,config.spinDamage,true,'spin');g.event('powerHit');}return;}
 a.phase248=f<12?'startup':f<25?'front-kick':f<config.missileRelease?'stagger':f<59?'missile':'recovery';
 if(f>=config.kickContact&&!a.events496.has('kick')){a.events496.add('kick');detach(g,a);if(hit(g,a,v,config.kickDamage,false,'kick')){v.stun=Math.max(v.stun,.85);v.stagger=Math.max(v.stagger,.85);v.stumble496={at:g.time,until:g.time+.32,from:v.x,to:bounds(g,v.x+a.dir248*44),owner:p.id};}g.event('powerHit');}
 if(f>=config.missileRelease&&!a.events496.has('missile')){a.events496.add('missile');if(valid(g,v)){const d=N.Drone344.state(g);(g.counterMissiles496??=[]).push({x:d.x,y:a.ground248,z:90,target:v,owner:p.id,action:a,age:0,life:.9,dir:a.dir248,zone:g.zone});d.status='COUNTER_MISSILE';g.event('nightshadeCounterMissile496',{target:v.id});}}
}
function finish(g,p,a){detach(g,a);p.grappleZ=p.grappleAngle=0;p.cd=Math.max(p.cd,.12);g.counterDebug248.phase='COMPLETE';}
K.adapters.nightshade={execute,advance,finish};
const start=P.start;P.start=function(p,name,...args){const out=start.call(this,p,name,...args);if(p===this.player&&p.type==='nightshade'&&p.act?.counter248)p.act.nightshadeCounter496=true;return out;};
const command=P.command;P.command=function(key,i={}){const p=this.player;if(p.type==='nightshade'){if(key==='counter')return N.NightshadeVideo493?.neutral(this)?false:K.arm(this,i);if(p.act?.counter248)return p.act.name==='counterHold248'?K.confirm(this,key):false;
 if(key==='attack'&&p.counter248&&this.time<=p.counter248.until)return false;
 const oldJump=p.jump,out=command.call(this,key,i);if(key==='jump'&&!oldJump&&p.jump&&!p.hold)p.jumpApex=config.jumpApex;return out;}return command.call(this,key,i);};
function impact(g,q){const p=g.player,v=q.target,a=q.action;if(!valid(g,v))return;delete v.stumble496;
 const accepted=hit(g,a,v,config.missileDamage,true,'missile');if(!accepted)return;
 // Native flight owns landing, collision contacts and get-up; use its existing arena clamp.
 if(v.hp>0){g.launch(v,q.dir,0,0,'counterPunch');if(v.flight){v.flight.to=bounds(g,v.flight.from+q.dir*(K.heavy(v)?65:130));v.flight.total=.30;}}
 (g.counterBlasts496??=[]).push({x:v.x,y:v.y-55,at:g.time,until:g.time+.34,radius:config.blastRadius});g.shake=Math.max(g.shake,4);g.event('explosion',{small:true,counter496:true});
}
const tick=P.tick;P.tick=function(dt,i={}){const before=this.time,p=this.player,action=p.act,zone=this.zone,out=tick.call(this,dt,i),elapsed=Math.max(0,this.time-before);if(!elapsed)return out;
 if(action?.nightshadeCounter496&&p.act!==action&&!action.detached496)detach(this,action,true);
 for(const v of this.enemies){const s=v.stumble496;if(!s)continue;if(v.down||v.flight||v.hp<=0||s.owner!==p.id||zone!==this.zone){delete v.stumble496;continue;}const u=C((this.time-s.at)/(s.until-s.at),0,1);v.x=bounds(this,s.from+(s.to-s.from)*u);if(u>=1)delete v.stumble496;}
 for(const q of this.counterMissiles496||[]){if(q.owner!==p.id||q.zone!==this.zone||zone!==this.zone||this.transition||!valid(this,q.target)){q.age=q.life;continue;}q.age+=elapsed;const target=q.target,to=N.Drone344.wall(this,q.x,q.x+(Math.sign(target.x-q.x)||q.dir)*config.missileSpeed*elapsed,q.y,q.z),from=q.x;q.dir=Math.sign(target.x-from)||q.dir;q.x=to;
  if(Math.abs(target.y-q.y)<=26&&target.x>=Math.min(from,to)-18&&target.x<=Math.max(from,to)+18){impact(this,q);q.age=q.life;}else if(Math.abs(to-from)<config.missileSpeed*elapsed-.01)q.age=q.life;}
 this.counterMissiles496=(this.counterMissiles496||[]).filter(q=>q.age<q.life);this.counterBlasts496=(this.counterBlasts496||[]).filter(q=>q.until>this.time);return out;};
N.NightshadeCounters496={config,execute,advance,finish,detach,impact};
})(globalThis);
