
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,A=N.Adaptive222,L=N.LockedBattles222,{clamp}=N,BASE=N.ZONES.length;
const RUNWAY=8,LIMOUSINE=12,JET=13,BOARDING_X=3896,COCKPIT_X=2470;
const specs=[['departures','DEPARTURES CURBSIDE',3600,true],['check-in','MAIN TERMINAL / CHECK-IN',4000,false],['escalator','ESCALATOR / ROUTE CHOICE',1800,false],['bus-stand','AIRSIDE SHUTTLE STAND',2200,true],['bus','GATE TRANSFER BUS',2264,false],['connector','SATELLITE TERMINAL APPROACH',2400,true],['security','SECURITY CHECKPOINT',2800,false],['concourse','SHOPS & DEPARTURE GATES',4400,false],['runway','RUNWAY / PRIVATE AIRCRAFT',4600,true],['customs','IMMIGRATION & CUSTOMS',2800,false],['baggage','BAGGAGE CLAIM',3000,false],['arrivals','ARRIVALS & TRANSPORT',4000,true],['limousine','LIMOUSINE APPROACH',2600,true],['private-jet','PRIVATE JET / FORWARD CABIN',2780,false]];
const levels=specs.map(([key,title,end,outdoor])=>{const d={id:'airport-'+key,key,name:'AIRPORT / '+({'departures':'DEPARTURES','check-in':'CHECK-IN','escalator':'ESCALATOR','bus-stand':'SHUTTLE STAND','bus':'TRANSFER BUS','connector':'TERMINAL APPROACH','security':'SECURITY','concourse':'DEPARTURE GATES','runway':'PRIVATE AIRCRAFT','customs':'CUSTOMS','baggage':'BAGGAGE CLAIM','arrivals':'ARRIVALS','limousine':'LIMO APPROACH','private-jet':'PRIVATE JET'}[key]),start:0,end,outdoor,interior:!outdoor,surface:outdoor?'concrete':'tile',geometry:{start:0,floor:430},environment:{template:true,drawScenery:(c,g)=>(root.AirportRebuild??root.AirportView309)?.scene(c,g),windExposure:outdoor?1:0}};return outdoor?root.EnvironmentController162.defineOutdoor({...d,...d.environment,assets:[],skyHeight:175}):d;});N.ZONES.push(...levels);for(const d of levels.filter(d=>!d.outdoor))root.EnvironmentController162.registerIndoor(d.id,{outdoor:false,floor:430,environment:d.environment});
const plans=[["thug", "knifeThug", "biker", "thug", "enforcer", "knifeThug"], ["thug", "cop", "knifeThug", "biker", "thug", "enforcer"], ["knifeThug", "thug"], ["thug", "knifeThug", "enforcer", "biker"], ["thug", "knifeThug", "biker", "thug"], ["thug", "biker", "knifeThug", "enforcer"], ["cop", "thug", "knifeThug", "biker", "flintUnarmed", "thug"], ["thug", "knifeThug", "biker", "cop", "enforcer", "thug", "knifeThug", "biker"], ["thug", "biker", "knifeThug", "enforcer", "cop", "thug"], ["cop", "knifeThug", "thug", "biker", "enforcer", "thug"], ["thug", "biker", "knifeThug", "thug", "cop", "enforcer"], ["thug", "knifeThug", "biker", "enforcer", "thug", "cop"], ["thug", "knifeThug", "biker", "enforcer"],["thug", "knifeThug", "enforcer", "thug"]];
const section=g=>g.zone-BASE,active=g=>!!g.airport309&&section(g)>=0&&section(g)<levels.length;
function clearFlags(g){for(const key of['hydro243','subway238','stadium237','mall236','chinatown235','highway234','prison224','prisonStory224','docks231','slums202','route74197','estates196','yacht195','casino192','government182','uptown','hotelRoute','hotelKitchen'])g[key]=false;for(const key of['slumsStory204','slumsFinal204','fireEscape203','rooftop201','lab149','lab166','labFire139','ordnance204','sterling152','yachtFight195','poolFight193'])g[key]=null;g.labFailed149=false;}
function start(g,k=0,preserve=false){k=clamp(k,0,levels.length-1);if(!preserve)g.reset(0);clearFlags(g);g.airport309={progress:150,enteredAt:g.time,phase:'combat',route:k===JET||k>=3&&k<=RUNWAY?'airside':k>=9?'arrivals':null,visited:[],bossPending:k===LIMOUSINE||k===JET};Object.assign(g,{zone:BASE+k,playing:true,won:false,uptownEnd:null,uptownFade:null,destination183:null,levelClear:null,finScene:null,alleyIntro:null,bossEnding:null,transition:null,environmentPaused156:false});spawnSection(g);return true;}
function spawnEnemy(g,id,y,x){return N.Prison224.spawnEnemy(g,id,y,x);}
for(let k=0;k<levels.length;k++)A.register(levels[k].id,{matches:g=>active(g)&&section(g)===k,eligibleEnemies:[...new Set(plans[k])],spawnPolicy:'shared',spawn:spawnEnemy,coordinate:'distance',mode:'adaptive',maxLocks:2});
function spawnSection(g){const s=g.airport309,k=section(g),p=g.player,d=levels[k];for(const e of g.enemies||[])g.unlink(e);g.unlink(p);N.Companion126?.cancel(g);g.cancelCharge();Object.assign(p,{act:null,hold:null,heldBy:null,flight:null,stun:0,shock:0,down:0,downAge:0,jump:0,pitFall202:null,grappleZ:0,grappleAngle:0,pairVisual:null,x:150,prevX:150,y:480,prevY:480,dir:1,walk:0,inv:1,blocking:false,sticky166:null});Object.assign(g,{camera:0,enemies:[],props:[],items:[],effects:[],projectiles:[],forestBolts125:[],grenades102:[],civilians:[],patrons:[],pending:plans[k].map((type,i)=>({type,y:[456,504,480][i%3],at:i<Math.ceil(plans[k].length/2)?0:Math.round(d.end*.58)})),nextSpawn:g.time,zoneClear:false,awaiting:false,targetEnemy:null,targetDefeatedAt:null,bossStage:3,encounter222:null,lockedBattle:null,encounterConfigCache222:null});if(k===JET){g.weaponDrops248=[];g.thrownWeapons248=[];}g.contacts.clear();Object.assign(s,{progress:150,enteredAt:g.time,phase:'combat',arrivalAt:null,bossPending:k===LIMOUSINE||k===JET});s.visited.push(k);if(k!==RUNWAY&&k!==LIMOUSINE&&k!==JET)g.items.push({id:'airport309-supply-'+k,hydroReward243:true,x:d.end*.51,y:502,kind:'pizza',value:25});A.init(g,true);g.sceneSelection=d.id;g.enterEnvironmentLevel162(d);g.gunnerSearchLocations173=[{id:d.id+'-service-cache',x:650,y:485},{id:d.id+'-supply-cache',x:d.end-650,y:480}];if(g.gunner125)Object.assign(g.gunner125,{x:85,y:486,z:0,walk:0,state:'follow'});g.event('zone',{name:d.name});}
const reset=P.reset;P.reset=function(k=0,...a){const yes=k>=BASE&&k<BASE+levels.length;this.airport309=null;const r=reset.call(this,yes?0:k,...a);if(yes)start(this,k-BASE,true);return r;};const spawn=P.spawnZone;P.spawnZone=function(...a){if(active(this))return spawnSection(this);this.airport309=null;return spawn.apply(this,a);};
const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');Object.defineProperty(P,'groundBounds',{configurable:true,get(){return active(this)?{min:450,max:514}:ground.get.call(this);}});
function actionable(g){const p=g.player;return p.hp>0&&!p.act&&!p.down&&!p.flight&&!p.jump&&!p.hold&&!p.heldBy&&!p.stun&&!p.shock&&!N.GrappleRecovery119.active(p);}
function ready(g){return active(g)&&!g.transition&&!L.active(g)&&g.zoneClear&&!g.enemiesRemaining&&g.settledDefeats()&&actionable(g);}
const next={0:1,1:2,3:4,4:5,5:6,6:7,7:8,9:10,10:11,11:12},up=new Set([0,3,5,7,10]);
const names={0:'MAIN TERMINAL',1:'ESCALATOR LANDING',3:'BOARD GATE BUS',4:'EXIT BUS',5:'SATELLITE TERMINAL',6:'DEPARTURE CONCOURSE',7:'APRON EXIT',9:'BAGGAGE CLAIM',10:'ARRIVALS EXIT',11:'LIMOUSINE APPROACH'};
function exits(k){const x=levels[k].end-(k===0?450:150);if(k===RUNWAY)return[{to:JET,x:BOARDING_X,y:455,direction:'up',name:'BOARD PRIVATE JET'}];if(k===LIMOUSINE||k===JET)return[];if(k===2)return[{to:3,x:x-210,y:455,direction:'up',name:'ESCALATOR / GATE BUS'},{to:9,x:x+45,y:495,direction:'right',name:'IMMIGRATION & CUSTOMS'}];return[{to:next[k],x,y:up.has(k)?455:495,direction:up.has(k)?'up':'right',name:names[k]}];}
function portals(g){return ready(g)&&!(g.practice278&&section(g)===RUNWAY)?exits(section(g)):[];}
function travel(g,to){const q=portals(g).find(q=>q.to===to);if(!q||section(g)===4&&(g.airport309.arrivalAt==null||g.time-g.airport309.arrivalAt<2))return false;const k=section(g);if(k===2)g.airport309.route=to===3?'airside':'arrivals';g.cancelCharge();g.buffer=null;g.player.blocking=false;g.player.running=false;g.transition={airport309:true,...q,from:k,phase:'walk',t:0};g.event('airportTravel309',{from:k,to});return true;}
const transition=P.advanceTransition;P.advanceTransition=function(dt){let tr=this.transition;if(tr?.highway234&&tr.to===3&&tr.phase==='out'){tr.t+=dt;this.player.walk=0;this.transitionAlpha=clamp(tr.t/.5,0,1);if(tr.t>=.5){start(this,0,true);this.transition={airport309:true,to:0,phase:'in',t:0};this.transitionAlpha=1;}return;}if(!tr?.airport309)return transition.call(this,dt);tr.t+=dt;const p=this.player,d=levels[section(this)];if(tr.phase==='ride'){p.grappleZ=0;tr.phase='walk';tr.t=0;}if(tr.phase==='walk'){const bx=p.x,by=p.y;p.x+=clamp(tr.x-p.x,-110*dt,110*dt);if(tr.direction==='up')p.y=Math.max(450,p.y-55*dt);const moved=Math.hypot(p.x-bx,(p.y-by)/.65);p.walk=moved>.001?1:0;p.dir=1;p.walkPhase=((p.walkPhase||0)+moved/102)%1;this.camera=clamp(p.x-350,0,d.end-960);if(tr.to===JET&&Math.abs(p.x-tr.x)<3)p.grappleZ=118*clamp((tr.t-.46)/.64,0,1);if(tr.t>=(tr.to===JET?1.12:.8)&&Math.abs(p.x-tr.x)<3&&(tr.direction!=='up'||p.y<=451)){tr.phase='out';tr.t=0;}return;}p.walk=0;this.transitionAlpha=tr.phase==='out'?clamp(tr.t/.5,0,1):1-clamp(tr.t/.6,0,1);if(tr.phase==='out'&&tr.t>=.5){this.zone=BASE+tr.to;spawnSection(this);tr.phase='in';tr.t=0;this.transition=tr;this.transitionAlpha=1;}else if(tr.phase==='in'&&tr.t>=.6){this.transition=null;this.transitionAlpha=0;p.grappleZ=0;p.inv=Math.max(1,p.inv);}};
const finish=P.finishFinancialTick;
P.finishFinancialTick=function(dt){
 if(!active(this))return finish.call(this,dt);
 const k=section(this),s=this.airport309,p=this.player,d=levels[k];
 s.progress=Math.max(s.progress,p.x);
 if(!L.active(this)){
  const camera=clamp(p.x-350,0,d.end-960);
  this.camera=clamp(this.camera+(camera-this.camera)*Math.min(1,dt*5),0,d.end-960);
 }
 if(this.transition)return;
 if(!this.enemiesRemaining&&this.settledDefeats()&&!this.zoneClear){
  this.zoneClear=true;
  s.phase=k===LIMOUSINE?'boss-pending':'cleared';
  s.arrivalAt=this.time;
  this.event('clear');
 }
 if(!ready(this))return;
 if(k===JET&&!this.practice278&&p.x>=COCKPIT_X&&s.phase!=='cockpit-pending'){
  s.phase='cockpit-pending';
  this.event('airportCockpit429');
  return;
 }
 if(k===JET&&this.input.up&&N.PrivateAirstrip?.beginLanding(this))return;
 if(k===4&&s.arrivalAt!=null&&this.time-s.arrivalAt>=2.4){travel(this,5);return;}
 for(const q of portals(this)){
  const up=q.direction==='up'&&p.y<=477&&this.input.up;
  const right=q.direction==='right'&&!this.input.up&&this.input.right&&p.x>=q.x-35;
  if(Math.abs(p.x-q.x)<85&&(up||right)){travel(this,q.to);return;}
 }
};
const scenes=root.NeonScenes71,priorStart=scenes.start;scenes.scenes.push(...levels.map((d,k)=>({id:d.id,name:d.name,zone:BASE+k})));scenes.start=function(g,id){if(id==='highway-airport')return start(g,0);const k=levels.findIndex(d=>d.id===id);return k<0?priorStart(g,id):start(g,k);};
function status(g){
 if(!active(g))return '';
 const k=section(g);
 if(k===RUNWAY&&g.transition?.to===JET)return 'BOARDING THE PRIVATE JET';
 if(k===JET){
  if(g.airport309.phase==='landing')return 'FORCED LANDING / OBSIDIAN RIDGE';
  if(g.airport309.phase==='cockpit-pending')return N.PrivateAirstrip?'COCKPIT SECURED / FORCE THE JET DOWN ↑':'COCKPIT REACHED';
  return g.zoneClear?'CABIN CLEAR / PROCEED TO THE COCKPIT →':'PRIVATE JET / FIGHT TO THE COCKPIT';
 }
 if(g.transition?.phase==='ride')return 'ESCALATOR / ASCENDING TO GATE TRANSFER';
 if(g.zoneClear&&k===RUNWAY)return 'APRON SECURED / BOARD THE PRIVATE JET ↑';
 if(g.zoneClear&&k===LIMOUSINE)return 'APPROACH SECURED / BOSS ENCOUNTER TO BE ANNOUNCED';
 if(k===4&&g.zoneClear)return 'BUS CLEAR / ARRIVING AT SATELLITE TERMINAL';
 return g.zoneClear?(k===2?'ROUTE CHOICE / ESCALATOR ↑ OR CUSTOMS →':
  'AREA CLEAR / '+names[k]+(up.has(k)?' ↑':' →')):levels[k].name+' / DEFEAT ALL ENEMIES';
}
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),airport309:active(g)?{section:levels[section(g)].id,phase:g.airport309.phase,pending:g.pending.length,arena:L.debug(g),portals:portals(g),bossPending:g.airport309.bossPending}:null};};root.Airport309=N.Airport309={base:BASE,jet:JET,cockpitX:COCKPIT_X,levels,plans,active,section,start,spawnSection,spawnEnemy,actionable,ready,exits,portals,travel,status,sceneId:g=>levels[section(g)]?.id};
})(typeof window!=='undefined'?window:globalThis);
