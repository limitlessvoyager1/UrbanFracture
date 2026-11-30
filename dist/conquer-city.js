/* Phase-one campaign context, isolated HQ preview and Notoriety. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype;
const SAVE='save_the_city',CONQUER='conquer_the_city',STORAGE='urban-fracture-campaign-conquer-v1';
const levels=Object.freeze([
 Object.freeze({min:0,name:'Local Threat',color:'#88a596'}),
 Object.freeze({min:20,name:'Rising Threat',color:'#efdb6a'}),
 Object.freeze({min:40,name:'Organized Threat',color:'#efb15f'}),
 Object.freeze({min:60,name:'Citywide Threat',color:'#f18b56'}),
 Object.freeze({min:80,name:'Critical Threat',color:'#f16b74'})
]);
const notoriety=Object.freeze({version:1,max:100,levels});
const costumes=Object.freeze({
 'syndicate-uniform':Object.freeze({name:'Syndicate Uniform',art:'kiyomi.webp',portrait:'portrait.webp',atlas:'poses.webp',idle:'base-idle.webp'}),
 'violet-gi':Object.freeze({name:'Violet Gi',art:'violet-gi.webp',portrait:'violet-portrait.webp',atlas:'violet-poses.webp',idle:'violet-base-idle.webp'})
});
const defaultCostume='syndicate-uniform';
const costumeFor=id=>Object.hasOwn(costumes,id)?costumes[id]:costumes[defaultCostume];
const actors=Object.freeze({kiyomi:Object.freeze({name:'Kiyomi',costumes:Object.freeze(Object.keys(costumes)),description:'An aggressive Syndicate martial artist who fights with speed, precision, and acrobatic movement.'})});
const hq=Object.freeze({level:'syndicate_hq',room:'command_center',spawn:{x:190,y:480,direction:1},terminal:{x:1260,y:457}});
const stock={hp:105,walk:194.25,run:278.25,air:250,apex:119.6};
N.HEROES.kiyomi={name:actors.kiyomi.name,...stock};
const active=g=>g?.campaignCity?.id===CONQUER;
const safe=g=>active(g)&&g.campaignCity.location.level===hq.level&&g.syndicateBase?.safeCity===true;
const roomKey=id=>Object.keys(N.SyndicateBase.headquarters).find(key=>N.SyndicateBase.headquarters[key].id===id);
const facilities=()=>Object.values(N.SyndicateBase.headquarters).filter(row=>row.id!=='motor_court');
function level(score){
 return levels.findLastIndex(row=>score>=row.min)+1;
}
function fresh(costume=defaultCostume){
 return {id:CONQUER,startingFaction:'syndicate',faction:'syndicate',character:'kiyomi',costume:Object.hasOwn(costumes,costume)?costume:defaultCostume,mission:null,
   location:{level:hq.level,room:hq.room},progress:{},factionSwitchEligible:true,factionHistory:[],score:0,lastChange:null};
}
function context(g){
 const s=active(g)?g.campaignCity:null;
 const score=s?.score??0,index=level(score);
 const next=levels[index]?.min??notoriety.max;
 return {campaign:s?.id??SAVE,faction:s?.faction??'heroes',district:s?.location.level??g.sceneSelection??g.zoneDefinition?.id??null,
   room:s?.location.room??null,mission:s?.mission??null,safeZone:safe(g),score,alert:index,name:levels[index-1].name,
   progress:index===levels.length?1:(score-levels[index-1].min)/(next-levels[index-1].min),next:index<levels.length?next:null};
}
// Future authorized progression may call this once it defines objective triggers.
function change(g,delta,{source='campaign',developer=false}={}){
 if(!active(g)||!Number.isFinite(delta)||safe(g)&&(!developer||source!=='developer'))return false;
 const s=g.campaignCity,before=s.score;
 s.score=N.clamp(Math.round(before+delta),0,notoriety.max);
 if(before!==s.score)s.lastChange={source,before,after:s.score,at:g.time};
 return true;
}
function snapshot(g){
 if(!safe(g))return null;
 const p=g.player;
 return {version:1,notorietyVersion:notoriety.version,campaign:JSON.parse(JSON.stringify(g.campaignCity)),
   position:{x:p.x,y:p.y,direction:p.dir},world:g.saveEnvironment156(),economy:N.MasterItems319.save(g)};
}
function read(storage=root.localStorage){
 try{
  const data=JSON.parse(storage.getItem(STORAGE)||'null'),c=data?.campaign,p=data?.position;
  if(data?.version!==1||data.notorietyVersion!==notoriety.version||c?.id!==CONQUER||c.character!=='kiyomi'||!actors.kiyomi.costumes.includes(c.costume)||
     c.startingFaction!=='syndicate'||c.faction!=='syndicate'||c.mission!==null||c.location?.level!==hq.level||!roomKey(c.location?.room)||
     !Number.isInteger(c.score)||c.score<0||c.score>notoriety.max||!Number.isFinite(p?.x)||!Number.isFinite(p?.y)||![1,-1].includes(p?.direction)||!data.world)return null;
  return data;
 }catch{return null;}
}
function save(g,storage=root.localStorage){
 const data=snapshot(g);
 if(!data)return false;
 try{storage.setItem(STORAGE,JSON.stringify(data));return true;}catch{return false;}
}
function start(g,data,costume){
 g.campaignCity=fresh(costume);
 g.selectedHero='kiyomi';
 const room=roomKey(data?.campaign?.location?.room)||'bunker';
 if(!N.SyndicateBase.start(g,room,{from:CONQUER,safeCity:true})){delete g.campaignCity;return false;}
 g.player.costumeCity=g.campaignCity.costume;
 if(data){
  try{
   g.loadEnvironment156(data.world);
   if(data.economy)N.MasterItems319.restore(g,data.economy);
   g.campaignCity=data.campaign;
   const p=g.player,x=N.clamp(data.position.x,g.bounds.min,g.bounds.max),y=N.clamp(data.position.y,g.groundBounds.min,g.groundBounds.max);
   Object.assign(p,{x,prevX:x,y,prevY:y,dir:data.position.direction,costumeCity:data.campaign.costume});
  }catch{
   // Retain the existing saved record on a load failure.
   g.campaignCity.restoreWarning='Saved world could not be restored. Returning to the command center.';
  }
 }
 return true;
}
const leopardMission='feds-lobby',courthouseMission='courthouse-security',martialMission='chinatown-martial';
const specialDistricts=Object.freeze({
 [leopardMission]:{title:'PCBI Public Lobby · Federal Response'},
 [courthouseMission]:{title:'Courthouse · Security Checkpoints'},
 [martialMission]:{title:'Chinatown · Dojo Patrol'}
});
const martialOuting=g=>active(g)&&g.campaignCity.mission===martialMission;
const courthouseOuting=g=>active(g)&&g.campaignCity.mission===courthouseMission;
const leopardOuting=g=>active(g)&&g.campaignCity.mission===leopardMission;
const field=g=>active(g)&&!!g.campaignCity.mission;
function startFederalResponse(g){
 g.syndicateBase=null;
 return N.Feds316.start(g,'lobby',true);
}
function retryFederalResponse(g){
 if(!leopardOuting(g))return false;
 g.player.hp=g.player.maxHp;g.player.fade=1;g.defeatPending=0;
 return startFederalResponse(g);
}
function startCourthouse(g,section){
 g.unlink(g.player);
 g.syndicateBase=null;
 Object.assign(g,{transitionAlpha:0,feds316:null,levelClear:null,encounter222:null,
  encounterConfigCache222:null,lockedBattle:null,director148:null,targetDefeatedAt:null,
  weaponDrops248:[],thrownWeapons248:[],grenades102:[],forestBolts125:[],nightshadeBullets255:[]});
 Object.assign(g.player,{flight:null,heldBy:null,hold:null,shock:0,recovering:0,
  standingLock:0,wakeInv:0,downAge:0,downTotal:0,cd:0,blocking:false,running:false});
 return root.Government182.start(g,section,true);
}
function startDojoPatrol(g,section){
 g.syndicateBase=null;g.feds316=null;g.director148=null;g.transitionAlpha=0;
 return N.Chinatown235.start(g,section,true);
}
function retryDistrict(g){
 if(N.HeroBosses?.active(g))return N.HeroBosses.start(g,g.syndicateBase.review.heroBoss);
 if(N.Bulkheads?.outing(g))return N.Bulkheads.start(g,g.syndicateBase.review.bulkheads);
 if(N.RivalBlades?.review(g))return N.RivalBlades.start(g,g.syndicateBase.review.rival);
 if(N.Defectors543?.review(g))return N.Defectors543.startReview(g,g.syndicateBase.review.enemy,g.syndicateBase.key);
 if(leopardOuting(g))return retryFederalResponse(g);
 if(martialOuting(g)){
  g.player.hp=g.player.maxHp;g.player.fade=1;g.defeatPending=0;
  return startDojoPatrol(g,N.Chinatown235.section(g));
 }
 if(!courthouseOuting(g)||!g.government182)return false;
 g.player.hp=g.player.maxHp;g.player.fade=1;g.defeatPending=0;
 return startCourthouse(g,root.Government182.section(g));
}
function deploy(g,key){
 if(!safe(g))return false;
 if(key===leopardMission){
  g.campaignCity.mission=key;
  g.campaignCity.location={level:key,room:'lobby'};
  return startFederalResponse(g);
 }
 if(key===courthouseMission){
  g.campaignCity.mission=key;
  return startCourthouse(g,1);
 }
 if(key===martialMission){
  const s=g.campaignCity;
  s.mission=key;
  s.dojoSeed=((g.weaponRun248?.random??Math.floor(Math.random()*2**32))>>>0);
  return startDojoPatrol(g,1);
 }
 if(!Object.hasOwn(N.SyndicateBase.fieldRooms,key))return false;
 const s=g.campaignCity;
 s.mission=key;
 s.location={level:N.SyndicateBase.fieldRooms[key].scene,room:key};
 if(N.SyndicateBase.start(g,key,{from:CONQUER,preserve:true}))return true;
 s.mission=null;s.location={level:hq.level,room:hq.room};return false;
}
function returnHQ(g){
 if(g.vigilanteArrest)return false;
 if(!active(g)||!g.campaignCity.mission)return false;
 if(N.Hitch?.captive(g)&&!g.zoneClear&&!g.campaignCity.hitchPaid)return false;
 delete g.campaignCity.hitchPaid;
 const s=g.campaignCity,bulkheads=N.Bulkheads?.outing(g);
 const resources=N.HeroBosses?.active(g)?s.heroChallengeReturn:bulkheads?s.bulkheadReturn:N.RivalBlades?.review(g)?s.rivalReturn:N.Defectors543?.review(g)?s.defectorReviewReturn:null;
 delete s.defectorReviewReturn;delete s.rivalReturn;delete s.bulkheadReturn;delete s.heroChallengeReturn;
 if(bulkheads)for(const key of ['leg','arm','concussion'])delete g.player.injuries185?.[key];
 s.mission=null;s.location={level:hq.level,room:hq.room};
 if(g.player.hp<=0){
  g.player.hp=g.player.maxHp;
  g.player.fade=1;
 }
 Object.assign(g.player,{down:0,downAge:0,downTotal:0,flight:null,stun:0,shock:0,knocked:false,wakeInv:0,cd:0});
 g.defeatPending=0;
 const returned=N.SyndicateBase.start(g,'bunker',{from:CONQUER,preserve:true,safeCity:true});
 if(returned&&resources)Object.assign(g.player,resources);
 return returned;
}
const damage=P.damage;
P.damage=function(target,...args){
 if(safe(this))return false;
 return damage.call(this,target,...args);
};
const enemyAction=P.enemyAct;
P.enemyAct=function(...args){
 if(safe(this))return false;
 return enemyAction.apply(this,args);
};
const reinforce=P.reinforce;
P.reinforce=function(...args){
 if(safe(this))return;
 return reinforce.apply(this,args);
};
const request=N.Director148.request;
N.Director148.request=function(g,...args){
 if(safe(g))return false;
 return request.call(this,g,...args);
};
const command=P.command;
P.command=function(key,input={}){
 if(this.player.type!=='kiyomi')return command.call(this,key,input);
 if(N.Defectors543?.review(this)){
  const p=this.player;
  if(key==='grab')return this.tryGrab(false);
  if(key==='attack'&&p.hold?.victim?.defector543&&this.isFree(p))
   return this.launch(p.hold.victim,p.dir,20,0,'throw');
 }
 if(key==='counter'&&martialOuting(this)){
  const p=this.player,W=N.WeaponCounters122;
  const enemy=this.enemies.find(e=>e.martialArtist542&&N.Martial212.swordAction(e.act?.kind212)&&W.eligible(this,e,e.act,'bat'));
  if(enemy&&this.isFree(p)&&!p.blocking&&!input.block&&!p.jump&&!p.hold&&!p.guardBreak&&p.counterCd<=0&&p.parryCd<=0)
   return W.begin(this,enemy,'bat');
 }
 if(['special','unique','grab','counter'].includes(key))return false;
 if(key!=='attack'||this.player.heldWeapon248)return command.call(this,key,input);
 const p=this.player;
 if(!this.isFree(p)||p.cd>0||p.blocking||p.airHit&&p.jump)return false;
 const kick=!!p.jump||!!input.down;
 if(p.jump)p.airHit=true;
 this.start(p,kick?'kiyomiKick':'kiyomiPunch',kick?.38:.30,kick?.16:.12,{damage:0,reach:kick?80:64,kiyomiProvisional:true});
 return true;
};
const attackInput=P.attackInput;
P.attackInput=function(held,input={}){
 if(this.player.type!=='kiyomi'||this.player.heldWeapon248)return attackInput.call(this,held,input);
 const edge=held&&!this.player.physicalAttack;
 this.player.physicalAttack=held;
 if(edge)this.command('attack',input);
};
const hit=P.hitPlayerAttack;
P.hitPlayerAttack=function(a){
 if(a?.kiyomiProvisional){
  if(!field(this))return;
  const p=this.player;
  const enemy=this.enemies.filter(e=>(e.civilian538||leopardOuting(this)||courthouseOuting(this)||martialOuting(this)||N.Defectors543?.get(e)||N.RivalBlades?.get(e)||e.blackline||e.hitch)&&e.hp>0&&!e.entry&&!e.down&&!e.flight&&!e.heldBy
   &&Math.abs(e.y-p.y)<=24&&(e.x-p.x)*p.dir>=-8&&Math.abs(e.x-p.x)<=a.reach)
   .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
  if(enemy)this.damage(enemy,a.name==='kiyomiKick'?14:10,p.dir,a.name==='kiyomiKick',{attacker:p});
  return;
 }
 return hit.call(this,a);
};
N.ConquerCity=root.ConquerCity={SAVE,CONQUER,STORAGE,actors,costumeFor,defaultCostume,notoriety,level,hq,roomKey,facilities,active,safe,fresh,context,change,snapshot,read,save,start,deploy,returnHQ,field,leopardOuting,retryFederalResponse,courthouseOuting,martialOuting,specialDistricts,retryDistrict};
})(globalThis);
