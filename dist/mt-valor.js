/* Mt. Valor's combat shelves are joined by reversible diagonal switchbacks. */
(function(root){
 'use strict';
 const N=root.NeonCombat,P=N.Brawler.prototype,clamp=N.clamp,base=N.ZONES.length;
 const trail=['foothills','overlook','upper','summit'];
 const specs={
  foothills:{title:'Foothill Trail',width:1720,direction:1,enemies:['thug','knifeThug']},
  overlook:{title:'Prime City Overlook',width:1860,direction:-1,enemies:['biker','cop'],cave:'creek-cave',caveX:290,caveSignY:259},
  upper:{title:'Upper Traverse',width:1900,direction:1,enemies:['knifeThug','enforcer'],cave:'crystal-cave',caveX:567,caveSignY:260},
  summit:{title:'Summit Laboratory Entrance',width:1640,direction:-1,enemies:['guard','jaguar']},
  'creek-cave':{title:'Creek Cache Cave',width:1200,parent:'overlook',enemies:[],cache:['healthPack','money']},
  'crystal-cave':{title:'Crystal Cache Cave',width:1200,parent:'upper',enemies:[],cache:['energyCanister','jewelry']},
  laboratory:{title:'Summit Laboratory · Vestibule',width:1200,isLab:true,enemies:[]}
 };
 const keys=Object.keys(specs);
 const levels=Object.fromEntries(Object.entries(specs).map(([key,s],i)=>{
  const id='mt-valor-'+key,outdoor=trail.includes(key);
  const environment={template:true,windExposure:outdoor?(.55+i*.14):0,
   climate:{offsetF:outdoor?-i*4:0},drawScenery:(c,g)=>root.MtValorView?.scene(c,g)};
  const d={...s,key,id,zone:base+i,name:(s.isLab?'MT. VALOR LAB / ':'MT. VALOR / ')+s.title,
   outdoor,interior:!outdoor,surface:outdoor?'soil':'concrete',start:0,end:s.width,geometry:{start:0,floor:431},environment};
  return [key,outdoor?root.EnvironmentController162.defineOutdoor({...d,...environment,assets:[],skyHeight:205}):d];
 }));
 const active=g=>!!g.mtValor&&keys[g.zone-base]===g.mtValor.key;
 const level=g=>levels[g.mtValor.key];
 const nearEnd=(d,dir)=>dir>0?d.end-123:123;
 const cacheX=705;
 let summitGuard=null;
 function configureSummitGuard(guard){
  if(guard!==null&&(!guard?.title||typeof guard.spawn!=='function'))throw Error('Mt. Valor summit guard needs a title and a spawn function');
  summitGuard=guard;
 }
 for(const d of Object.values(levels)){
  N.ZONES.push(d);
  if(!d.outdoor)root.EnvironmentController162.registerIndoor(d.id,{floor:431,environment:d.environment});
  N.Adaptive222.register(d.id,{matches:g=>active(g)&&g.zone===d.zone,eligibleEnemies:d.enemies,mode:'endpoint',maxLocks:0});
 }
 function doors(g){
  const d=level(g),i=trail.indexOf(d.key),rows=[];
  if(d.parent)return [{to:d.parent,x:130,dir:-1,label:'Return to trail',open:true}];
  if(d.isLab)return rows;
  if(i>0)rows.push({to:trail[i-1],x:nearEnd(d,-d.direction),dir:-d.direction,label:'Descend to '+levels[trail[i-1]].title,open:true,grade:-1});
  if(i<trail.length-1)rows.push({to:trail[i+1],x:nearEnd(d,d.direction),dir:d.direction,label:'Climb to '+levels[trail[i+1]].title,open:g.zoneClear,grade:1});
  if(d.cave)rows.push({to:d.cave,x:d.caveX,signY:d.caveSignY,dir:0,label:levels[d.cave].title+' · optional',open:true});
  if(d.key==='summit')rows.push({to:'laboratory',x:nearEnd(d,-1),dir:0,label:root.ValorFacility?'Syndicate Research Facility':'Secret laboratory',open:g.zoneClear});
  return rows;
 }
 function clean(g){
  g.unlink(g.player);
  for(const e of g.enemies)g.unlink(e);
  N.Companion126?.cancel(g);g.cancelCharge();g.buffer=null;
 }
 function enter(g,key,from=null){
  const s=g.mtValor,d=levels[key],p=g.player;
  clean(g);
  s.key=key;
  const room=s.rooms[key]??={pending:[...d.enemies,...(d.key==='summit'&&s.guard?[s.guard]:[])].map(type=>({type})),
   enemies:[],props:[],items:[],drops:[],searched:false,clear:!d.enemies.length};
  const arrival=doors(g).find(q=>q.to===from);
  const dir=arrival?.dir?-arrival.dir:d.direction??1;
  const x=arrival?clamp(arrival.x+dir*104,95,d.end-95):d.direction===-1?d.end-220:205;
  Object.assign(g,{zone:d.zone,sceneSelection:d.id,camera:clamp(x-470,0,d.end-960),enemies:room.enemies,
   pending:room.pending,props:room.props,items:room.items,weaponDrops248:room.drops,zoneClear:room.clear,
   nextSpawn:g.time+.65,encounter222:null,encounterConfigCache222:null,lockedBattle:null,director148:null,
   gunCoordinator213:null,finScene:null,bossEnding:null,bossStage:3,targetEnemy:null,targetDefeatedAt:null,
   projectiles:[],nightshadeBullets255:[],forestBolts125:[],grenades102:[],thrownWeapons248:[],ordnance204:null,effects:[],
   civilians:[],patrons:[],gunnerSearchLocations173:[],awaiting:false});
  Object.assign(p,{x,prevX:x,y:483,prevY:483,dir,act:null,walk:0,running:false,down:0,downAge:0,jump:0,
   flight:null,stun:0,shock:0,blocking:false,grappleZ:0,grappleAngle:0,pairVisual:null,inv:Math.max(p.inv,.65)});
  g.contacts.clear();
  if(g.gunner125)Object.assign(g.gunner125,{x:x-dir*56,y:489,z:0,walk:0,state:'follow'});
  s.arrival=x;s.armed=false;s.notice=null;
  if(!s.visited.includes(key))s.visited.push(key);
  g.enterEnvironmentLevel162(d);
  g.event('zone',{name:d.name});
 }
 function start(g,key='foothills'){
  if(!Object.hasOwn(levels,key))return false;
  g.reset(0);
  for(const flag of ['downtown345','uptown','hotelRoute','hotelKitchen','destination183','homeOffer327','homeVisit327',
   'rooftop201','practice278','bossEnding','alleyIntro','levelClear'])g[flag]=null;
  Object.assign(g,{mtValor:{key,rooms:Object.create(null),visited:[],guard:summitGuard,completed:false},
   playing:true,won:false,transition:null,transitionAlpha:0});
  enter(g,key);
  return true;
 }
 function safe(g){
  return active(g)&&g.playing&&!g.practice278&&!g.transition&&N.Airport309.actionable(g);
 }
 function near(g,q){
  const p=g.player;
  return q.dir===0?Math.abs(p.x-q.x)<=67&&p.y<=478:q.dir>0?p.x>=q.x-68:p.x<=q.x+68;
 }
 function turn(g,to){
  if(!safe(g))return false;
  const q=doors(g).find(q=>q.to===to&&q.open&&near(g,q));
  if(!q)return false;
  const s=g.mtValor,p=g.player;
  clean(g);
  Object.assign(s.rooms[s.key],{enemies:g.enemies,pending:g.pending,props:g.props,items:g.items,drops:g.weaponDrops248,clear:g.zoneClear});
  s.armed=false;
  if(to==='laboratory'){
   s.completed=true;
   N.City334?.boundary(g,'mission-complete','mt-valor-summit');
   g.event('mtValorSummitCleared');
  }
  g.transition={mtValor:true,from:s.key,...q,t:0,phase:q.grade?'approach':'out',startX:p.x,startY:p.y};
  return true;
 }
 function search(g){
  if(!safe(g))return false;
  const d=level(g),q=g.mtValor.rooms[d.key];
  if(!d.cache||q.searched||!near(g,{dir:0,x:cacheX}))return false;
  q.searched=true;
  g.mtValor.armed=false;
  g.mtValor.notice={text:'Cache opened · Pick up supplies',until:g.time+3};
  for(let i=0;i<d.cache.length;i++)N.MasterItems319.create(g,d.cache[i],cacheX+44+i*55,495,d.id+'-cache-'+i);
  g.event('mtValorCache',{cave:d.key});
  return true;
 }
 const reset=P.reset;
 P.reset=function(...args){this.mtValor=null;return reset.apply(this,args);};
 const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');
 Object.defineProperty(P,'groundBounds',{configurable:true,get(){return active(this)?{min:446,max:514}:ground.get.call(this);}});
 const combat=Object.getOwnPropertyDescriptor(P,'combatBounds');
 Object.defineProperty(P,'combatBounds',{configurable:true,get(){return active(this)?this.bounds:combat.get.call(this);}});
 const advance=P.advanceTransition;
 P.advanceTransition=function(dt){
  const tr=this.transition;
  if(!tr?.mtValor)return advance.call(this,dt);
  const p=this.player;
  tr.t+=dt;p.walk=0;p.running=false;
  p.prevX=p.x;p.prevY=p.y;
  if(tr.phase==='approach'){
   const u=clamp(tr.t/.34,0,1);
   p.dir=tr.dir;p.walk=1;p.walkPhase=(p.walkPhase+dt*1.65)%1;
   p.x=tr.startX+(tr.x-tr.startX)*u;p.y=tr.startY+(483-tr.startY)*u;
   if(u>=1){tr.phase='climb';tr.startX=p.x;tr.startY=p.y;tr.t=0;}
   return;
  }
  if(tr.phase==='climb'){
   const u=clamp(tr.t/.82,0,1);
   p.dir=-tr.dir;p.walk=1;p.walkPhase=(p.walkPhase+dt*1.72)%1;
   p.x=tr.startX-tr.dir*76*u;
   p.y=tr.startY-tr.grade*52*u;
   if(u>=1){tr.phase='out';tr.t=0;}
   return;
  }
  if(tr.phase==='out'){
   this.transitionAlpha=clamp(tr.t/.23,0,1);
   if(tr.t>=.23){
    if(tr.to==='laboratory'&&root.ValorFacility){
     root.ValorFacility.start(this,'lobby',{preserve:true,from:'summit'});
     this.transition={valorFacility:true,movement:{},phase:'in',t:0};
     return;
    }
    enter(this,tr.to,tr.from);tr.phase='in';tr.t=0;
   }
  }else{
   this.transitionAlpha=1-clamp(tr.t/.31,0,1);
   if(tr.t>=.31){this.transition=null;this.transitionAlpha=0;}
  }
 };
 const reinforce=P.reinforce;
 P.reinforce=function(...args){
  if(!active(this))return reinforce.apply(this,args);
  if(this.transition||this.practice278||!this.pending.length||this.time<this.nextSpawn)return;
  const living=this.enemies.filter(e=>e.hp>0);
  const type=this.pending[0].type,d=level(this),p=this.player;
  if(living.length>=2||typeof type!=='string'&&living.length)return;
  const dir=d.direction??1,x=clamp(p.x+dir*365,88,d.end-88),y=this.enemies.length%2?496:468;
  this.pending.shift();
  const e=typeof type==='string'?N.Prison224.spawnEnemy(this,type,y,x):type.spawn(this,x,y);
  if(!e||!this.enemies.includes(e))throw Error('Mt. Valor guard did not enter the encounter');
  const fromX=this.camera+(dir>0?1000:-42);
  Object.assign(e,{x:fromX,prevX:fromX,dir:-dir,activeAt:this.time+.68,entry:{fromX,fromY:y,toX:x,toY:y,t:0}});
  this.nextSpawn=this.time+1.12;
 };
 const grab=P.tryGrab;
 P.tryGrab=function(automatic,...args){
  if(automatic&&active(this)&&this.mtValor.armed&&doors(this).some(q=>q.open&&near(this,q)&&
   this.input[q.dir===0?'up':q.dir>0?'right':'left']))return false;
  return grab.call(this,automatic,...args);
 };
 const finish=P.finishFinancialTick;
 P.finishFinancialTick=function(dt){
  if(!active(this))return finish.call(this,dt);
  if(this.transition||this.practice278)return;
  const d=level(this),s=this.mtValor,p=this.player;
  this.camera+=(clamp(p.x-470,0,d.end-960)-this.camera)*Math.min(1,dt*6);
  if(!this.zoneClear&&!this.enemiesRemaining&&this.settledDefeats()){this.zoneClear=true;this.event('clear');}
  if((!this.input.up&&!this.input.left&&!this.input.right)||Math.abs(p.x-s.arrival)>142)s.armed=true;
  if(!safe(this)||!s.armed)return;
  if(this.input.up&&search(this))return;
  const q=doors(this).find(q=>q.open&&near(this,q)&&this.input[q.dir===0?'up':q.dir>0?'right':'left']);
  if(q)turn(this,q.to);
 };
 function returnFromFacility(g,exterior){
  const world=g.valorFacilityWorld;
  g.valorFacility=null;
  if(exterior?.mtValor){
   g.mtValor=exterior.mtValor;
   enter(g,'summit','laboratory');
  }else{
   g.mtValor={key:'summit',rooms:Object.create(null),visited:[],guard:summitGuard,completed:true};
   enter(g,'summit','laboratory');
   const room=g.mtValor.rooms.summit;
   room.pending.length=0;room.clear=true;g.zoneClear=true;
  }
  g.valorFacilityWorld=world;
  const p=g.player,x=nearEnd(levels.summit,-1)+115;
  Object.assign(p,{x,prevX:x,y:483,prevY:483,dir:1});g.camera=clamp(x-470,0,levels.summit.end-960);
  g.mtValor.arrival=x;g.mtValor.armed=false;
 }
 function status(g){
  const s=g.mtValor,d=level(g);
  if(s.notice?.until>g.time)return s.notice.text;
  if(d.isLab)return 'MT. VALOR COMPLETE · LABORATORY REACHED';
  if(d.parent)return s.rooms[d.key].searched?'Return to trail ←':'Search the cache ↑';
  if(d.key==='summit')return g.zoneClear?'Summit secured · Enter research facility ↑':
   s.guard?'Defeat '+s.guard.title:'Clear the summit patrol';
  const arrow=d.direction>0?'→':'←';
  return (g.zoneClear?'Climb the next switchback ':'Clear the trail ')+arrow+(d.cave?' · Optional cave ↑':'');
 }
 const scenes=root.NeonScenes71,prior=scenes.start;
 const sceneEntry=id=>keys.some(k=>levels[k].id===id);
 for(const d of Object.values(levels))if(!d.isLab)scenes.scenes.push({id:d.id,zone:d.zone,name:d.name});
 scenes.start=function(g,id,...args){
  const d=Object.values(levels).find(d=>d.id===id);
  return d?start(g,d.key):prior.call(this,g,id,...args);
 };
 const report=N.Audit135.report;
 N.Audit135.report=function(g){
  const rest=report(g);
  return active(g)?{...rest,mtValor:{key:g.mtValor.key,visited:[...g.mtValor.visited],completed:g.mtValor.completed,
   doors:doors(g),summitGuard:g.mtValor.guard?.title??null,remaining:g.enemiesRemaining}}:rest;
 };
 root.MtValor=N.MtValor={base,levels,trail,active,start,level,doors,turn,search,cacheX,status,configureSummitGuard,
  returnFromFacility,sceneEntry,sceneId:g=>level(g).id};
})(globalThis);
