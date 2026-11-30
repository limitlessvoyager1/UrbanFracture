(function(root){
 'use strict';
 const N=root.NeonCombat,P=N.Brawler.prototype;
 const C=(v,min,max)=>Math.max(min,Math.min(max,v));
 const L=root.ValorFacilityLayout,{floors,rooms,controlLabels,access}=L;
 const zoneBase=N.ZONES.length;
 for(const [key,room] of Object.entries(rooms)){
  room.zone=N.ZONES.length;
  root.EnvironmentController162.registerIndoor(room.id,{floor:410});
  N.ZONES.push({id:room.id,key,name:'SYNDICATE RESEARCH FACILITY / '+room.title.toUpperCase(),
   title:room.title,start:0,end:960,interior:true,outdoor:false,geometry:{start:0,floor:410}});
 }
 const own=(o,k)=>Object.hasOwn(o,k);
 const active=g=>!!g?.valorFacility&&rooms[g.valorFacility.room]?.zone===g.zone;
 const current=g=>rooms[g.valorFacility.room];
 const campaignState=g=>g.valorFacilityWorld??={version:1,power:'main',alarm:false,
  airlock:false,records:{},cleared:{},supplies:{},visits:{},lastRoom:'lobby'};
 const states={
  research:'Research log archived. Trials were suspended after severe neurological reactions.',
  vivarium:'Observation log archived. The live animal studies were suspended when containment failed.',
  quarters:'Staff roster archived. The residential wing was evacuated under the last security order.',
  quarantine:'Quarantine file archived. The observation ward was isolated before the facility reopened.',
  orion:'ORION // Conversion interrupted during neural integration. Subject escaped before the procedure was complete.',
  robotics:'Assembly log archived. The robotics annex supplied the procedure room next door.',
  servers:'Facility records archived. The server archive cross-references Orion and the research division.'
 };
 const noCombat=g=>!g.pending.length&&!g.enemies.some(e=>e.hp>0&&!e.fleeing)&&g.settledDefeats();
 const free=g=>g.player.hp>0&&!g.transition&&!g.player.down&&!g.player.flight
  &&!g.player.act&&!g.player.heldBy&&!g.player.hold&&!g.player.jump&&!g.player.stun&&!g.player.shock
  &&!N.GrappleRecovery119.active(g.player);
 const nearby=(p,q)=>Math.abs(p.x-q.x)<59&&Math.abs(p.y-q.y)<33;
 const nav=g=>g.valorFacility.menu;
 function moveFlags(g){
  for(const key of ['uptown','hotelRoute','hotelKitchen','downtown345','feds316','government182','casino192','chinatown235',
   'hospital314','airport309','hydro243','subway238','stadium237','mall236','docks231','prison224','syndicateBase','industrial317','forestRoad'])
   g[key]=null;
  Object.assign(g,{playing:true,won:false,transition:null,levelClear:null,bossEnding:null,finScene:null,alleyIntro:null,uptownFade:null,destination183:null});
 }
 function arrive(g,key,from){
  const d=rooms[key],p=g.player,s=campaignState(g);
  g.unlink(p);
  for(const e of g.enemies)g.unlink(e);
  g.cancelCharge();N.Companion126?.cancel(g);
  g.valorFacility.room=key;
  g.valorFacility.menu=null;
  g.valorFacility.notice=null;
  g.valorFacility.heldInput={up:true,down:false};
  s.lastRoom=key;s.visits[key]=(s.visits[key]||0)+1;
  const returnDoor=d.doors.find(q=>q.to===from);
  const x=returnDoor?returnDoor.x:from==='elevator'&&d.lift?d.lift.x:145;
  Object.assign(p,{x,prevX:x,y:480,prevY:480,dir:x>=480?-1:1,act:null,jump:0,walk:0,running:false,
   down:0,downAge:0,flight:null,stun:0,shock:0,heldBy:null,hold:null,pairVisual:null,inv:Math.max(p.inv||0,.45)});
  Object.assign(g,{zone:d.zone,sceneSelection:d.id,camera:0,enemies:[],
   pending:s.cleared[key]?[]:d.enemies.map((type,i)=>({type,y:461+i*31})),
   nextSpawn:g.time+.25,zoneClear:!!s.cleared[key]||!d.enemies.length,awaiting:false,
   props:[],items:[],effects:[],projectiles:[],grenades102:[],forestBolts125:[],thrownWeapons248:[],nightshadeBullets255:[],
   ordnance204:null,weaponDrops248:[],targetEnemy:null,targetDefeatedAt:null,director148:null,encounter222:null,lockedBattle:null,
   encounterConfigCache222:null,civilians:[],patrons:[],bossStage:3});
  g.contacts.clear();
  g.enterEnvironmentLevel162(g.zoneDefinition);
  g.event('zone',{name:g.zoneDefinition.name});
  if(g.gunner125)Object.assign(g.gunner125,{x:x-43,y:486,z:0,walk:0,state:'follow'});
  return true;
 }
 function start(g,key='lobby',{preserve=false,from='summit'}={}){
  if(!own(rooms,key))return false;
  if(!preserve)g.reset(0);
  const exterior=g.valorFacility?.exterior??(g.mtValor?{mtValor:g.mtValor,zone:g.zone}:null);
  moveFlags(g);g.mtValor=null;
  g.valorFacility={room:key,exterior,menu:null,heldInput:{}};
  return arrive(g,key,from);
 }
 function begin(g,movement){
  if(!active(g)||!free(g)||!noCombat(g))return false;
  g.valorFacility.menu=null;
  g.transition={valorFacility:true,movement,phase:'out',t:0};
  g.player.walk=0;g.player.running=false;
  return true;
 }
 function allows(g,to){
  return !access[to]||campaignState(g).airlock;
 }
 function travel(g,to){
  if(!active(g)||!current(g).doors.some(q=>q.to===to&&nearby(g.player,q))||!allows(g,to))return false;
  return begin(g,{to,from:g.valorFacility.room});
 }
 function liftTo(g,index){
  if(!active(g)||!nav(g)||!Number.isInteger(index)||!floors[index])return false;
  if(index===current(g).floor){g.valorFacility.menu=null;return true;}
  return begin(g,{to:floors[index].hub,from:'elevator',elevator:true});
 }
 function interact(g){
  if(!active(g)||!free(g)||!noCombat(g))return false;
  const p=g.player,d=current(g),s=campaignState(g);
  if(d.control&&nearby(p,{...d.control,y:452})){
   const action=d.control.action;
   let msg;
   if(action==='alarm'){
    s.alarm=!s.alarm;
    if(s.alarm)s.airlock=false;
    msg=s.alarm?'Security alert activated. Clinical doors require a fresh sterilization cycle.':'Security alert cleared.';
   }else if(action==='cycle'){
    s.airlock=true;msg='Sterilization complete. Quarantine and procedure access released.';
   }else if(action==='power'){
    s.power=s.power==='main'?'auxiliary':'main';
    msg=s.power==='main'?'Main power restored.':'Facility switched to auxiliary power. Elevator remains operational.';
   }else if(action==='cafeteria'){
    if(!s.supplies.cafeteria&&p.hp<p.maxHp){s.supplies.cafeteria=true;p.hp=Math.min(p.maxHp,p.hp+25);msg='Emergency food supply used. Restored up to 25 HP.';}
    else msg=s.supplies.cafeteria?'The emergency supply cabinet is empty.':'Emergency food supply available when injured.';
   }else{ s.records[action]=true;msg=states[action]; }
   g.valorFacility.notice={text:msg,until:g.time+6};g.event('valorFacilityState',{action});
   return true;
  }
  if(d.lift&&nearby(p,d.lift)){
   g.valorFacility.menu={selected:d.floor,neutral:false};p.walk=0;return true;
  }
  const q=d.doors.find(door=>nearby(p,door));
  if(!q)return false;
  if(!allows(g,q.to)){
   g.valorFacility.notice={text:'Door sealed. Run the sterilization cycle at the airlock console.',until:g.time+4};
   return true;
  }
  return travel(g,q.to);
 }
 function status(g){
  if(!active(g))return '';
  const s=campaignState(g),d=current(g),n=g.valorFacility.notice;
  if(n?.until>g.time)return n.text;
  return (d.floor?'B'+d.floor:'Lobby')+' · '+d.title+(s.power==='auxiliary'?' · AUXILIARY POWER':'')+(s.alarm?' · ALERT':'');
 }
 const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');
 Object.defineProperty(P,'groundBounds',{configurable:true,get(){return active(this)?{min:440,max:520}:ground.get.call(this);}});
 const combat=Object.getOwnPropertyDescriptor(P,'combatBounds');
 Object.defineProperty(P,'combatBounds',{configurable:true,get(){return active(this)?this.bounds:combat.get.call(this);}});
 const reset=P.reset;
 P.reset=function(...args){this.valorFacility=null;this.valorFacilityWorld=null;return reset.apply(this,args);};
 function createGuard(g,x,y){
  const e=g.spawnFinancialEnemy('thug',y,x);
  return Object.assign(e,{name:'Facility Guard',weapon:null,knifeRollDone:true,disarmed:true});
 }
 const reinforce=P.reinforce;
 P.reinforce=function(...args){
  if(!active(this))return reinforce.apply(this,args);
  if(this.transition||this.time<this.nextSpawn||!this.pending.length)return;
  const q=this.pending.shift(),p=this.player,d=current(this);
  const dir=p.x<480?1:-1,x=dir>0?790:170;
  const e=q.type==='guard'?createGuard(this,x,q.y):this.spawnFinancialEnemy(q.type,q.y,x);
  const from=dir>0?983:-23;
  Object.assign(e,{x:from,prevX:from,y:q.y,prevY:q.y,dir:-dir,
   entry:{fromX:from,fromY:q.y,toX:x,toY:q.y,t:0},cd:.55,inv:.8,activeAt:this.time+.35,facilityRoom:d.id});
  this.nextSpawn=this.time+1.25;
 };
 const finish=P.finishFinancialTick;
 P.finishFinancialTick=function(dt){
  if(!active(this))return finish.call(this,dt);
  if(this.transition)return;
  if(noCombat(this)&&!this.zoneClear){
   this.zoneClear=true;campaignState(this).cleared[this.valorFacility.room]=true;this.event('clear');
  }
  const h=this.valorFacility.heldInput,i=this.input??{};
  if(!i.up)h.up=false;
  else if(!h.up&&!nav(this))h.up=interact(this);
 };
 const advance=P.advanceTransition;
 P.advanceTransition=function(dt){
  const tr=this.transition;
  if(!tr?.valorFacility)return advance.call(this,dt);
  tr.t+=dt;
  const wait=tr.movement.elevator ? .78 : .28;
  this.transitionAlpha=tr.phase==='out'?C(tr.t/wait,0,1):1-C(tr.t/.34,0,1);
  if(tr.phase==='out'&&tr.t>=wait){
   if(tr.movement.to==='summit'){
    const exterior=this.valorFacility.exterior;
    if(!exterior)this.mtValor=null;
    root.MtValor.returnFromFacility(this,exterior);
   }else{
    arrive(this,tr.movement.to,tr.movement.from);
   }
   this.transition=tr;tr.phase='in';tr.t=0;this.transitionAlpha=1;
  }else if(tr.phase==='in'&&tr.t>=.34){this.transition=null;this.transitionAlpha=0;}
 };
 const tick=P.tick;
 P.tick=function(dt,input={}){
  if(active(this)&&nav(this)){
   const m=nav(this),dir=Number(!!input.down)-Number(!!input.up);
   if(!dir)m.neutral=true;
   else if(m.neutral){m.selected=C(m.selected+dir,0,floors.length-1);m.neutral=false;}
   return;
  }
  return tick.call(this,dt,input);
 };
 const attack=P.attackInput;
 P.attackInput=function(pressed,...args){
  if(pressed&&active(this)&&nav(this))return liftTo(this,nav(this).selected);
  return attack.call(this,pressed,...args);
 };
 const command=P.command;
 P.command=function(key,input={}){
  if(active(this)&&nav(this)){
   if(['jump','attack','pickup'].includes(key))return liftTo(this,nav(this).selected);
   if(['dodge','counter','block'].includes(key)){this.valorFacility.menu=null;this.valorFacility.heldInput.up=true;}
   return false;
  }
  return command.call(this,key,input);
 };
 const save=P.saveEnvironment156,load=P.loadEnvironment156;
 P.saveEnvironment156=function(...args){
  return {...save.apply(this,args),valorFacilityWorld:JSON.parse(JSON.stringify(campaignState(this)))};
 };
 P.loadEnvironment156=function(data,...args){
  const result=load.call(this,data,...args),s=data?.valorFacilityWorld;
  if(s?.version===1&&['main','auxiliary'].includes(s.power)){
   this.valorFacilityWorld={version:1,power:s.power,alarm:!!s.alarm,airlock:!!s.airlock,
    records:{...s.records},cleared:{...s.cleared},supplies:{...s.supplies},visits:{...s.visits},
    lastRoom:own(rooms,s.lastRoom)?s.lastRoom:'lobby'};
  }
  return result;
 };
 const scene=root.NeonScenes71,prevStart=scene.start;
 scene.scenes.push({id:rooms.lobby.id,name:'Mt. Valor · Syndicate Research Facility',zone:zoneBase});
 scene.start=function(g,id,...args){
  const match=Object.entries(rooms).find(([,room])=>room.id===id);
  return match?start(g,match[0],{preserve:active(g),from:'summit'}):prevStart.call(this,g,id,...args);
 };
 root.ValorFacility=N.ValorFacility={createGuard,active,current,start,travel,liftTo,interact,allows,status,world:campaignState,
  rooms,floors,controlLabels,sceneEntry:id=>id===rooms.lobby.id,sceneId:g=>active(g)?current(g).id:null};
})(globalThis);
