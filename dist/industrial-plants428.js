(function(root){
 'use strict';
 const N=root.NeonCombat,H=N.Industrial317,P=N.Brawler.prototype,D=root.IndustrialPlants428Data;
 const room=g=>H.active(g)?D.floors[H.definition(g).key]:null;
 const inside=(q,x,y)=>Math.abs(x-q.x)<=q.w/2&&Math.abs(y-q.y)<=q.h/2;
 const onGround=(g,f)=>Math.abs(N.Plane304?.height(g,f)??(f.jump?25:f.grappleZ||0))<=12;
 const linked=f=>f.hold||f.heldBy||f.pairVisual||f.grappleSession119?.active||f.forestLock125;
 const unavailable=f=>f.dormant||f.entering||f.entry||f.fleeing||f.pitFall202||f.pitGone202;
 const machineHit={force:true,stageHazard:true,hazard179:true,ground:true};
 const pressPeriod=4.8;
 function pressCycle(g,q){
  const index=Math.floor((g.time+q.phase)/pressPeriod);
  const phase=(g.time+q.phase)-index*pressPeriod;
  const warn=phase<.94,hit=phase>=1.12&&phase<1.43;
  let closure=0;
  if(phase>=.94&&phase<1.12)closure=(phase-.94)/.18;
  else if(hit)closure=1;
  else if(phase>=1.43&&phase<2.05)closure=1-(phase-1.43)/.62;
  return {index,warn,hit,closure};
 }

 function moveOnBelts(g,f,belts,dt){
  if(f.hp<=0||linked(f)||!onGround(g,f)||f.flight||f.jump)return;
  const belt=belts.find(q=>inside(q,f.x,f.y));
  if(!belt)return;
  const displacement=N.clamp(f.x+belt.speed*dt,g.combatBounds.min,g.combatBounds.max)-f.x;
  f.x+=displacement;
  if(f.down){
   f.fallFrom+=displacement;
   f.fallTo+=displacement;
  }
 }

 function evadePit(g,f,pits,dt){
  if(f===g.player||linked(f)||f.hp<=0||f.flight||f.jump||f.down||f.stun||f.stagger||f.act)return;
  for(const pit of pits){
   if(Math.abs(f.x-pit.x)>pit.w/2+30||Math.abs(f.y-pit.y)>pit.h/2+10)continue;
   const safeY=pit.y<480?pit.y+pit.h/2+11:pit.y-pit.h/2-11;
   f.y+=Math.sign(safeY-f.y)*Math.min(Math.abs(safeY-f.y),105*dt);
   if(inside(pit,f.x,f.y))f.x=f.prevX<pit.x?pit.x-pit.w/2-4:pit.x+pit.w/2+4;
  }
 }

 function plunge(g,f,pit,art){
  const hero=f===g.player,metal=art.startsWith('smelter');
  const y=f.y,side=(f.prevX??f.x)<pit.x?-1:1;
  const safeY=pit.y<480?501:463;
  const safeX=pit.x+side*(pit.w/2+36);
  const x=N.clamp(f.x,pit.x-pit.w/2+10,pit.x+pit.w/2-10);
  const itemStart=g.items.length,dropStart=(g.weaponDrops248??[]).length;
  g.unlink(f);
  if(hero)g.cancelCharge();
  Object.assign(f,{x,prevX:x,down:0,downAge:0,jump:0,flight:null,wakeInv:0,inv:0,stun:0,shock:0,act:null,walk:0,grappleZ:0});
  if(f.hp>0)g.damage(f,f.hp+f.maxHp,side,true,{...machineHit,flight:true});
  if(f.hp>0)return;
  for(const drop of [...g.items.slice(itemStart),...(g.weaponDrops248??[]).slice(dropStart)]){
   Object.assign(drop,{x:safeX,y:safeY});
  }
  Object.assign(f,{x,prevX:x,y,prevY:y,fade:1,flight:null,down:0,landed:true,pitFall202:{
   industrial428:true,time:0,pit,safeX,safeY
  }});
  g.fx(x,y-42,metal?'MOLTEN STEEL':'CHEMICAL VAT',metal?'#ffc077':'#b9ff84');
  g.event('plantFall428',{actor:f.id,hero,kind:metal?'steel':'chemical'});
 }

 function burn(g,f,spills){
  if(f.hp<=0||linked(f)||!onGround(g,f)||g.time<(f.spillReady428??0))return;
  if(!spills.some(q=>((f.x-q.x)/(q.w/2))**2+((f.y-q.y)/(q.h/2))**2<=1))return;
  const hp=f.hp;
  if(g.damage(f,3,1,false,{...machineHit,statusTick257:true})){
   f.spillReady428=g.time+.8;
   if(f.hp<hp){
    g.fx(f.x,f.y-82,'CORROSIVE SPILL','#c5ff90');
    g.event('plantSpill428',{actor:f.id});
   }
  }
 }

 function crush(g,f,presses){
  if(f.hp<=0||linked(f)||!onGround(g,f)||f.flight)return;
  for(const q of presses){
   const cycle=pressCycle(g,q);
   if(!cycle.hit||!inside(q,f.x,f.y))continue;
   const strikes=f.pressCycles428??=new Map();
   if(strikes.get(q)===cycle.index)continue;
   const loss=Math.min(f.hp-1,Math.round(f.maxHp*.44));
   if(loss>0&&!g.damage(f,loss,f.x<q.x?-1:1,true,machineHit))continue;
   if(loss<=0&&!f.down)g.knockDown(f,f.x<q.x?-1:1,f===g.player?1.65:1.45);
   strikes.set(q,cycle.index);
   g.fx(f.x,f.y-95,'STAMPING PRESS','#ffd28a');
   g.event('plantCrush428',{actor:f.id,damage:loss});
  }
 }

 function tick(g,dt){
  const floor=room(g);
  if(!floor||!g.playing||g.transition||g.practice278||g.player.hp<=0)return;
  const {pits=[],spills=[],belts=[],presses=[]}=floor;
  for(const f of [g.player,...g.enemies]){
   if(unavailable(f))continue;
   moveOnBelts(g,f,belts,dt);
   evadePit(g,f,pits,dt);
   const pit=!linked(f)&&onGround(g,f)&&pits.find(q=>inside(q,f.x,f.y));
   if(pit&&(f.hp>0||f.flight||f.down&&!f.landed))plunge(g,f,pit,floor.art);
   else{
    burn(g,f,spills);
    crush(g,f,presses);
   }
  }
 }

 const advance=P.tick;
 P.tick=function(dt,input){
  const before=this.time,result=advance.call(this,dt,input),step=this.time-before;
  if(step<=0||!room(this))return result;
  for(const f of [this.player,...this.enemies]){
   const fall=f.pitFall202;
   if(!fall?.industrial428)continue;
   if(f===this.player&&f.hp>0){
    const {safeX:x,safeY:y}=fall;
    Object.assign(f,{x,prevX:x,y,prevY:y,pitFall202:null,pitGone202:false,landed:true,fade:1});
   }else{
    fall.time+=step;
    f.pitGone202=fall.time>=.47;
   }
  }
  return result;
 };

 const settled=P.settledDefeats;
 P.settledDefeats=function(...args){
  if(room(this)&&this.enemies.some(f=>f.pitFall202?.industrial428&&!f.pitGone202))return false;
  return settled.apply(this,args);
 };

 root.IndustrialPlants428=N.IndustrialPlants428={room,tick,pressCycle};
})(globalThis);
