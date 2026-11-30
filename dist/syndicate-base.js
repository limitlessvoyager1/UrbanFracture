/* Open-roam Syndicate Base. Room assignments and access policy are data, independent of story. */
(function(root){
 'use strict';
 const N=root.NeonCombat,P=N.Brawler.prototype,A=N.Adaptive222,clamp=N.clamp;
 const base=N.ZONES.length;
 const rooms={
  checkpoint:['Security Checkpoint & Guardhouse',1920,true,'checkpoint',['guard','thug','cop','biker']],
  yard:['Central Motor Court',2400,true,'yard',['knifeThug','enforcer','sato']],
  motor:['Motor Pool & Maintenance Bay',1920,false,'motor',['flint','heavyDockWorker','gus']],
  helipad:['Helipad & Airstrip',2160,true,'helipad',['robber','jaguar','nora']],
  warehouse:['Supply Docks & Warehouse',1920,false,'warehouse',['dockWorker','heavyDockWorker','guard']],
  mezzanine:['Warehouse Catwalk',1320,false,'warehouse',['knifeThug','ethan']],
  barracks:['Barracks & Locker Rooms',1680,false,'barracks',['thug','knifeThug','robber']],
  mess:['Mess Hall & Kitchen',1920,false,'mess',['gus','biker','dockWorker']],
  infirmary:['Infirmary & Quarantine',1560,false,'infirmary',['nora','ethan']],
  gym:['Rec Room & Gym',1680,false,'gym',['akari','dorian']],
  armory:['Armory & Firing Range',1920,false,'armory',['casinoSecurity','security']],
  comms:['Communications & Radar Center',1680,false,'comms',['jaguar','cop']],
  bunker:['Command Bunker & War Room',1920,false,'bunker',['sato','akari']],
  brig:['Brig & Detention Block',1680,false,'brig',['guard','bouncer']],
  power:['Power Plant & Generator Room',1920,false,'power',['flintUnarmed','enforcer']],
  depot:['Ammunition & Fuel Depot',1920,false,'depot',['heavyDockWorker','flint']],
  lab:['R&D Lab & Black Site',1920,false,'lab',['dirk','jaguar']],
  tunnels:['Underground Tunnels & Sewer Access',2160,false,'tunnels',['aidan','knifeThug','dockWorker']]
 };
 const fieldRooms=Object.freeze({
  civicRetail:{scene:'uptown',title:'Uptown · Sunny Promenade',art:'uptown-promenade113.webp',outdoor:true,tags:['street','retail','fitness']},
  civicKitchen:{scene:'hotel-kitchen',title:'Grand Hotel · Kitchen',art:'hotel-kitchen72.webp',outdoor:false,tags:['service','street']},
  civicOffice:{scene:'hotel-financial',title:'Financial District · Hotel Route',art:'financial-alt76.webp',outdoor:true,tags:['office','street']},
  civicPark:{scene:'uptown-park',title:'Uptown · Lakeside Park',art:'uptown-park-a172.webp',outdoor:true,tags:['fitness','street']},
  civicWork:{scene:'uptown-mall',title:'Uptown · Outdoor Strip Mall',art:'uptown-mall129.webp',outdoor:true,tags:['work','street']}
 });
 for(const [key,d] of Object.entries(fieldRooms))rooms[key]=[d.title,1420,d.outdoor,d.art,[]];
 const groups=[
  ['checkpoint','yard','motor','helipad','warehouse','checkpoint'],
  ['yard','barracks','mess','infirmary','gym','yard'],
  ['yard','comms','bunker','brig','barracks'],
  ['warehouse','mezzanine','armory','comms'],
  ['motor','depot','power','lab','bunker'],
  ['checkpoint','tunnels','warehouse'],
  ['brig','tunnels','power'],
  ['lab','tunnels','helipad'],
  ['depot','armory']
 ];
 const headquarters=Object.freeze({
  bunker:{id:'command_center',name:'Command Center',purpose:'Mission selection and city control'},
  comms:{id:'intelligence_center',name:'Intelligence Center',purpose:'Hero profiles and opposition intelligence'},
  gym:{id:'training_facility',name:'Training Facility',purpose:'Practice moves, combos, counters, and grabs'},
  armory:{id:'armory',name:'Armory',purpose:'Equipment and weapon management'},
  infirmary:{id:'medical_facility',name:'Medical Facility',purpose:'Recovery and character status'},
  mess:{id:'lounge',name:'Lounge',purpose:'Interact with Syndicate members'},
  brig:{id:'leadership_office',name:'Leadership Office',purpose:'Story decisions and assignments',previewArt:'bunker'},
  motor:{id:'garage',name:'Garage',purpose:'Deployment to city districts'},
  lab:{id:'operations_room',name:'Operations Room',purpose:'Crew management and territory operations',previewArt:'comms'},
  barracks:{id:'personal_quarters',name:'Personal Quarters',purpose:'Costumes and character customization'},
  yard:{id:'motor_court',name:'Central Motor Court',purpose:'Building entrances and base directory'}
 });
 const reviews={
  'syndicate-base-rematch-jackal':{room:'helipad',enemy:'boss',title:'Jackal'},
  'syndicate-base-rematch-talon':{room:'comms',enemy:'talon',title:'Talon'}
 };
 const interactions={
  checkpoint:{kind:'alarm',x:1040,label:'Disable perimeter alarm'},
  warehouse:{kind:'loot',x:1540,label:'Open cargo crate',loot:'money',value:450},
  barracks:{kind:'loot',x:1080,label:'Search footlocker',loot:'pizza',value:25},
  infirmary:{kind:'loot',x:1040,label:'Open medicine cabinet',loot:'fullHeal'},
  armory:{kind:'loot',x:1230,label:'Open equipment locker',loot:'battery'},
  comms:{kind:'intel',x:1050,label:'Read operations log'},
  bunker:{kind:'intel',x:1260,label:'Inspect tactical map'},
  brig:{kind:'intel',x:1120,label:'Read detention register'},
  lab:{kind:'intel',x:1110,label:'Inspect prototype terminal'}
 };
 const hazards={
  motor:[{x:960,y:497,w:120,h:19,period:4.8,warning:.9,active:.45,kind:'lift',damage:16}],
  power:[{x:830,y:501,w:110,h:20,period:3.9,warning:.75,active:.6,kind:'voltage',damage:9},{x:1520,y:457,w:114,h:15,period:4.7,warning:1,active:.7,kind:'steam',damage:7}],
  depot:[{x:870,y:497,w:132,h:18,period:5.2,warning:1.05,active:.6,kind:'steam',damage:8}],
  lab:[{x:1510,y:500,w:118,h:19,period:4.3,warning:1,active:.49,kind:'voltage',damage:8}]
 };
 const keys=Object.keys(rooms),levels=Object.fromEntries(keys.map((key,i)=>{
  const [title,end,outdoor,art,enemies]=rooms[key],id='syndicate-base-'+key;
  const environment={template:true,drawScenery:(ctx,g)=>root.SyndicateBaseView?.scene(ctx,g),windExposure:outdoor?.8:0};
  const level={key,id,title,name:'SYNDICATE BASE / '+title,zone:base+i,start:0,end,outdoor,interior:!outdoor,
   geometry:{start:0,floor:430},environment,art,enemies};
  return [key,outdoor?root.EnvironmentController162.defineOutdoor({...level,...environment,assets:[],skyHeight:170}):level];
 }));
 for(const d of Object.values(levels)){
  N.ZONES.push(d);
  if(d.interior)root.EnvironmentController162.registerIndoor(d.id,{floor:430,environment:d.environment});
 }
 const links=Object.fromEntries(keys.map(k=>[k,[]]));
 for(const route of groups)for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i];
  if(!links[a].includes(b)){links[a].push(b);links[b].push(a);}
 }
 const doors=Object.fromEntries(keys.map(key=>[key,links[key].map((to,i)=>{
  const d=levels[key];
  const x=Math.round(180+i*(d.end-360)/Math.max(1,links[key].length-1));
  return {to,x,y:457,label:levels[to].title,
   mode:key==='tunnels'||to==='tunnels'?'hatch':key==='mezzanine'||to==='mezzanine'?'stairs':'door'};
 })]));
 const active=g=>g.syndicateBase&&keys[g.zone-base]===g.syndicateBase.key;
 const level=g=>levels[g.syndicateBase.key];
 const current=g=>g.syndicateBase.rooms[g.syndicateBase.key];
 const busy=g=>{
  const p=g.player;
  return !g.playing||g.transition||g.practice278||p.hp<=0||p.act||p.down||p.flight||p.jump||p.hold||p.heldBy||p.shock||p.stun||p.sticky166||p.grappleSession119?.active;
 };
 const needsSpace=g=>active(g)&&!busy(g);
 const sentries=['guard','biker'];
 const elite=new Set(['bouncer','security','dorian','dirk','boss','talon']);
 const ringTime=.8;

 function access(g,to){
  return g.syndicateBase.access[to]??{open:true};
 }
 function setAccess(g,to,rule){
  if(!active(g)||!levels[to]||typeof rule?.open!=='boolean')return false;
  g.syndicateBase.access[to]={open:rule.open,message:String(rule.message??'Access restricted')};
  return true;
 }
 function portalList(g){
  if(!active(g)||g.syndicateBase.review)return [];
  const paths=doors[g.syndicateBase.key];
  if(!g.syndicateBase.safeCity)return paths.map(d=>({...d,...access(g,d.to)}));
  return paths.filter(d=>Object.hasOwn(headquarters,d.to)).map(d=>({
   ...d,...access(g,d.to),label:headquarters[d.to].name,building:level(g).outdoor&&!levels[d.to].outdoor
  }));
 }
 function sceneEntry(id){
  return Object.hasOwn(reviews,id)||keys.some(k=>!fieldRooms[k]&&levels[k].id===id);
 }
 function atControl(g,q,radius=73){
  return Math.abs(g.player.x-q.x)<radius&&g.player.y<475;
 }
 function note(g,message){
  g.syndicateBase.notice={message,until:g.time+3};
 }
 function remember(g){
  const q=current(g);
  Object.assign(q,{enemies:g.enemies,items:g.items,props:g.props,drops:g.weaponDrops248,
   pending:g.pending,remaining:Math.max(0,g.nextSpawn-g.time),director:g.director148,clear:g.zoneClear});
 }
 function detach(g){
  g.unlink(g.player);
  for(const e of g.enemies)g.unlink(e);
  for(const e of g.enemies)if(e.act?.aidan221)N.Aidan221.releaseSlot(g,e.act);
  g.cancelCharge();
  N.Companion126?.cancel(g);
 }
 function propsFor(d){
  if(!['motor','warehouse','mess','gym','depot','helipad'].includes(d.key))return [];
  return [[.27,508],[.73,452]].map(([fraction,y],i)=>({
   id:d.id+'-furniture-'+i,x:Math.round(d.end*fraction),y,hp:15,kind:d.key==='mess'?'table':i?'barrel':'crate',
   width205:34,height205:31,solid:true
  }));
 }
 function enter(g,key,arrival){
  const s=g.syndicateBase,d=levels[key],p=g.player;
  detach(g);
  N.Hitch?.clear(g);
  s.key=key;
  if(s.safeCity&&g.campaignCity)g.campaignCity.location.room=headquarters[key].id;
  const pending=fieldRooms[key]?N.Wanderers?.waves(key,N.SyndicateCivilians538.waves(g,key))??N.SyndicateCivilians538.waves(g,key)
   :(s.safeCity?[]:s.review?(s.review.enemies??[s.review.enemy]):d.enemies).map(type=>({type}));
  const q=s.rooms[key]??={enemies:[],pending,
   props:s.safeCity?[]:propsFor(d),items:[],drops:[],remaining:.40,director:null,clear:!!s.safeCity,used:false};
  const back=doors[key].find(p=>p.to===arrival);
  const x=back?clamp(back.x,95,d.end-95):190;
  g.zone=d.zone;
  Object.assign(p,{x,prevX:x,y:480,prevY:480,dir:x>d.end/2?-1:1,act:null,walk:0,running:false,
   grappleZ:0,grappleAngle:0,pairVisual:null,blocking:false,inv:Math.max(p.inv,.35)});
  Object.assign(g,{sceneSelection:d.id,camera:clamp(x-430,0,d.end-960),zoneClear:q.clear,awaiting:false,
   enemies:q.enemies,pending:q.pending,nextSpawn:g.time+q.remaining,items:q.items,props:q.props,
   weaponDrops248:q.drops,projectiles:[],effects:[],thrownWeapons248:[],forestBolts125:[],
   nightshadeBullets255:[],grenades102:[],ordnance204:null,gunCoordinator213:null,lab166:null,
   encounter222:null,lockedBattle:null,encounterConfigCache222:null,encounterSection222:null,director148:q.director,
   targetEnemy:null,targetDefeatedAt:null,finScene:null,bossEnding:null,levelClear:null,bossStage:3,
   civilians:[],patrons:[],gunnerSearchLocations173:[],wetPuddle:null});
  g.contacts.clear();
  s.armed=false;
  s.notice=null;
  if(!s.visited.includes(key))s.visited.push(key);
  if(g.gunner125)Object.assign(g.gunner125,{x:x-55,y:485,z:0,walk:0,state:'follow'});
  g.enterEnvironmentLevel162(d);
  g.event('zone',{name:d.name});
 }
 function start(g,key='checkpoint',{from='scene',review=null,preserve=false,safeCity=false}={}){
  if(!levels[key]||safeCity&&!Object.hasOwn(headquarters,key))return false;
  if(fieldRooms[key]&&(!preserve||!N.ConquerCity?.active(g)||g.campaignCity.mission!==key))return false;
  // A direct playtest belongs to its own normal run, like other scene-picker entries.
  if(!preserve)g.reset(0);
  g.forestRoad=null;
  g.syndicateBase={key,rooms:Object.create(null),visited:[],from,review,access:Object.create(null),alarm:!safeCity,safeCity,
   notice:null,armed:false};
  // Downtown's review mode uses a separate spawn/wayfinding layer.
  for(const flag of ['downtown345','industrial317','feds316','hospital314','airport309','hydro243','subway238',
   'stadium237','mall236','chinatown235','highway234','docks231','prison224','slums202','route74197','estates196',
   'yacht195','casino192','government182','uptown','hotelRoute','hotelKitchen','practice278','destination183',
   'homeOffer327','homeVisit327','rooftop201','lab149','lab166','labFire139'])g[flag]=null;
  Object.assign(g,{playing:true,won:false,transition:null,transitionAlpha:0,alleyIntro:null});
  enter(g,key);
  return true;
 }
 function travel(g,to){
  if(!needsSpace(g))return false;
  const portal=portalList(g).find(p=>p.to===to);
  if(!portal||!atControl(g,portal))return false;
  g.syndicateBase.armed=false;
  if(!portal.open){note(g,portal.message);return false;}
  detach(g);
  remember(g);
  g.transition={syndicateBase:true,from:g.syndicateBase.key,to,phase:'out',t:0};
  g.buffer=null;
  return true;
 }
 function interact(g){
  if(!needsSpace(g))return false;
  const key=g.syndicateBase.key,q=interactions[key],state=current(g);
  if(!q||!atControl(g,q,50))return false;
  if(g.syndicateBase.safeCity){
   if(key!=='bunker')return false;
   g.syndicateBase.armed=false;
   note(g,'Syndicate Operations · Campaign assignments coming soon');
   return true;
  }
  if(state.used)return false;
  state.used=true;
  g.syndicateBase.armed=false;
  if(q.kind==='alarm'){
   g.syndicateBase.alarm=false;
   note(g,'Perimeter alarm disabled');
  }else if(q.kind==='intel'){
   note(g,{comms:'Operations logs recovered',bunker:'Tactical map inspected',brig:'Detention roster recovered',lab:'Prototype records recovered'}[key]);
  }else{
   const x=q.x+38,y=482;
   if(q.loot==='battery')N.Energy316.createPickup(g,'battery',x,y);
   else g.items.push({id:level(g).id+'-cache',kind:q.loot,value:q.value,x,y});
   note(g,'Supplies recovered');
  }
  g.event('syndicateBaseInteract',{key,kind:q.kind});
  return true;
 }
 function phase(g,h){
  const age=(g.time+h.x*.002)%h.period;
  return {age,warn:age<h.warning,live:age>=h.warning&&age<h.warning+h.active,cycle:Math.floor((g.time+h.x*.002)/h.period)};
 }
 function applyHazards(g){
  for(const h of hazards[g.syndicateBase.key]??[]){
   const p=phase(g,h);
   if(!p.live)continue;
   for(const f of [g.player,...g.enemies]){
    if(f.hp<=0||f.entry||f.jump||f.flight||f.heldBy||f.hold||f.down||f.dormant||f.grappleSession119?.active||
     Math.abs(f.x-h.x)>h.w/2||Math.abs(f.y-h.y)>h.h/2)continue;
    const ticks=f.syndicateHazards??=new Map();
    if(ticks.get(h)===p.cycle)continue;
    ticks.set(h,p.cycle);
    if(g.damage(f,h.damage,f.x<h.x?-1:1,h.kind==='lift',{stageHazard:true,hazard179:true,ground:true})){
     g.fx(f.x,f.y-76,h.kind==='voltage'?'LIVE CURRENT':h.kind==='lift'?'HYDRAULIC LIFT':'STEAM VENT','#ffd796');
    }
   }
  }
 }
 function spawn(g,id){
  const d=level(g),p=g.player;
  const dir=p.x<d.end*.5?1:-1,x=clamp(p.x+dir*370,100,d.end-100);
  const y=[463,479,499][g.enemies.length%3];
  let e;
  if(g.syndicateBase.review?.heroBoss)e=N.HeroBosses.spawn(g,id,x,y);
  else if(g.syndicateBase.review?.bulkheads)e=N.Bulkheads.spawn(g,id,x,y);
  else if(g.syndicateBase.review?.rival)e=N.RivalBlades.spawn(g,id,x,y);
  else if(g.syndicateBase.review?.defector)e=N.Defectors543.spawn(g,id,x,y);
  else if(id==='gus')e=N.Route74197.spawnTruck(g,id,x,y);
  else if(id==='aidan')e=N.Slums204.aidan(g,x,y,75);
  else if(id==='talon')e=N.PCBI316.spawn(g,id,y,x,{boss:true});
  else if(id==='dirk')e=root.Government182.configureDirk(g.spawnFinancialEnemy('robber',y,x));
  else if(id==='ethan'||id==='nora'){
   e=N.actor(id,x,y);
   g.enemies.push(e);
   g.event('reinforcement',{enemy:e.name});
  }
  else e=N.Prison224.spawnEnemy(g,id,y,x);
  if(!e)return null;
  if(id==='boss')e.weapon='pipe';
  const fromX=g.camera+(dir>0?1000:-40);
  Object.assign(e,{baseEncounter:id,x:fromX,prevX:fromX,dir:-dir,cd:Math.max(e.cd,.7),activeAt:g.time+.45,
   entry:{fromX,fromY:y,toX:x,toY:y,t:0}});
  if(e.bulkhead)e.entry.toX=clamp(x+([0,-45,45][g.enemies.length-1]??0)*dir,100,d.end-100);
  if(e.rivalBlade&&g.syndicateBase.review.enemies.length===2)e.entry.toX=clamp(x+(id==='harrow'?-26:44)*dir,100,d.end-100);
  if(e.defector543){e.entry.speed239=N.Defectors543.profiles[id].speed;e.entry.toX=clamp(p.x+dir*190,100,d.end-100);}
  return e;
 }
 for(const d of Object.values(levels)){
  A.register(d.id,{matches:g=>active(g)&&g.syndicateBase.key===d.key,eligibleEnemies:d.enemies.filter(id=>!elite.has(id)),
   mode:'endpoint',maxLocks:0,spawnPolicy:'native'});
 }
 const reset=P.reset;
 P.reset=function(...args){
  this.syndicateBase=null;
  return reset.apply(this,args);
 };
 const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');
 Object.defineProperty(P,'groundBounds',{configurable:true,get(){return active(this)?{min:444,max:514}:ground.get.call(this);}});
 const combat=Object.getOwnPropertyDescriptor(P,'combatBounds');
 Object.defineProperty(P,'combatBounds',{configurable:true,get(){return active(this)?this.bounds:combat.get.call(this);}});

 const squadLimit=g=>g.syndicateBase.review?.bulkheads?3:2;
 const directorReinforce=P.reinforce;
 P.reinforce=function(...args){
  if(!active(this))return directorReinforce.apply(this,args);
  if(this.transition||this.practice278||this.time<this.nextSpawn||!this.pending.length)return;
  const living=this.enemies.filter(e=>e.hp>0&&!e.fleeing);
  const next=this.pending[0];
  if(fieldRooms[this.syndicateBase.key]){
   if(!N.SyndicateCivilians538.active(this)||living.length)return;
   this.pending.shift();
   if(next.wandererWave)N.Wanderers.spawnWave(this,next.wandererWave);
   else N.SyndicateCivilians538.spawnWave(this,next);
   this.nextSpawn=this.time+1.0;
   return;
  }
  if(living.length>=squadLimit(this)||living.some(e=>elite.has(e.baseEncounter))||elite.has(next.type)&&living.length)return;
  this.pending.shift();
  const e=spawn(this,next.type);
  if(!e)throw Error('Syndicate Base enemy failed to spawn: '+next.type);
  this.nextSpawn=this.time+(this.syndicateBase.key==='checkpoint'&&!this.syndicateBase.alarm?1.2:ringTime);
 };
 const transition=P.advanceTransition;
 P.advanceTransition=function(dt){
  const tr=this.transition;
  if(!tr?.syndicateBase)return transition.call(this,dt);
  tr.t+=dt;
  if(tr.phase==='out'){
   this.transitionAlpha=Math.min(1,tr.t/.28);
   if(tr.t<.28)return;
   enter(this,tr.to,tr.from);
   tr.phase='in';
   tr.t=0;
   return;
  }
  this.transitionAlpha=Math.max(0,1-tr.t/.3);
  if(tr.t>=.3){this.transition=null;this.transitionAlpha=0;}
 };
 const tryGrab=P.tryGrab;
 P.tryGrab=function(automatic,...args){
  if(automatic&&active(this)&&this.input.up&&this.syndicateBase.armed){
   const control=interactions[this.syndicateBase.key];
   if(portalList(this).some(q=>atControl(this,q))||control&&!current(this).used&&atControl(this,control,50))return false;
  }
  return tryGrab.call(this,automatic,...args);
 };
 const finish=P.finishFinancialTick;
 P.finishFinancialTick=function(dt){
  if(!active(this))return finish.call(this,dt);
  if(this.practice278||this.transition)return;
  const s=this.syndicateBase,d=level(this),p=this.player;
  this.camera+=(clamp(p.x-430,0,d.end-960)-this.camera)*Math.min(1,dt*6);
  if(s.alarm&&d.key==='checkpoint'&&!s.review&&p.x>1100&&!s.perimeterCalled){
   s.perimeterCalled=true;
   this.pending.push(...sentries.map(type=>({type})));
   this.zoneClear=false;
  }
  if(!s.safeCity)applyHazards(this);
  this.zoneClear=!this.enemiesRemaining&&this.settledDefeats();
  if(!this.input.up){s.armed=true;return;}
  if(!s.armed||!needsSpace(this))return;
  if(!s.review?.bulkheads&&!s.review?.heroBoss&&interact(this))return;
  const q=portalList(this).filter(q=>atControl(this,q)).sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
  if(q)travel(this,q.to);
 };
 const S=root.NeonScenes71,sceneStart=S.start;
 const sceneId=g=>g.syndicateBase.review?.id??level(g).id;
 const checkpoint={id:levels.checkpoint.id,name:'Syndicate Base · Main checkpoint',zone:levels.checkpoint.zone};
 S.scenes.push(checkpoint,...['yard','helipad','bunker','lab','tunnels'].map(k=>({
  id:levels[k].id,name:'Syndicate Base · '+levels[k].title,zone:levels[k].zone
 })),...Object.entries(reviews).map(([id,r])=>({
  id,name:'Syndicate Base · '+r.title+' rematch (review)',zone:levels[r.room].zone
 })));
 S.start=function(g,id,...args){
  if(reviews[id])return start(g,reviews[id].room,{review:{...reviews[id],id}});
  const own=keys.find(k=>!fieldRooms[k]&&levels[k].id===id);
  return own?start(g,own):sceneStart.call(this,g,id,...args);
 };
 const audit=N.Audit135.report;
 N.Audit135.report=function(g){
  const out=audit(g);
  return active(g)?{...out,syndicateBase:{room:g.syndicateBase.key,visited:[...g.syndicateBase.visited],
   alarm:g.syndicateBase.alarm,portals:portalList(g),remaining:g.enemiesRemaining,review:g.syndicateBase.review?.id}}:out;
 };
 const status=g=>g.syndicateBase.review?.hitchHolding?(g.zoneClear?'PRIVATE HOLDING ROOM · CLEAR · RETURN TO HEADQUARTERS':'PRIVATE HOLDING ROOM · DEFEAT THE GUARDS OR PAY IN PAUSE'):
  g.syndicateBase.review?.heroBoss?(g.zoneClear?'HERO CHALLENGE CLEAR':'HERO CHALLENGE · '+N.HeroBosses.profiles[g.syndicateBase.review.heroBoss].name.toUpperCase()):
  g.syndicateBase.review?.bulkheads?(g.zoneClear?'BULKHEAD ENCOUNTER CLEAR':'THE BULKHEADS'):
  g.syndicateBase.review?.rival?(g.zoneClear?'RIVAL ENCOUNTER CLEAR':'RIVAL BLADE OPERATIVES'):
  g.syndicateBase.review?.defector?(g.zoneClear?'PRACTICE CLEAR · NO BOUNTY':'DEFECTOR BOSS PRACTICE · '+N.Defectors543.profiles[g.syndicateBase.review.enemy].name.toUpperCase()):g.syndicateBase.notice?.until>g.time?g.syndicateBase.notice.message:
  g.syndicateBase.safeCity?'SYNDICATE HEADQUARTERS · '+headquarters[g.syndicateBase.key].name+' · SAFE ZONE':
  fieldRooms[g.syndicateBase.key]&&g.zoneClear?level(g).title+' · Clear · Return to HQ from Pause':
  level(g).title+(g.syndicateBase.review?' · Rematch review':g.zoneClear?' · Area clear':'');
 root.SyndicateBase=N.SyndicateBase={base,fieldRooms,levels,doors,interactions,hazards,elite,reviews,headquarters,active,level,current,start,
  travel,interact,portalList,atControl,setAccess,phase,status,sceneId,sceneEntry};
})(globalThis);
