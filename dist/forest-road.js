/* Forest Road campaign sections and preserved travel from the Airstrip to the Base. */
(function(root){
 'use strict';
 const N=root.NeonCombat,P=N.Brawler.prototype,M=root.ForestRoadLayout,clamp=N.clamp;
 const firstZone=N.ZONES.length,travel=M.direction,exitInput=M.connections.exit.input;
 const levels=Object.fromEntries(M.sections.map((section,index)=>{
  const d={...section,key:section.id,id:'forest-road-'+section.id,
   arrival:section.entry,name:'FOREST ROAD / '+section.title,zone:firstZone+index,start:0,end:section.width,
   surface:'asphalt',geometry:{start:0,floor:section.ground[1]},
   environment:{outdoor:true,forest:true,windExposure:section.windExposure,
    surfacePatches:section.surfaces,runoffSurfaces:section.weatherRunoff,template:true,drawScenery:(c,g)=>root.ForestRoadView?.scene(c,g)}};
  const registered=root.EnvironmentController162.defineOutdoor({...d,...d.environment,profile:d.environment,assets:[],skyHeight:195});
  N.ZONES.push(registered);
  return [section.id,registered];
 }));
 const keys=M.sections.map(s=>s.id);
 const active=g=>!!g.forestRoad&&keys[g.zone-firstZone]===g.forestRoad.key;
 const level=g=>levels[g.forestRoad.key];
 for(const d of Object.values(levels)){
  N.Adaptive222.register(d.id,{matches:g=>active(g)&&g.zone===d.zone,
   eligibleEnemies:[...new Set(d.encounter.waves.flat())],mode:'endpoint',maxLiving:2,maxLocks:0});
 }
 function propItems(d){
  return d.objects.filter(o=>o.kind==='crate').map(o=>({
   id:o.id,kind:'crate',x:o.anchor[0],y:o.anchor[1],hp:15,solid:true,width205:34,height205:32,
   forestRoadDrop:o.drop
  }));
 }
 function pickups(d){
  return d.objects.filter(o=>o.kind==='existing-health-pickup').map(o=>({
   id:o.id,kind:'pizza',value:25,x:o.anchor[0],y:o.anchor[1]
  }));
 }
 function enter(g,key){
  const d=levels[key],s=g.forestRoad,p=g.player,[x,y]=d.arrival;
  g.unlink(p);
  for(const enemy of g.enemies)g.unlink(enemy);
  N.Companion126?.cancel(g);
  g.cancelCharge();
  Object.assign(s,{key,wave:-1,spawnIndex:0,arrivalX:x,armed:false});
  if(!s.visited.includes(key))s.visited.push(key);
  Object.assign(g,{zone:d.zone,sceneSelection:d.id,camera:d.camera.entry,
   enemies:[],pending:[],props:propItems(d),items:pickups(d),
   nextSpawn:g.time,zoneClear:false,awaiting:false,bossStage:3,levelClear:null,
   encounter222:null,encounterConfigCache222:null,encounterSection222:null,lockedBattle:null,director148:null,
   targetEnemy:null,targetDefeatedAt:null,finScene:null,bossEnding:null,alleyIntro:null,
   projectiles:[],thrownWeapons248:[],forestBolts125:[],nightshadeBullets255:[],grenades102:[],
   ordnance204:null,gunCoordinator213:null,effects:[],civilians:[],patrons:[],buffer:null});
  g.contacts.clear();
  Object.assign(p,{x,prevX:x,y,prevY:y,dir:travel,walk:0,running:false,act:null,blocking:false,
   down:0,flight:null,jump:0,stun:0,shock:0,grappleZ:0,grappleAngle:0,pairVisual:null,inv:Math.max(p.inv,.35)});
  if(g.gunner125)Object.assign(g.gunner125,{x:x-travel*58,y:y+5,z:0,walk:0,state:'follow'});
  for(const o of d.objects)if(o.kind==='physical-weapon')N.Weapons248?.spawn(g,o.item,o.anchor[0],o.anchor[1],o.id);
  F.events.enter(g,d);
  g.enterEnvironmentLevel162(d);
  s.checkpoint=checkpoint(g);
  g.event('zone',{name:d.name});
 }
 function start(g,key='entrance',{fromAirstrip=false}={}){
  if(!Object.hasOwn(levels,key))return false;
  if(!fromAirstrip)g.reset(0);
  for(const flag of ['privateAirstrip','airport309','syndicateBase','mtValor','wrestlingArena','downtown345',
   'uptown','hotelRoute','hotelKitchen','industrial317','rooftop201','destination183','practice278',
   'homeOffer327','homeVisit327'])g[flag]=null;
  Object.assign(g,{forestRoad:{key,visited:[],cleared:[],fromAirstrip},playing:true,won:false,
   transition:null,transitionAlpha:0});
  enter(g,key);
  return true;
 }
 function beginFromAirstrip(g){
  if(!N.PrivateAirstrip.active(g)||N.PrivateAirstrip.level(g).id!==M.connections.entry.from||
   !g.privateAirstrip.completed||g.transition)return false;
  g.transition={forestRoad:true,phase:'out',to:'entrance',fromAirstrip:true,t:0};
  return true;
 }
 const reset=P.reset;
 P.reset=function(...args){this.forestRoad=null;return reset.apply(this,args);};
 const ground=Object.getOwnPropertyDescriptor(P,'groundBounds').get;
 const combat=Object.getOwnPropertyDescriptor(P,'combatBounds').get;
 Object.defineProperty(P,'groundBounds',{configurable:true,get(){
  if(!active(this))return ground.call(this);
  const [,min,,max]=level(this).ground;
  return {min,max};
 }});
 Object.defineProperty(P,'combatBounds',{configurable:true,get(){
  if(!active(this))return combat.call(this);
  const [min,,max]=level(this).ground;
  return {min,max};
 }});
 const advance=P.advanceTransition;
 P.advanceTransition=function(dt){
  const tr=this.transition;
  if(!tr?.forestRoad)return advance.call(this,dt);
  tr.t+=dt;
  this.player.walk=0;
  this.player.running=false;
  const fade=.32;
  if(tr.phase==='out'){
   this.transitionAlpha=clamp(tr.t/fade,0,1);
   if(tr.t<fade)return;
   if(tr.fromAirstrip)start(this,tr.to,{fromAirstrip:true});
   else if(tr.to===M.connections.exit.to){
    N.City334?.boundary(this,'mission-complete','forest-road-base-approach');
    N.SyndicateBase.start(this,'checkpoint',{from:'forest-road',preserve:true});
   }else enter(this,tr.to);
   this.transition={forestRoad:true,phase:'in',t:0};
   this.transitionAlpha=1;
  }else{
   this.transitionAlpha=1-clamp(tr.t/fade,0,1);
   if(tr.t>=fade){this.transition=null;this.transitionAlpha=0;}
  }
 };
 const reinforce=P.reinforce;
 P.reinforce=function(...args){
  if(!active(this))return reinforce.apply(this,args);
  const row=this.pending[0];
  if(this.transition||!row||this.time<this.nextSpawn)return;
  const A=N.Adaptive222;
  if(this.encounters222Enabled===false){
   if(this.enemies.filter(e=>e.hp>0).length>=2)return;
  }else if(!A.eligible(this,row.type,{introduction:true}))return;
  const s=this.forestRoad,spots=level(this).encounter.spawns;
  const [left,top,right,bottom]=spots[s.spawnIndex++%spots.length];
  const x=(left+right)/2,y=(top+bottom)/2,fromX=travel<0?left+7:right-7;
  const e=A.spawnEnemy(this,row.type,y,x);
  if(!e)return;
  this.pending.shift();
  A.unlock(this,e);
  Object.assign(e,{x:fromX,prevX:fromX,dir:Math.sign(this.player.x-x)||-1,activeAt:this.time+.55,
   entry:{fromX,fromY:y,toX:x,toY:y,t:0}});
  this.nextSpawn=this.time+.72;
 };
 function contain(g,actor,dt){
  if(actor.hp<=0||actor.jump||actor.down||actor.flight||actor.heldBy||actor.hold||actor.entry)return;
  const d=level(g);
  for(const o of d.obstacles){
   const [left,top,right,bottom]=o.rect;
   if(!o.blocksGround||actor.x<=left||actor.x>=right||actor.y<=top||actor.y>=bottom)continue;
   if(actor.prevX<=left||actor.prevX>=right){
    actor.x=actor.prevX<=left?left:right;
    // The authored shoulder obstacles all leave a route around the foreground side.
    if(actor!==g.player&&!actor.act&&!actor.stun&&!actor.shock&&actor.forestDetourAt!==g.time){
     actor.forestDetourAt=g.time;
     actor.y=Math.min(bottom+3,actor.y+95*dt);
    }
   }else if(actor.prevY<=top)actor.y=top;
   else if(actor.prevY>=bottom)actor.y=bottom;
   else actor.y=bottom;
  }
  const [left,top,right,bottom]=d.ground;
  actor.x=clamp(actor.x,left,right);
  actor.y=clamp(actor.y,top,bottom);
 }
 function resumeShoulderPursuit(g,e,dt){
  if(e.hp<=0||e.act||e.entry||e.heldBy||e.hold||e.jump||e.down||e.flight||e.stun||e.shock||
   e.recovering>0||e.standingLock>0||e.guarding>0||
   g.player.down||g.player.heldBy||e.directorRole148!=='PrimaryAttacker')return;
  const x=g.player.x,dir=Math.sign(x-e.x);
  const obstacle=level(g).obstacles.find(({blocksGround,rect:[left,,right,bottom]})=>
   blocksGround&&e.x>left&&e.x<right&&Math.abs(e.y-bottom)<4&&(x<left-45||x>right+45));
  if(!obstacle)return;
  const step=72*dt,progress=(e.x-e.prevX)*dir;
  if(progress>=step)return;
  e.x=clamp(e.prevX+dir*step,g.bounds.min,g.bounds.max);
  e.y=obstacle.rect[3]+3;
  e.dir=dir;
  e.walk=1;
  e.walkPhase=((e.walkPhase||0)+step/102)%1;
 }
 const resolveFurniture=P.resolveFurniture;
 P.resolveFurniture=function(actor,dt){
  const result=resolveFurniture.call(this,actor,dt);
  if(active(this))contain(this,actor,dt);
  return result;
 };
 const reveal=P.revealFurniture;
 P.revealFurniture=function(prop){
  if(!active(this)||!prop.forestRoadDrop)return reveal.call(this,prop);
  if(prop.lootChecked)return;
  prop.lootChecked=true;
  N.Weapons248?.spawn(this,prop.forestRoadDrop,prop.x,prop.y,prop.id+'-weapon');
 };
 function atExit(g){
  const [left,top,right,bottom]=level(g).exit,p=g.player;
  return p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom;
 }
 function advanceEncounter(g,d){
  const s=g.forestRoad,waves=d.encounter.waves;
  if(s.wave<0?(g.player.x-d.encounter.triggerX)*travel<0:g.enemiesRemaining||!g.settledDefeats())return;
  if(++s.wave<waves.length){
   g.pending=waves[s.wave].map(type=>({type}));
   g.nextSpawn=g.time+.25;
   return;
  }
  g.zoneClear=true;
  s.cleared.push(d.key);
  s.checkpoint=checkpoint(g);
  g.event('clear');
  N.City334?.boundary(g,'checkpoint','forest-road-clear-'+d.key);
 }
 const finish=P.finishFinancialTick;
 P.finishFinancialTick=function(dt){
  if(!active(this))return finish.call(this,dt);
  if(this.transition||this.practice278)return;
  const d=level(this),s=this.forestRoad,p=this.player;
  for(const e of this.enemies){
   contain(this,e,dt);
   resumeShoulderPursuit(this,e,dt);
  }
  const following=clamp(p.x-M.camera.viewportAnchorX+(p.dir===travel?travel*M.camera.lookAhead:0),...d.camera.clamp);
  this.camera+=(following-this.camera)*Math.min(1,6*dt);
  if(!this.zoneClear)advanceEncounter(this,d);
  F.events.tick(this,d,dt);
  if(!this.input[exitInput]||(p.x-s.arrivalX)*travel>140)s.armed=true;
  if(this.zoneClear&&s.armed&&this.input[exitInput]&&atExit(this)&&N.Airport309.actionable(this)){
   this.transition={forestRoad:true,phase:'out',to:d.next,t:0};
  }
 };
 const grab=P.tryGrab;
 P.tryGrab=function(automatic,...args){
  if(automatic&&active(this)&&this.zoneClear&&this.input[exitInput]&&atExit(this))return false;
  return grab.call(this,automatic,...args);
 };
 function savedCheckpoint(save){
  const q=save?.forestRoadCheckpoint;
  if(q?.version!==1||!Object.hasOwn(levels,q.key)||!Object.hasOwn(N.HEROES,q.hero))return null;
  if(!Array.isArray(q.visited)||!Array.isArray(q.cleared)||!Array.isArray(q.props)||
   !Array.isArray(q.pickups)||!Array.isArray(q.rockfallSpent)||q.economy?.schema!==1||!Number.isFinite(q.hp)||q.hp<=0)return null;
  return q;
 }
 function checkpoint(g){
  const p=g.player,s=g.forestRoad;
  return {
   version:1,key:s.key,hero:p.type,hp:p.hp,energy:p.defense,lives:g.lives,
   economy:N.MasterItems319.save(g),fromAirstrip:s.fromAirstrip,protocol:g.jackProtocolChoice,
   visited:[...s.visited],cleared:[...s.cleared],zoneClear:g.zoneClear,
   props:g.props.filter(prop=>prop.forestRoadDrop&&prop.lootChecked).map(prop=>prop.id),
   pickups:g.items.filter(item=>!item.gone).map(item=>item.id),
   trafficPasses:s.events.traffic?.passes??0,routeDirection:travel,rockfallSpent:[...(s.events.rockfall?.spent??[])]
  };
 }
 const saveEnvironment=P.saveEnvironment156,loadEnvironment=P.loadEnvironment156;
 P.saveEnvironment156=function(){
  const data=saveEnvironment.call(this);
  if(!active(this)||this.practice278)return data;
  const s=this.forestRoad;
  if(this.player.hp>0&&!this.transition&&(s.wave<0||this.zoneClear))s.checkpoint=checkpoint(this);
  data.forestRoadCheckpoint=s.checkpoint;
  return data;
 };
 P.loadEnvironment156=function(data,replay=false){
  const env=loadEnvironment.call(this,data,replay);
  const q=!replay&&savedCheckpoint(data);
  if(!q||!active(this)||this.practice278||q.key!==this.forestRoad.key||q.hero!==this.player.type)return env;
  const d=level(this),s=this.forestRoad,p=this.player;
  enter(this,d.key);
  N.MasterItems319.restore(this,q.economy);
  Object.assign(s,{fromAirstrip:!!q.fromAirstrip,visited:keys.filter(key=>q.visited.includes(key)),
   cleared:keys.filter(key=>q.cleared.includes(key)),checkpoint:q,wave:q.zoneClear?d.encounter.waves.length:-1,spawnIndex:0});
  this.zoneClear=!!q.zoneClear;
  this.enemies=[];this.pending=[];this.nextSpawn=this.time;
  this.props=propItems(d).filter(prop=>!q.props.includes(prop.id)&&
   !this.weaponRun248?.records[prop.id+'-weapon']);
  this.items=pickups(d).filter(item=>q.pickups.includes(item.id));
  p.hp=clamp(q.hp,1,p.maxHp);
  if(Number.isFinite(q.energy))p.defense=clamp(q.energy,0,p.maxDefense);
  if(Number.isSafeInteger(q.lives)&&q.lives>=0)this.lives=q.lives;
  if(q.hero==='jack'&&q.protocol)N.JackProtocols?.selected(this,q.protocol);
  F.events.enter(this,d);
  const {traffic,rockfall}=s.events;
  if(traffic&&Number.isSafeInteger(q.trafficPasses)&&q.trafficPasses>0){
   traffic.passes=Math.min(q.trafficPasses,d.traffic.maxPassesPerEntry);
   if(traffic.passes===d.traffic.maxPassesPerEntry)traffic.phase='done';
  }
  if(rockfall){
   rockfall.spent=d.rockfall.impactRects
    .filter(([left,,right])=>q.rockfallSpent.includes(q.routeDirection===travel?left:d.end-right))
    .map(rect=>rect[0]);
   if(rockfall.spent.length===d.rockfall.impactRects.length)rockfall.phase='done';
  }
  return env;
 };
 function status(g){
  const d=level(g);
  return F.events.warning(g)??(g.zoneClear?(d.next===M.connections.exit.to?'← SECURITY CHECKPOINT':'← ROAD OPEN · '+d.title):
   g.forestRoad.wave<0?'← FOLLOW THE ROAD · '+d.title:d.title+' · CLEAR THE ROAD');
 }
 const S=root.NeonScenes71,prior=S.start;
 const byId=new Map(Object.values(levels).map(d=>[d.id,d.key]));
 for(const d of Object.values(levels))S.scenes.push({id:d.id,zone:d.zone,name:d.name});
 S.start=function(g,id,...args){return byId.has(id)?start(g,byId.get(id)):prior.call(this,g,id,...args);};
 const F=root.ForestRoad=N.ForestRoad={levels,start,active,level,status,beginFromAirstrip,savedCheckpoint,sceneId:g=>level(g).id};
})(globalThis);
