/* Obsidian Ridge airstrip, reached on foot after the forced landing. */
(function(root){
 'use strict';
 const N=root.NeonCombat,P=N.Brawler.prototype,J=N.Airport309,clamp=N.clamp;
 const base=N.ZONES.length;
 const region=Object.freeze({
  name:'Obsidian Ridge',hub:'Prime City',airport:'Prime City International Airport',flight:'Private jet',
  airstrip:'Private airstrip',compound:'Syndicate Base'
 });
 const route={
  runway:{title:'Runway & Tie-downs',width:1590,outdoor:true,enemies:['thug','knifeThug']},
  apron:{title:'Taxiway & Hangars',width:1700,outdoor:true,enemies:['biker','enforcer']},
  hangar:{title:'Maintenance Hangar',width:1320,outdoor:false,enemies:['flintUnarmed']},
  gate:{title:'Perimeter Exit Checkpoint',width:1520,outdoor:true,enemies:['guard','cop']}
 };
 const landingTime=3.1;
 const exits={
  runway:[{to:'apron',x:1440,direction:'right',label:'Taxiway & hangars'}],
  apron:[{to:'runway',x:146,direction:'left',label:'Runway'},{to:'hangar',x:833,direction:'up',label:'Maintenance hangar · optional'},
   {to:'gate',x:1550,direction:'right',label:'Perimeter gate'}],
  hangar:[{to:'apron',x:136,direction:'left',label:'Back to taxiway'}],
  gate:[{to:'apron',x:138,direction:'left',label:'Taxiway'},{to:'exit',x:1375,direction:'right',label:'Exit checkpoint'}]
 };
 const keys=Object.keys(route);
 const levels=Object.fromEntries(Object.entries(route).map(([key,q],i)=>{
  const id='obsidian-airstrip-'+key,environment={
   template:true,windExposure:q.outdoor?.9:0,drawScenery:(ctx,g)=>root.PrivateAirstripView?.scene(ctx,g)
  };
  const d={key,id,name:region.name+' / '+q.title,title:q.title,zone:base+i,outdoor:q.outdoor,
   interior:!q.outdoor,surface:q.outdoor?'asphalt':'concrete',start:0,end:q.width,geometry:{start:0,floor:429},environment};
  return [key,q.outdoor?root.EnvironmentController162.defineOutdoor({...d,...environment,assets:[],skyHeight:190}):d];
 }));
 for(const d of Object.values(levels)){
  N.ZONES.push(d);
  if(d.interior)root.EnvironmentController162.registerIndoor(d.id,{floor:429,environment:d.environment});
  N.Adaptive222.register(d.id,{matches:g=>active(g)&&g.zone===d.zone,eligibleEnemies:route[d.key].enemies,
   mode:'endpoint',maxLocks:0});
 }
 const own=id=>keys.find(k=>levels[k].id===id);
 const active=g=>!!g.privateAirstrip&&keys[g.zone-base]===g.privateAirstrip.key;
 const level=g=>levels[g.privateAirstrip.key];

 function resourceProps(key){
  const records={
   runway:[[900,456,'crate']],
   apron:[[585,506,'barrel'],[1150,455,'crate']],
   hangar:[[750,498,'crate'],[1050,455,'barrel']],
   gate:[[1000,503,'crate']]
  };
  return records[key].map(([x,y,kind],i)=>({
   id:levels[key].id+'-prop-'+i,x,y,kind,hp:15,solid:true,width205:34,height205:31
  }));
 }
 function clearActors(g){
  g.unlink(g.player);
  for(const e of g.enemies)g.unlink(e);
  N.Companion126?.cancel(g);
  g.cancelCharge();
 }
 function enter(g,key,from){
  const s=g.privateAirstrip,d=levels[key],p=g.player;
  clearActors(g);
  s.key=key;
  const room=s.rooms[key]??={
   enemies:[],pending:route[key].enemies.map(type=>({type})),props:resourceProps(key),drops:[],items:key==='hangar'?
    [{id:'airstrip-hangar-health',kind:'pizza',value:25,x:990,y:479}]:[],clear:false
  };
  const door=exits[key].find(q=>q.to===from);
  const x=door?clamp(door.x+(door.direction==='right'?-95:95),115,d.end-85):
   key==='runway'?365:150;
  Object.assign(p,{x,prevX:x,y:479,prevY:479,dir:door?.direction==='right'?-1:1,act:null,walk:0,
   running:false,down:0,downAge:0,flight:null,jump:0,stun:0,shock:0,blocking:false,grappleZ:0,
   grappleAngle:0,pairVisual:null,inv:Math.max(p.inv,.7)});
  Object.assign(g,{zone:d.zone,camera:clamp(x-400,0,d.end-960),enemies:room.enemies,pending:room.pending,
   nextSpawn:g.time+.55,props:room.props,items:room.items,weaponDrops248:room.drops,targetEnemy:null,
   targetDefeatedAt:null,zoneClear:room.clear,awaiting:false,bossStage:3,lockedBattle:null,
   encounter222:null,encounterConfigCache222:null,director148:null,effects:[],projectiles:[],
   nightshadeBullets255:[],forestBolts125:[],grenades102:[],thrownWeapons248:[],civilians:[],patrons:[],
   gunCoordinator213:null,ordnance204:null,buffer:null,sceneSelection:d.id,finScene:null});
  g.contacts.clear();
  if(!s.visited.includes(key))s.visited.push(key);
  s.armed=false;
  s.arrivalX=x;
  if(g.gunner125)Object.assign(g.gunner125,{x:x-60,y:484,z:0,walk:0,state:'follow',pcbiAboard316:false});
  g.enterEnvironmentLevel162(d);
  g.event('zone',{name:d.name});
 }
 function start(g,key='runway',preserve=false){
  if(!levels[key])return false;
  if(!preserve)g.reset(0);
  for(const flag of ['airport309','syndicateBase','downtown345','hotelRoute','hotelKitchen','uptown','rooftop201',
   'destination183','levelClear','bossEnding','alleyIntro','practice278','homeOffer327','homeVisit327'])g[flag]=null;
  Object.assign(g,{privateAirstrip:{rooms:Object.create(null),key,visited:[],fromJet:preserve,completed:false},
   playing:true,won:false,transition:null,transitionAlpha:0});
  enter(g,key);
  return true;
 }
 function cockpitReady(g){
  return !g.practice278&&J.active(g)&&J.section(g)===J.jet&&J.ready(g)&&
   g.airport309.phase==='cockpit-pending'&&g.player.x>=J.cockpitX-25;
 }
 function beginLanding(g){
  if(!cockpitReady(g))return false;
  clearActors(g);
  g.airport309.bossPending=false;
  g.airport309.phase='landing';
  g.buffer=null;
  g.transition={obsidianLanding:true,t:0,phase:'landing'};
  g.event('privateJetLanding',{destination:region.name});
  return true;
 }
 function safe(g){
  return active(g)&&g.playing&&!g.practice278&&!g.transition&&J.actionable(g)&&!g.privateAirstrip.completed;
 }
 function available(g,q){
  // The maintenance hangar is optional. Its loot and fight cannot block the main route.
  return g.zoneClear||q.to==='hangar'||q.to==='runway'||q.to==='apron'&&g.privateAirstrip.key!=='runway';
 }
 function atExit(g,q){
  if(q.direction==='up')return Math.abs(g.player.x-q.x)<64&&g.player.y<=475;
  return q.direction==='right'?g.player.x>=q.x-66:g.player.x<=q.x+66;
 }
 function portals(g){
  return active(g)?exits[g.privateAirstrip.key].map(q=>({...q,open:available(g,q)})):[];
 }
 function walkThrough(g,to){
  if(!safe(g))return false;
  const q=portals(g).find(q=>q.to===to&&q.open&&atExit(g,q));
  if(!q)return false;
  const s=g.privateAirstrip;
  if(to==='exit'){
   if(s.key!=='gate')return false;
   s.completed=true;
   g.event('privateAirstripComplete',{region:region.name,gate:'perimeter'});
   N.City334?.boundary(g,'mission-complete','private-airstrip-exit');
   N.ForestRoad?.beginFromAirstrip(g);
   return true;
  }
  const memory=s.rooms[s.key];
  clearActors(g);
  Object.assign(memory,{enemies:g.enemies,pending:g.pending,items:g.items,props:g.props,drops:g.weaponDrops248,clear:g.zoneClear});
  g.transition={privateAirstrip:true,from:s.key,to,phase:'out',t:0};
  g.buffer=null;
  return true;
 }
 const reset=P.reset;
 P.reset=function(...args){this.privateAirstrip=null;return reset.apply(this,args);};
 const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');
 Object.defineProperty(P,'groundBounds',{configurable:true,get(){return active(this)?{min:446,max:514}:ground.get.call(this);}});
 const combat=Object.getOwnPropertyDescriptor(P,'combatBounds');
 Object.defineProperty(P,'combatBounds',{configurable:true,get(){return active(this)?this.bounds:combat.get.call(this);}});
 const advance=P.advanceTransition;
 P.advanceTransition=function(dt){
  const tr=this.transition;
  if(!tr?.obsidianLanding&&!tr?.privateAirstrip)return advance.call(this,dt);
  tr.t+=dt;
  this.player.walk=0;
  this.player.running=false;
  if(tr.obsidianLanding){
   this.shake=tr.t<2.5?3*Math.sin(Math.PI*clamp(tr.t/2.5,0,1)):0;
   this.transitionAlpha=clamp((tr.t-2.35)/(landingTime-2.35),0,1);
   if(tr.t>=landingTime){
    start(this,'runway',true);
    this.transition={privateAirstrip:true,phase:'in',t:0};
    this.transitionAlpha=1;
   }
  }else if(tr.phase==='out'){
   this.transitionAlpha=clamp(tr.t/.30,0,1);
   if(tr.t>=.30){
    enter(this,tr.to,tr.from);
    tr.phase='in';tr.t=0;
   }
  }else{
   this.transitionAlpha=1-clamp(tr.t/.42,0,1);
   if(tr.t>=.42){this.transition=null;this.transitionAlpha=0;}
  }
 };
 const reinforce=P.reinforce;
 P.reinforce=function(...args){
  if(!active(this))return reinforce.apply(this,args);
  if(this.transition||!this.pending.length||this.time<this.nextSpawn)return;
  if(this.enemies.filter(e=>e.hp>0).length>=2)return;
  const p=this.player,d=level(this),type=this.pending.shift().type,direction=p.x<d.end*.5?1:-1;
  const x=clamp(p.x+direction*370,85,d.end-85),y=this.enemies.length%2?496:467;
  const fromX=this.camera+(direction>0?1000:-40);
  const e=N.Prison224.spawnEnemy(this,type,y,x);
  Object.assign(e,{x:fromX,prevX:fromX,dir:-direction,activeAt:this.time+.6,entry:{fromX,fromY:y,toX:x,toY:y,t:0}});
  this.nextSpawn=this.time+1;
 };
 const grab=P.tryGrab;
 P.tryGrab=function(automatic,...args){
  if(automatic&&active(this)&&portals(this).some(q=>q.open&&this.input[q.direction]&&atExit(this,q)))return false;
  return grab.call(this,automatic,...args);
 };
 const finish=P.finishFinancialTick;
 P.finishFinancialTick=function(dt){
  if(!active(this))return finish.call(this,dt);
  if(this.practice278||this.transition)return;
  const d=level(this),s=this.privateAirstrip,p=this.player;
  this.camera+=(clamp(p.x-395,0,d.end-960)-this.camera)*Math.min(1,6*dt);
  if(!this.zoneClear&&!this.enemiesRemaining&&this.settledDefeats()){
   this.zoneClear=true;
   this.event('clear');
  }
  if((!this.input.up&&!this.input.left&&!this.input.right)||Math.abs(p.x-s.arrivalX)>140)s.armed=true;
  if(!s.armed||!safe(this))return;
  const q=portals(this).find(q=>q.open&&this.input[q.direction]&&atExit(this,q));
  if(q)walkThrough(this,q.to);
 };
 function status(g){
  const s=g.privateAirstrip;
  if(s.completed)return 'AIRSTRIP COMPLETE · EXIT CHECKPOINT REACHED';
  if(s.key==='hangar')return 'Maintenance Hangar · Return to the taxiway ←';
  if(s.key==='gate')return g.zoneClear?'Exit checkpoint open · Walk through →':'Clear the exit checkpoint';
  if(s.key==='apron')return g.zoneClear?'Exit checkpoint → · Optional hangar ↑':'Clear the apron · Optional hangar ↑';
  return 'Exit checkpoint → · Cross the runway on foot';
 }
 const S=root.NeonScenes71,previous=S.start;
 for(const d of Object.values(levels))S.scenes.push({id:d.id,zone:d.zone,name:d.name});
 S.start=function(g,id,...args){
  const key=own(id);
  return key?start(g,key):previous.call(this,g,id,...args);
 };
 const report=N.Audit135.report;
 N.Audit135.report=function(g){
  const prev=report(g);
  return active(g)?{...prev,privateAirstrip:{key:g.privateAirstrip.key,region:region.name,
   fromJet:g.privateAirstrip.fromJet,completed:g.privateAirstrip.completed,visited:[...g.privateAirstrip.visited],
   portals:portals(g),remaining:g.enemiesRemaining}}:prev;
 };
 root.PrivateAirstrip=N.PrivateAirstrip={base,region,levels,active,start,beginLanding,cockpitReady,level,portals,
  walkThrough,status,sceneEntry:id=>!!own(id),sceneId:g=>level(g).id,landingTime};
})(globalThis);
