/* Frankie controls mid-range through the existing enemy-action and Director paths. */
(function(N){
'use strict';
const P=N.Brawler.prototype,D=N.Director148,clamp=N.clamp;
const config={near:130,far:245,retreatStop:160,approachStop:185,landing:120,
 lane:24,decision:.4,jumpWindow:10,jumpObserveRange:230,feintCooldown:8};
function is(e){
 return e?.type==='biker'&&!e.boss185&&!e.miniBoss185&&!e.strong185&&!e.prisonGuard224;
}
function state(e){
 return e.frankieAI??={spacing:'hold',jumps:[],checkedJump:false,feintAt:0};
}
function bounds(g){
 const arena=N.LockedBattles222?.active(g)?.bounds;
 const route=g.bounds;
 return {min:Math.max(route.min,arena?.min??route.min),max:Math.min(route.max,arena?.max??route.max)};
}
function clear(g,e,y,x,ignore=e){
 return N.Street209.horizontalClear(g,{...e,y},x,ignore);
}
function position(g,e,p,s,dt,blocked=false){
 const distance=Math.abs(e.x-p.x),dir=Math.sign(p.x-e.x)||e.dir;
 if(distance<config.near)s.spacing='retreat';
 else if(distance>config.far)s.spacing='approach';
 else if(s.spacing==='retreat'&&distance>=config.retreatStop||
         s.spacing==='approach'&&distance<=config.approachStop)s.spacing='hold';
 const speed=e.cd>0?55:82,limit=bounds(g);
 const desired=s.spacing==='retreat'?config.retreatStop:s.spacing==='approach'?config.approachStop:distance;
 const target=clamp(p.x-dir*desired,limit.min,limit.max);
 const x=e.x+clamp(target-e.x,-speed*dt,speed*dt);
 const horizontal=Math.abs(x-e.x)>.05&&(s.spacing!=='retreat'||(x-e.x)*dir<0);
 let lane=p.y;
 if(blocked){
  const alternate=[-23.5,23.5].map(offset=>clamp(p.y+offset,g.groundBounds.min,g.groundBounds.max));
  lane=alternate.find(y=>!D.shotBlocked(g,e,y,p))??e.y;
 }
 const y=e.y+clamp(lane-e.y,-speed*.60*dt,speed*.60*dt);
 e.walk=0;
 if(horizontal&&N.Street209.horizontalStep(g,e,x))return true;
 if(Math.abs(y-e.y)>.05&&clear(g,e,y,e.x)){
  e.walk=1;
  e.walkPhase=((e.walkPhase||0)+Math.abs(y-e.y)/102)%1;
  e.y=y;
 }
 return true;
}
function kickLanding(g,e,p,dir,beforeImpact){
 if(!p.down||p.hp<=0)return;
 const limits=bounds(g);
 if(!Number.isFinite(p.fallFrom))return;
 if(!N.Street209.horizontalClear(g,{...p,x:beforeImpact},p.x,e))p.x=p.fallFrom=beforeImpact;
 const start=p.fallFrom;
 const desired=clamp(e.x+dir*config.landing,limits.min,limits.max);
 const travel=Math.max(0,(desired-start)*dir);
 let furthest=start;
 // Find the last clear point along the existing knockdown slide.
 for(let d=0;d<travel;){
  d=Math.min(d+3,travel);
  const x=start+dir*d;
  if(!N.Street209.horizontalClear(g,p,x,e))break;
  furthest=x;
 }
 p.fallTo=furthest;
 state(e).preferChain=true;
}
function prune(g,s){
 s.jumps=s.jumps.filter(at=>at<=g.time&&g.time-at<config.jumpWindow);
}
function observed(g,e,p,prevX){
 const s=state(e);
 prune(g,s);
 if(!p.jump||p.flight||p.down||p.heldBy||p.grappleSession119?.active){
  s.checkedJump=false;
  s.jumpAt=null;
  return;
 }
 const dx=p.x-e.x;
 if(s.checkedJump||Math.abs(dx)>config.jumpObserveRange||Math.abs(p.y-e.y)>27||
    Math.abs(p.x-prevX)<.1||(p.x-prevX)*dx>=0)return;
 s.checkedJump=true;
 s.jumpAt=g.time;
 s.jumps.push(g.time);
}
const tick=P.tick;
P.tick=function(dt,input){
 const p=this.player,prevX=p.x,before=this.time;
 const result=tick.call(this,dt,input);
 if(this.time>before&&p===this.player&&this.playing&&!this.transition&&!this.finScene&&!this.alleyIntro){
  for(const e of this.enemies){
   if(!is(e)||e.hp<=0||e.dormant||e.entry||e.entering||e.fleeing||e.liftEntry||
      this.player!==p||!N.LockedBattles222.visible(this,e))continue;
   observed(this,e,p,prevX);
  }
 }
 return result;
};

function commit(g,e,name){
 const previous=e.act;
 g.enemyAct(e,name,1,.3,{enemies210:true});
 return !!e.act&&e.act!==previous&&e.act.name===name;
}
function postThrowDefense(e){
 return is(e)&&e.grabRules223?.protectionSeconds==null;
}
function tryPostThrowKick(g,e,p,s){
 const q=e.grab223;
 if(!postThrowDefense(e)||q?.throwDefenseReadyAt==null||q.pendingThrow||q.needResponse||
    q.waitingGetUp223||e.wakeInv>0||q.stoodAt===s.lastThrowRoll||
    g.time-q.throwDefenseReadyAt>1.5||g.time<(s.defensiveKickAt??0)||
    p.jump||p.down||p.flight||p.heldBy||Math.abs(p.x-e.x)>100||
    Math.abs(p.y-e.y)>=config.lane||!N.Enemies210.ready(g,e))return false;
 const delta=p.x-e.x,previous=(p.prevX??p.x)-e.x;
 if(Math.abs(previous)<=Math.abs(delta)+.1)return false;
 s.lastThrowRoll=q.stoodAt;
 const seed=s.throwSeed??N.EnemyIdentity233.hash('Frankie:'+String(g.environment156?.seed??'urban')+':'+g.zone+':'+e.id);
 s.throwSeed=(Math.imul(seed,1664525)+1013904223)>>>0;
 const roll=g.grabRandom198?.next?N.Grab198.random(g):s.throwSeed/4294967296;
 const started=roll<.35&&commit(g,e,'chainKick');
 if(started)s.defensiveKickAt=g.time+7;
 g.event('frankiePostThrowKick',{enemy:e.id,roll,started});
 return started;
}
function chooseAir(g,e,p,s,legacy,distance,dy){
 if(!p.jump||distance>155||Math.abs(dy)>=27||s.jumpAt==null||g.time-s.jumpAt<.18||
    p.jumpVx*(p.x-e.x)>=0||!N.Enemies210.ready(g,e)||
    g.time<(legacy.cd.chainRise||0))return false;
 const serial=N.Audit135.init(g).airSerial;
 if(s.airDecision===serial)return false;
 const director=D.init(g);
 if(g.time-director.jumpAt<D.config.antiAirReaction)return false;
 s.airDecision=serial;
 const chance=[.50,.50,.65,.78,.90][Math.min(4,s.jumps.length)];
 if(Math.random()>=chance)return false;
 return commit(g,e,'chainRise');
}
function eligibleWeight(options){
 let roll=Math.random()*options.reduce((sum,[,weight])=>sum+weight,0);
 return options.find(([,weight])=>(roll-=weight)<0)?.[0]??'position';
}
function ai(g,e,p,legacy,dt){
 const s=state(e),distance=Math.abs(p.x-e.x),dy=p.y-e.y;
 prune(g,s);
 if(p.jump){
  if(chooseAir(g,e,p,s,legacy,distance,dy))return true;
  return position(g,e,p,s,dt);
 }
 if(!N.Enemies210.ready(g,e)||Math.abs(dy)>=config.lane||g.time<legacy.decision){
  return position(g,e,p,s,dt);
 }
 if(tryPostThrowKick(g,e,p,s))return true;
 if(distance<=100){
  legacy.decision=g.time+config.decision;
  const weak=p.hp/p.maxHp<.5;
  const candidates=[['chainKick',weak?25:45],['position',weak?20:25]];
  if(distance<=78)candidates.push(['chainFist',weak?55:30]);
  const choice=eligibleWeight(candidates);
  if(choice!=='position'&&commit(g,e,choice))return true;
  return position(g,e,p,s,dt);
 }
 if(distance<config.near||distance>config.far)return position(g,e,p,s,dt);
 legacy.decision=g.time+config.decision;
 const blocked=D.shotBlocked(g,e,e.y,p);
 if(blocked)return position(g,e,p,s,dt,true);
 const canLash=g.time>=(legacy.cd.chainLash||0);
 const canSweep=g.time>=(legacy.cd.chainSweep||0);
 const options=[];
 if(canLash)options.push(['chainLash',p.blocking?45:60]);
 if(canSweep)options.push(['chainSweep',p.blocking?55:40]);
 if(options.length){
  const last=legacy.history.at(-1)?.attack;
  const chance=s.jumps.length>=4?.20:s.jumps.length>=3?.14:.09;
  if(!s.preferChain&&last!=='chainFeint210'&&g.time>=s.feintAt&&Math.random()<chance&&commit(g,e,'chainFeint210')){
   s.feintAt=g.time+config.feintCooldown;
   return true;
  }
  if(commit(g,e,eligibleWeight(options))){
   s.preferChain=false;
   return true;
  }
 }
 return position(g,e,p,s,dt);
}
N.FrankieAI={config,is,ai,kickLanding,postThrowDefense};
})(globalThis.NeonCombat);
