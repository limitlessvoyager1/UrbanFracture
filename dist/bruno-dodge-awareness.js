/* Bruno observes completed front-to-rear dodges. All responses use the native action clock. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,F=1/60;
const config={window:8,decisionInterval:.65,minSide:12,observeRange:120,reach:85,lane:24,
 pivotStartup:12,pivotRecovery:10,elbowStartup:13,elbowActive:4,elbowHit:25,elbowMiss:34,
 elbowCooldown:6,damage:12,push:30};
const pivot='brunoDefensivePivot',elbow='brunoBackElbow';

function isBruno(e){
 return e?.type==='enforcer'&&!e.routeTruck197&&!e.casinoSecurity192&&
  !e.baylor237&&!e.boss185&&!e.miniBoss185&&!e.strong185&&!e.prisonGuard224;
}
function state(e){
 return e.brunoDodgeAwareness??={observations:[],nextDecisionAt:0,elbowAt:0};
}
function prune(g,s){
 s.observations=s.observations.filter(at=>at<=g.time&&g.time-at<config.window);
}
function engaged(g,e,p){
 return g.playing&&!g.transition&&!g.finScene&&!g.alleyIntro&&!g.bossEnding&&isBruno(e)&&
  g.enemies.includes(e)&&e.hp>0&&e.activeAt<=g.time&&!e.dormant&&!e.down&&!e.flight&&!e.fleeing&&
  !e.entry&&!e.entering&&!e.liftEntry&&!e.alleyWaiting&&!e.heldBy&&!e.hold&&!e.grappleSession119?.active&&
  !N.Intimidate?.friendly(g,e)&&g.player===p&&
  (!N.LockedBattles222||N.LockedBattles222.visible(g,e))&&
  Math.abs(p.x-e.x)<=config.observeRange&&Math.abs(p.y-e.y)<config.lane;
}
function front(p,e,dir){
 return (p.x-e.x)*dir>=config.minSide;
}
function rear(p,e,dir,range){
 const distance=(e.x-p.x)*dir;
 return distance>=config.minSide&&distance<=range&&Math.abs(p.y-e.y)<config.lane;
}
function seededRoll(g,e,s){
 if(g.grabRandom198?.next)return N.Grab198.random(g);
 const seed=s.seed??N.EnemyIdentity233.hash('bruno:'+String(g.environment156?.seed??'urban')+':'+g.zone+':'+e.id);
 s.seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return s.seed/4294967296;
}

const start=P.start;
P.start=function(actor,name,...args){
 const previous=actor.act,result=start.call(this,actor,name,...args),action=actor.act;
 if(actor!==this.player||action===previous||action?.name!=='dodge')return result;
 action.brunoDodgeCandidates=this.enemies.filter(e=>engaged(this,e,actor)&&front(actor,e,e.dir))
  .map(e=>({enemy:e,dir:e.dir,startX:actor.x}));
 return result;
};
const finish=P.finishHeroAction;
P.finishHeroAction=function(actor,action){
 const result=finish.call(this,actor,action);
 const candidates=action.brunoDodgeCandidates;
 if(actor!==this.player||!candidates||actor.act!==action)return result;
 delete action.brunoDodgeCandidates;
 for(const {enemy:e,dir,startX} of candidates){
  if(!engaged(this,e,actor)||e.dir!==dir||!rear(actor,e,dir,config.observeRange)||
     (startX-actor.x)*dir<config.minSide*2)continue;
  const s=state(e);
  prune(this,s);
  s.observations.push(this.time);
  this.event('brunoRearDodge',{enemy:e.id,count:s.observations.length,facing:dir});
 }
 return result;
};

function pressurePending(e){
 // The current enforcer controller prioritizes its guard-counter reservation.
 return !!(e.counterAfterGuard200||e.blockCount>=3);
}
function begin(g,e,name){
 const strike=name===elbow;
 const startup=(strike?config.elbowStartup:config.pivotStartup)*F;
 const recovery=startup+(strike?config.elbowActive*F:0);
 const total=recovery+(strike?config.elbowMiss:config.pivotRecovery)*F;
 g.enemyAct(e,name,total,strike?startup:99,{
  brunoAwareness:true,brunoFacing:e.dir,brunoStartup:startup,brunoRecovery:recovery,
  recoveryStart210:recovery,active:strike?config.elbowActive*F:0,
  damage:strike?config.damage:0,reach:strike?config.reach:0,knock:false,
 });
 return e.act?.name===name&&e.act.brunoAwareness;
}
function respond(g,e){
 if(!isBruno(e)||!e.brunoDodgeAwareness)return false;
 const p=g.player,s=state(e);
 prune(g,s);
 const count=s.observations.length;
 if(count<2||g.time<s.nextDecisionAt||!engaged(g,e,p)||!N.Enemies210.ready(g,e)||
    p.act?.name==='dodge'||p.hp<=0||p.down||p.flight||p.heldBy||p.jump||p.wakeInv>0||
    e.guarding>0||e.stagger>0||e.turnLock>0||e.wakeInv>0||e.wakeArmor>0||e.inv>0||pressurePending(e))return false;
 if(!rear(p,e,e.dir,config.observeRange))return false;
 s.nextDecisionAt=g.time+config.decisionInterval;
 const roll=seededRoll(g,e,s),elbowBand=count>=4?.20:0;
 const pivotChance=count===2?.20:count===3?.35:.45;
 const name=roll<elbowBand?
  (g.time>=s.elbowAt&&rear(p,e,e.dir,config.reach)?elbow:null):
  roll<elbowBand+pivotChance?pivot:null;
 const accepted=name?!!begin(g,e,name):false;
 s.lastDecision={count,roll,name,accepted,at:g.time};
 g.event('brunoDodgeDecision',{enemy:e.id,...s.lastDecision});
 if(accepted){
  s.observations.splice(0,2);
  if(name===elbow)s.elbowAt=g.time+config.elbowCooldown;
 }
 return accepted;
}

function preserveFacing(g,e){
 const p=g.player;
 if(!engaged(g,e,p)||!rear(p,e,e.dir,config.observeRange))return false;
 if(p.act?.brunoDodgeCandidates?.some(candidate=>candidate.enemy===e))return true;
 const s=e.brunoDodgeAwareness;
 if(!s||s.observations.length<2||pressurePending(e))return false;
 return e.turnLock>0||e.cd>0||e.stagger>0||e.recovering>0||e.standingLock>0;
}

function rearContact(g,e,a){
 const p=g.player,dir=-a.brunoFacing;
 if(g.player!==p||!rear(p,e,a.brunoFacing,config.reach)||p.down||p.flight||p.jump||p.heldBy)return null;
 const scale=N.Forest125.scale(e),y=e.y-88*scale;
 const A={x:e.x+dir*14*scale,y},B={x:e.x+dir*61*scale,y:y+7*scale};
 a.hitbox210={A,B,plane:e.y};
 if(!N.DragonTail121.contact(A,B,N.Combat134.box(p,g)))return null;
 const hp=p.hp,x=p.x,events=g.events.length;
 if(!g.damage(p,config.damage,dir,false,{attacker:e}))return null;
 if(g.events.slice(events).some(event=>event.type==='block'))return 'blocked';
 if(p.hp>=hp)return null;
 if(p.hp>0&&p.stun>0){
  N.Street209.horizontalStep(g,p,x+dir*config.push,e);
  p.walk=0;
 }
 return 'hit';
}
const advance=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){
 if(!a.brunoAwareness)return advance.call(this,e,a,dt);
 e.walk=0;
 if(a.name===pivot){
  e.dir=a.t+1e-9>=a.brunoStartup?-a.brunoFacing:a.brunoFacing;
  return;
 }
 e.dir=a.brunoFacing;
 if(a.t+1e-9>=a.brunoStartup&&a.t+1e-9<a.brunoRecovery&&!a.brunoContact){
  a.brunoContact=rearContact(this,e,a);
 }
 if(a.t+1e-9>=a.brunoRecovery&&!a.brunoOutcome){
  a.brunoOutcome=a.brunoContact||'miss';
  a.total=a.brunoRecovery+(a.brunoContact==='hit'?config.elbowHit:config.elbowMiss)*F;
  this.event('brunoBackElbowResolved',{enemy:e.id,outcome:a.brunoOutcome});
 }
};
const enemyHit=P.enemyHit;
P.enemyHit=function(e,a){
 if(!a.brunoAwareness)return enemyHit.call(this,e,a);
};

function debug(g){
 return g.enemies.filter(isBruno).map(e=>{
  const s=state(e);
  return {id:e.id,rearDodges:s.observations.filter(at=>g.time-at<config.window).length,
   elbowReadyAt:s.elbowAt,lastDecision:s.lastDecision??null,action:e.act?.name,
   outcome:e.act?.brunoOutcome??null,hitbox:e.act?.brunoAwareness?e.act.hitbox210:null};
 });
}
const report=N.Audit135.report;
N.Audit135.report=function(g){return {...report(g),brunoDodgeAwareness:debug(g)};};
N.BrunoDodgeAwareness={isBruno,respond,preserveFacing,debug,config};
})(globalThis);
