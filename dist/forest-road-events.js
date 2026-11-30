/* Authored Forest Road traffic, rockfall and ambient wildlife. */
(function(root){
 'use strict';
 const N=root.NeonCombat,F=root.ForestRoad;
 const trafficSpeed=390,fallTime=.54,rockAfter=.36;
 const between=(n,a,b)=>n>=a&&n<=b;
 const paired=e=>e.hold||e.heldBy||e.pairVisual||e.grappleSession119?.active;
 const locked=e=>e.down>0||e.stun>0||e.shock>0||e.flight||N.GrappleRecovery119.active(e);
 function actors(g){
  return [g.player,...g.enemies].filter(e=>e.hp>0&&!e.entry&&!e.dormant);
 }
 function canWarn(g){
  return g.player.hp>0&&!locked(g.player)&&!actors(g).some(paired);
 }
 function hittable(e){
  return !paired(e)&&!locked(e)&&!e.jump&&!(e.inv>0)&&!(e.wakeInv>0);
 }
 function heroHasResponse(g){
  const D=N.Director148,A=N.Audit135;
  if(g.time<A.init(g).responseAt)return false;
  if(!A.enabled(g))return true;
  // Respect nearby impact reservations already granted to enemies.
  return !D.pressure(g).rows.some(({enemy,action,target})=>target==='hero'&&
   D.actualTimes(enemy,action).some(t=>between(t-action.t,-D.config.responseGap,D.config.impactGap)));
 }
 function strike(g,targets,hit,damage,dir){
  for(const actor of targets){
   if(!hit(actor)||!hittable(actor)||actor===g.player&&!heroHasResponse(g))continue;
   if(g.damage(actor,damage,dir(actor),true,{stageHazard:true,hazard179:true})&&actor===g.player){
    const audit=N.Audit135.init(g);
    audit.responseAt=Math.max(audit.responseAt,g.time+N.Director148.config.impactGap);
   }
  }
 }
 function enter(g,d){
  g.forestRoad.events={
   traffic:d.traffic?{phase:'waiting',passes:0,t:0}:null,
   rockfall:d.rockfall?{phase:'waiting',t:0,readyAt:g.time,spent:[]}:null,
   wildlife:d.wildlife.map(w=>({...w,age:null,dir:1}))
  };
 }
 function traffic(g,d,s,dt,targets){
  if(!s||s.phase==='done')return;
  const lane=d.traffic,[start,end]=lane.route;
  if(s.phase==='waiting'){
   if(g.time<(s.readyAt??0)||(g.player.x-d.arrival[0])*root.ForestRoadLayout.direction<240||!canWarn(g))return;
   Object.assign(s,{phase:'warning',t:0});
   g.event('forestTrafficWarning');
   return;
  }
  if(s.phase==='warning'){
   if(!canWarn(g))return;
   s.t+=dt;
   if(s.t<lane.warningSeconds)return;
   Object.assign(s,{phase:'moving',x:start[0],y:start[1],t:0,seen:new Set()});
   return;
  }
  const previous=s.x,dir=Math.sign(end[0]-start[0]),carHalfWidth=lane.width/2;
  s.x+=dir*trafficSpeed*dt;
  s.t+=dt;
  strike(g,targets,e=>{
   if(s.seen.has(e.id)||!between(e.y,...lane.collisionBand)||
      !between(e.x,Math.min(previous,s.x)-carHalfWidth,Math.max(previous,s.x)+carHalfWidth))return false;
   s.seen.add(e.id);
   return true;
  },18,()=>dir);
  if((s.x-end[0])*dir>=0){
   s.passes++;
   Object.assign(s,{phase:s.passes>=lane.maxPassesPerEntry?'done':'waiting',readyAt:g.time+lane.resetDelaySeconds});
  }
 }
 function rockfall(g,d,s,dt,targets){
  if(!s||s.phase==='done')return;
  const fall=d.rockfall;
  if(s.phase==='waiting'){
   if(g.time<s.readyAt||!canWarn(g))return;
   const i=fall.impactRects.findIndex(([left,,right])=>!s.spent.includes(left)&&
    g.player.x>=left-45&&g.player.x<=right+195&&left>=g.camera&&right<g.camera+960);
   if(i<0)return;
   Object.assign(s,{phase:'warning',rect:fall.impactRects[i],t:0});
   g.event('forestRockWarning');
   return;
  }
  if(s.phase==='warning'&&!canWarn(g))return;
  s.t+=dt;
  if(s.phase==='warning'&&s.t>=fall.warningSeconds){
   Object.assign(s,{phase:'falling',t:0});
  }else if(s.phase==='falling'&&s.t>=fallTime){
   const [left,top,right,bottom]=s.rect;
   strike(g,targets,e=>between(e.x,left,right)&&between(e.y,top,bottom),22,
    e=>e.x<(left+right)/2?-1:1);
   s.spent.push(left);
   Object.assign(s,{phase:'landing',t:0,readyAt:g.time+fall.minimumGapSeconds});
   g.event('forestRockImpact');
  }else if(s.phase==='landing'&&s.t>=rockAfter){
   s.phase=s.spent.length===fall.impactRects.length?'done':'waiting';
  }
 }
 function wildlife(g,s,dt,targets){
  for(const w of s.wildlife){
   if(w.age!==null){w.age=Math.min(w.age+dt,2.5);continue;}
   const [x]=w.anchor;
   const approaching=targets.find(e=>Math.abs(e.x-x)<(w.kind==='squirrel'?115:135));
   const disturbance=targets.find(e=>Math.abs(e.x-x)<300&&(e.act||e.stun));
   const traffic=s.traffic;
   const vehicle=traffic?.phase==='moving'&&Math.abs(traffic.x-x)<320;
   const source=w.kind==='birds'?disturbance:approaching||disturbance;
   if(!source&&!(w.kind==='deer'&&vehicle))continue;
   w.dir=w.kind==='squirrel'?-1:Math.sign(x-(source?.x??traffic.x))||1;
   w.age=0;
  }
 }
 function tick(g,d,dt){
  const s=g.forestRoad.events,targets=actors(g);
  traffic(g,d,s.traffic,dt,targets);
  rockfall(g,d,s.rockfall,dt,targets);
  wildlife(g,s,dt,targets);
 }
 function warning(g){
  const s=g.forestRoad.events;
  if(s?.traffic?.phase==='warning')return 'ONCOMING CAR · MOVE TO THE SHOULDER';
  if(['warning','falling'].includes(s?.rockfall?.phase))return 'FALLING ROCKS · MOVE TO THE FOREGROUND';
  return null;
 }
 F.events={enter,tick,warning,trafficSpeed,fallTime,rockAfter};
})(globalThis);
