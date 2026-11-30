/* Carmen's standard baton strikes and range choices share the native action clock. */
(function(N){
'use strict';
const config={takedownReach:115,taserMin:180,taserMax:340,taserAlign:1,lane:22,takedownCooldown:4,sprayReach:92,sprayCooldown:9,sprayStun:.8,sprayRecovery:1.2};
const moves={
 batonCombo:{windows:[[16,20],[28,32],[41,46]],hitRecovery:28,missRecovery:38},
 batonTakedown:{windows:[[23,28]],hitRecovery:34,missRecovery:46},
 batonRise:{windows:[[11,16]],hitRecovery:29,missRecovery:39},
};

function is(e){
 return e?.type==='cop'&&!e.boss185&&!e.miniBoss185&&!e.strong185&&!e.prisonGuard224&&!e.worker233&&!e.labWorker166;
}
function baton(e){
 return e.weapon==='baton'&&!e.disarmed;
}
function clearPath(g,e,p){
 if(N.Director148.shotBlocked(g,e,e.y,p))return false;
 const dir=Math.sign(p.x-e.x)||e.dir;
 const m=N.Taser206.muzzle(g,e,dir);
 return !g.props.some(q=>{
  if(!q.solid||q.hp<=0&&!q.routeCar197||Math.abs(q.y-e.y)>24)return false;
  const height=q.height205||(q.routeCar197?160:q.kind==='table'?60:70);
  const width=q.width205||(q.routeCar197?375:q.kind==='table'?80:44);
  const edge=q.x-dir*width/2;
  const z=N.CarmenTaser.probeHeight(g,{owner:e,dir,z206:m.z,launch206:{x:m.x}},edge);
  return height>=z&&Math.max(p.x,m.x)>q.x-width/2&&Math.min(p.x,m.x)<q.x+width/2;
 });
}
function rangedLane(g,e,p){
 const distance=Math.abs(p.x-e.x);
 return p.hp>0&&!p.down&&!p.flight&&!p.heldBy&&!p.jump&&distance>=config.taserMin&&distance<=config.taserMax&&
  Math.abs(p.y-e.y)<config.lane&&N.LockedBattles222.visible(g,e)&&clearPath(g,e,p);
}
function observe(g,e,s){
 const p=g.player;
 if(e.hp<=0||e.dormant||e.entry||e.entering||e.heldBy||e.flight||e.down||g.transition||g.finScene||
    !rangedLane(g,e,p)){
  s.carmenAim=null;
  return;
 }
 if(s.carmenAim?.target!==p)s.carmenAim={target:p,since:g.time};
}
function aligned(g,e,p,s){
 return s.carmenAim?.target===p&&g.time-s.carmenAim.since+1e-8>=config.taserAlign&&rangedLane(g,e,p);
}
function choose(g,e,p,s,distance,available,taserReady){
 const log=(move,reason)=>{s.carmenDecision={at:g.time,distance,move,reason};return move;};
 if(p.jump)return log(null,'airborne target');
 if(distance<config.taserMin){
  if(baton(e)&&distance<=config.takedownReach&&available(g,e,'batonTakedown'))
   return log('batonTakedown','inside takedown reach and below taser minimum');
  if(canSpray(g,e,p)&&available(g,e,'carmenSpray')&&(!baton(e)||s.history?.slice(-2).some(row=>row.attack==='batonTakedown')))
   return log('carmenSpray','close follow-up when takedown is unavailable');
  if(baton(e)&&distance<=126)return log('batonCombo','close baton fallback');
  return log(null,'close to baton reach');
 }
 if(aligned(g,e,p,s)&&taserReady(g,e)&&available(g,e,'taserShot')&&Math.random()<N.CarmenTaser.shotChance(g,s))
  return log('taserShot','continuous clear firing lane');
 return log(null,N.CarmenTaser.misses(g,s)>=2?'close after missed probes':'seek or hold firing lane');
}
function canSpray(g,e,p){
 return p.hp>0&&!p.jump&&!p.down&&!p.flight&&!p.heldBy&&!p.hold&&!p.grappleSession119?.active&&p.stun<=0&&p.shock<=0&&
  g.time>=(p.shockImmune210??0)&&Math.abs(p.x-e.x)<=config.sprayReach&&Math.abs(p.y-e.y)<config.lane;
}
function spray(g,e,a){
 const p=g.player;
 if(a.sprayReleased||a.t+1e-9<a.hitAt)return;
 a.sprayReleased=true;
 const x=e.x+a.dir210*26,y=e.y-93;
 g.effects.push({kind:'carmenSpray',x,y,dir:a.dir210,life:.23,total:.23});
 if(!canSpray(g,e,p)||p.inv>0||p.wakeInv>0||p.blocking||(p.x-e.x)*a.dir210<0||!clearPath(g,e,p))return;
 p.stun=config.sprayStun;
 p.pepperImpairedUntil=g.time+config.sprayStun+config.sprayRecovery;
 p.shockImmune210=p.pepperImpairedUntil+N.Enemies210.config.shockGrace;
 p.act=null;
 g.cancelCharge();
 g.fx(p.x,p.y-120,'PEPPER SPRAY','#fabc82');
 g.event('carmenSprayHit',{target:p.id});
}
function pose(a){
 const d=a?.carmenTiming;
 if(!d)return null;
 const t=a.t*60+1e-7,index=d.windows.findIndex(([,end])=>t<end);
 if(index<0){
  const end=d.windows.at(-1)[1];
  const progress=(t-end)/(a.total*60-end);
  return {index:progress<.30?3:0,active:false};
 }
 const [at]=d.windows[index];
 if(t<at){
  const start=index?d.windows[index-1][1]:0;
  const progress=(t-start)/(at-start);
  return {index:progress<.23?0:3,active:false};
 }
 const downward=a.name==='batonTakedown'||a.name==='batonCombo'&&index===2;
 return {index:a.name==='batonRise'?5:4,active:true,strike:index,downward};
}
N.CarmenBaton={config,is,baton,moves,clearPath,observe,aligned,choose,canSpray,spray,pose};
})(globalThis.NeonCombat);
