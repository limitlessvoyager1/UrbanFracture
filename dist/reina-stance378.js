/* Reina Sword Stance / Assignment1: native draw, locomotion and interruptible foundation. */
(function(r){'use strict';const N=r.NeonCombat,P=N.Brawler.prototype,C=N.clamp;
const config=Object.freeze({drawFrames:36,sheathFrames:30,turnFrames:12,walkRate:.7,depthRate:.65,hitCleanup:.22,entryCost:15});
function timings(g){return !g.difficulty||g.difficulty==='normal'?{drawFrames:25,sheathFrames:19,entryCost:10}:config;}
function state(p){return p.swordStance378??={phase:'off',held:false,walkPhase:0,mode:'idle',turnDir:p.dir,hitUntil:0};}
function active(p){return p.type==='reina'&&state(p).phase!=='off';}
function log(g,type,extra={}){g.event('swordStance378',{stanceEvent378:type,...extra});}
function free(g){const p=g.player;return N.Weapons248.free(g)&&!p.heldWeapon248&&!p.grappleSession119?.active&&!p.grappleZ&&!N.SyndicateBackup365?.restricted(g);}
function prepare(g){const p=g.player;g.cancelCharge();g.buffer=null;p.attackGesture=null;p.holdBuffer=null;p.counter248=null;p.catchUntil=-1;p.blocking=false;p.runDir=0;p.running=false;p.walk=0;p.chargeLatch130=false;p.physicalAttack=false;state(p).press381=null;}
function transition(g,phase){const p=g.player,s=state(p);prepare(g);s.phase=phase;s.mode='idle';s.facing=p.dir;const timing=timings(g);g.start(p,phase==='draw'?'swordDraw378':'swordSheath378',(phase==='draw'?timing.drawFrames:timing.sheathFrames)/60,999,{stance378:phase,done:true,dir378:p.dir,x378:p.x,y378:p.y,energyClass316:'NONE'});log(g,phase);return true;}
function toggle(g){const p=g.player,s=state(p);if(p.type!=='reina')return false;const guarding=p.blocking;if(s.phase==='off')p.blocking=false;const ready=free(g);p.blocking=guarding;if(!ready)return false;if(s.phase==='ready')return transition(g,'sheath');if(s.phase==='off'){
  const {entryCost}=timings(g);
  if(p.defense<entryCost){g.fx(p.x,p.y-130,'NEED '+entryCost+' ENERGY','#f5ce47');return false;}
  N.Energy316.change(g,-entryCost,'Reina sword stance draw');
  return transition(g,'draw');
 }return false;}
function interrupt(g,reason,visual=true){const p=g.player,s=state(p);if(s.phase==='off')return false;s.phase='off';s.mode='idle';s.hitUntil=visual?g.time+config.hitCleanup:0;s.pendingExit381=false;s.exitRequested=false;if(p.act?.stance378||p.act?.stanceAttack381)p.act=null;s.press381=null;p.blocking=false;p.running=false;p.runDir=0;g.buffer=null;log(g,'cancelled',{reason});return true;}
N.UniqueAction251.register('reina',toggle);
const command=P.command;P.command=function(k,i={}){const p=this.player;if(p.type!=='reina')return command.call(this,k,i);const s=state(p);if(k==='unique'){if(s.held)return false;s.held=true;return toggle(this);}if(active(p)){
  if(k==='dodge'){
   const action=p.act;
   const remaining=action?.stanceAttack381?N.SwordCombat381.cancelRemaining(action):0;
   interrupt(this,'dodge cancel',false);
   if(remaining>0){
    this.start(p,'stanceRecovery381',remaining,999,{done:true,energyClass316:'NONE',stanceCancelRecovery381:true});
    if(p.act?.name!=='stanceRecovery381')p.cd=Math.max(p.cd,remaining);
   }
   return true;
  }
  if(s.phase==='ready'||s.phase==='turn'){
   if(k==='attack')return N.SwordCombat381?.attack(this,i)||false;
   if(k==='special')return N.SwordCombat381?.begin(this,'crescent')||false;
  }
  return false;}return command.call(this,k,i);};
const attack=P.attackInput;P.attackInput=function(on,i={}){
 const p=this.player;
 if(p.type==='reina'&&(active(p)||state(p).attackHeld381)){
  return N.SwordCombat381?.attackInput(this,!!on,i)||false;
 }
 return attack.call(this,on,i);
};
const directionInput=P.directionInput;P.directionInput=function(dx){
 if(active(this.player))return;
 return directionInput.call(this,dx);
};
const grab=P.tryGrab;P.tryGrab=function(...args){if(active(this.player))return false;return grab.apply(this,args);};
const advance=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(p===this.player&&a.stance378){p.x=a.x378;p.y=a.y378;p.dir=a.dir378;p.walk=0;p.running=false;p.blocking=false;return;}return advance.call(this,p,a,dt);};
const finish=P.finishHeroAction;P.finishHeroAction=function(p,a){if(p===this.player&&a.stance378){const s=state(p);if(a.stance378==='draw'){s.phase='ready';s.mode='idle';s.facing=p.dir;log(this,'ready');}else{s.phase='off';s.hitUntil=0;log(this,'sheathed');}p.cd=Math.max(p.cd,.06);return;}return finish.call(this,p,a);};
const damage=P.damage;P.damage=function(p,...args){const was=p===this.player&&active(p),hp=p.hp,stun=p.stun,down=p.down,result=damage.call(this,p,...args);if(was&&(p.hp<hp||p.stun>stun||p.down>down||p.flight||result===true))interrupt(this,'hit',true);return result;};
function movement(g,dt,i){const p=g.player,s=state(p);if(s.phase!=='ready'||!free(g))return;const dx=Number(!!i.right)-Number(!!i.left),dy=Number(!!i.down)-Number(!!i.up),desired=!i.block&&dx||p.dir;if(desired!==p.dir&&g.time>=(s.turnAfter||0)){s.phase='turn';s.turnDir=desired;s.turnFrom=p.dir;s.turnUntil=g.time+config.turnFrames/60;s.mode='turn';log(g,'turn',{from:p.dir,to:desired});return;}if(!dx&&!dy){s.mode='idle';p.walk=0;return;}const speed=(p.walkSpeed||175)*config.walkRate,len=Math.hypot(dx,dy)||1,to={x:C(p.x+dx/len*speed*dt,Math.max(g.bounds.min,g.combatBounds.min),Math.min(g.bounds.max,g.combatBounds.max)),y:C(p.y+dy/len*speed*config.depthRate*dt,g.groundBounds.min,g.groundBounds.max)},from={x:p.x,y:p.y};if(!N.Companion126.clearPath(g,from,to)){s.mode='idle';p.walk=0;return;}p.prevX=p.x;p.prevY=p.y;p.x=to.x;p.y=to.y;const distance=Math.hypot(p.x-from.x,(p.y-from.y)/config.depthRate);p.walk=distance>.001?1:0;p.running=false;p.runDir=0;s.mode=dy&&!dx?'depth':dx*p.dir<0?'backward':'forward';const gaitStep=distance/90*(s.mode==='backward'?-1:1);s.walkPhase=(s.walkPhase+gaitStep+1)%1;p.walkPhase=s.walkPhase;}
const tick=P.tick;P.tick=function(dt,i={}){const p=this.player,s=p.type==='reina'?state(p):null,was=s&&active(p),time=this.time,a=p.act;if(s&&!i.unique)s.held=false;const filtered=was?{...i,left:false,right:false,up:false,down:false,run:false,attack:false,block:false,counter:false,jump:false,grab:false,special:false,dodge:false,pickup:false}:i;const out=tick.call(this,dt,filtered);if(!s)return out;if(was&&(this.player!==p||p.hp<=0||p.down||p.flight||p.heldBy||this.transition||this.levelClear)){interrupt(this,'native state',p.hp>0);return out;}if(a?.stance378&&p.act!==a&&state(p).phase===a.stance378)interrupt(this,'replaced action',false);const elapsed=Math.max(0,this.time-time);if(!elapsed||!this.playing)return out;if(s.phase==='turn'&&i.block){s.phase='ready';s.mode='idle';}if(s.phase==='turn'){p.walk=0;p.running=false;if(this.time>=s.turnUntil){p.dir=s.turnDir;s.facing=p.dir;s.phase='ready';s.turnAfter=this.time+.2;}return out;}if(was&&s.phase==='ready')movement(this,Math.min(.04,elapsed),i);return out;};
function debug(g){const p=g.player,s=state(p);return{assignment:1,phase:s.phase,sword:s.phase==='off'?'sheathed':s.phase==='draw'?'drawing':s.phase==='sheath'?'sheathing':'drawn',energy:p.defense,attack:p.act?.stanceAttack381||null,facing:p.dir,movement:s.mode,walkSpeed:(p.walkSpeed||175)*config.walkRate,transitionFrame:p.act?.stance378?p.act.t*60:null,hitCleanupUntil:s.hitUntil,attacksImplemented:!!N.SwordCombat381};}
N.SwordStance378={config,timings,state,active,toggle,transition,interrupt,debug,previousUnique:N.Unique311.start};const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),swordStance378:g.player.type==='reina'?debug(g):null};};
})(globalThis);
