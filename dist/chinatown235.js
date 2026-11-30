
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,A=N.Adaptive222,L=N.LockedBattles222,{clamp}=N,BASE=N.ZONES.length;
const specs=[['gate','CHINATOWN / GATEWAY STREET',2800,true],['market','CHINATOWN / LANTERN MARKET',3200,true],['approach','CHINATOWN / DOJO APPROACH',2200,true],['dojo','CHINATOWN / DOJO',960,false]];
const levels=specs.map(([key,name,end,outdoor])=>{const d={id:'chinatown-'+key,key,name,start:0,end,outdoor,interior:!outdoor,surface:outdoor?'asphalt':'wood',geometry:{start:0,floor:430},environment:{template:true,drawScenery:(c,g)=>root.ChinatownView235?.scene(c,g),windExposure:outdoor?.7:0,windObjects:outdoor?[{kind:'flag',x:700,y:270,w:24,h:20}]:[],...(!outdoor?{windows:{origin:0,sourceWidth:960,worldWidth:960,rowHeight:540,worldHeight:540,panes:[[50,145,170,44],[275,145,415,44],[745,145,172,44]]}}:{})}};return outdoor?root.EnvironmentController162.defineOutdoor({...d,...d.environment,assets:[],skyHeight:350}):d;});N.ZONES.push(...levels);root.EnvironmentController162.registerIndoor(levels[3].id,{outdoor:false,floor:430,windows:levels[3].environment.windows,environment:levels[3].environment});
const plans=[['thug','knifeThug','biker','thug','enforcer','knifeThug'],['thug','knifeThug','biker','enforcer','thug','flint','knifeThug'],['thug','knifeThug','biker','thug'],['thug','knifeThug','biker','thug']];
const patrolPlans={
 1:[{type:'thug',at:0,y:456},{type:'sato',at:0,y:490,artist:true}],
 2:[{type:'thug',at:0,y:456},{type:'sato',at:0,y:490,artist:true,sword:false}],
 3:[{type:'knifeThug',at:0,y:456},{type:'sato',at:0,y:490,artist:true,sword:true}]
};
const patrol=g=>N.ConquerCity?.martialOuting(g);
function patrolSword(seed,section){
 // Separate deterministic encounter draw, so retry and unrelated weapon rolls cannot reroll a spawn.
 let random=(seed^Math.imul(section+1,0x9e3779b9))>>>0;
 random^=random<<13;random^=random>>>17;random^=random<<5;
 return (random>>>0)/2**32<.20;
}
const section=g=>g.zone-BASE,active=g=>!!g.chinatown235&&section(g)>=0&&section(g)<levels.length;
function clearFlags(g){for(const key of ['highway234','prison224','prisonStory224','docks231','slums202','route74197','estates196','yacht195','casino192','government182','uptown','hotelRoute','hotelKitchen'])g[key]=false;for(const key of ['slumsStory204','slumsFinal204','fireEscape203','rooftop201','lab149','lab166','labFire139','ordnance204','sterling152','yachtFight195','poolFight193'])g[key]=null;g.labFailed149=false;}
function start(g,k=0,preserve=false){k=clamp(k,0,levels.length-1);if(!preserve)g.reset(0);clearFlags(g);g.chinatown235={progress:150,phase:k===3?'warmup':'street',pair:[],activatedAt:null,completeAt:null};Object.assign(g,{zone:BASE+k,playing:true,won:false,uptownEnd:null,uptownFade:null,destination183:null,levelClear:null,finScene:null,alleyIntro:null,bossEnding:null,transition:null,environmentPaused156:false});spawnSection(g);return true;}
function reward(g,x,y,kind,value){const it={chinatownReward235:true,x,y,kind,value};g.items.push(it);return it;}
function spawnEnemy(g,id,y,x){return g.spawnFinancialEnemy(id,y,x);}
function createTao(g,x,y,sword){
 const e=spawnEnemy(g,'sato',y,x);
 Object.assign(e,{name:'Tao',martialArtist542:'tao',weapon:sword?'daoSword542':null});
 return e;
}
for(let k=0;k<levels.length;k++)A.register(levels[k].id,{matches:g=>active(g)&&section(g)===k&&!patrol(g),eligibleEnemies:[...new Set(plans[k])],spawnPolicy:'shared',spawn:spawnEnemy,coordinate:'distance',mode:'adaptive',maxLocks:2,...(k===3?{scriptedSlots:1,lockWhen:g=>g.chinatown235?.phase==='duo',scriptComplete:g=>g.chinatown235?.phase==='complete',camera:()=>0,bounds:()=>({min:24,max:936})}:{} )});
for(const k of [1,2,3])A.register('syndicate-'+levels[k].id,{
 matches:g=>active(g)&&section(g)===k&&patrol(g),eligibleEnemies:patrolPlans[k].map(q=>q.type),
 mode:'endpoint',maxLocks:0,spawnPolicy:'native'
});
function spawnPair(g){const s=g.chinatown235;for(const[type,x,y]of[['sato',800,455],['akari',885,503]]){const e=g.spawnFinancialEnemy(type,y,x);Object.assign(e,{chinatownPair235:true,chinatownWaiting235:true,dormant:true,entry:null,entering:false,activeAt:Infinity,dir:-1,walk:0,cd:1,act:null,home235:{x,y},grabClassificationOverride223:'REGULAR'});s.pair.push(e);}return s.pair;}
function spawnSection(g){const s=g.chinatown235,k=section(g),d=levels[k],p=g.player;for(const e of g.enemies||[])g.unlink(e);g.unlink(p);N.Companion126?.cancel(g);g.cancelCharge();Object.assign(p,{act:null,hold:null,heldBy:null,flight:null,stun:0,shock:0,down:0,downAge:0,jump:0,pitFall202:null,grappleZ:0,grappleAngle:0,pairVisual:null,x:145,prevX:145,y:480,prevY:480,dir:1,walk:0,inv:1,blocking:false,sticky166:null});Object.assign(g,{camera:0,enemies:[],props:[],items:[],effects:[],projectiles:[],forestBolts125:[],grenades102:[],civilians:[],patrons:[],pending:patrol(g)?patrolPlans[k].map(q=>({...q})):plans[k].map((type,i)=>({type,y:[456,504,480][i%3],at:k===3||i<Math.ceil(plans[k].length/2)?0:Math.round(d.end*.57)})),nextSpawn:g.time,zoneClear:false,awaiting:false,targetEnemy:null,targetDefeatedAt:null,bossStage:3,encounter222:null,lockedBattle:null,encounterConfigCache222:null});g.contacts.clear();s.progress=145;s.phase=k===3?'warmup':'street';s.pair=[];s.activatedAt=s.completeAt=null;if(patrol(g)){
 g.campaignCity.location={level:d.id,room:d.key};
 s.phase='patrol';g.director148=null;
 N.Weapons248.restoreCheckpoint(g,g.weaponRun248,{reset:true});
 }else if(k===3)spawnPair(g);
 if(k!==3)reward(g,d.end*.63,500,'pizza',25);A.init(g,true);g.sceneSelection=d.id;g.enterEnvironmentLevel162(d);if(g.gunner125)Object.assign(g.gunner125,{x:80,y:486,z:0,walk:0,state:'follow'});g.event('zone',{name:d.name});if(k===3)g.event('chinatownDojo235');}
const reset=P.reset;P.reset=function(k=0,...a){const yes=k>=BASE&&k<BASE+levels.length;this.chinatown235=null;const r=reset.call(this,yes?0:k,...a);if(yes)start(this,k-BASE,true);return r;};
const spawn=P.spawnZone;P.spawnZone=function(...a){if(active(this))return spawnSection(this);this.chinatown235=null;return spawn.apply(this,a);};
const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');Object.defineProperty(P,'groundBounds',{configurable:true,get(){return active(this)?{min:450,max:514}:ground.get.call(this);}});
const reinforce=P.reinforceFinancial;P.reinforceFinancial=function(...a){if(!active(this))return reinforce.apply(this,a);if(this.transition||this.zoneClear||section(this)===3&&!patrol(this)&&this.chinatown235.phase!=='warmup')return;
 if(!patrol(this)||!this.pending[0]?.artist)return reinforce.apply(this,a);
 const q=this.pending[0],p=this.player,k=section(this);
 if(this.time<this.nextSpawn||this.enemies.some(e=>e.martialArtist542&&e.hp>0))return;
 this.pending.shift();
 const sword=q.sword??patrolSword(this.campaignCity.dojoSeed,k);
 const e=createTao(this,clamp(p.x+330,80,this.zoneDefinition.end-80),q.y,sword);
 const x=e.x,fromX=Math.max(x,Math.min(this.zoneDefinition.end+30,this.camera+1010));
 e.x=e.prevX=fromX;
 e.weaponOwner248='chinatown-martial/'+k+'/artist';
 e.entry={fromX,fromY:e.y,toX:x,toY:e.y,t:0};e.inv=1.2;e.activeAt=this.time+.6;
 const owned=this.weaponRun248?.records?.['enemy:'+e.weaponOwner248];
 if(owned)e.weapon=null;
 e.disarmed=e.disarmed122=!!owned;
 this.nextSpawn=this.time+1.1;
};
function actionable(g){const p=g.player;return p.hp>0&&!p.act&&!p.down&&!p.flight&&!p.jump&&!p.hold&&!p.heldBy&&!p.stun&&!p.shock&&!N.GrappleRecovery119.active(p);}
function settled(g){return actionable(g)&&!g.enemiesRemaining&&g.settledDefeats();}
function activatePair(g){const s=g.chinatown235;if(!active(g)||section(g)!==3||s.phase!=='warmup'||g.pending.length||g.enemies.some(e=>!e.chinatownPair235&&e.hp>0&&!e.fleeing)||!g.settledDefeats()||!actionable(g)||L.active(g))return false;s.phase='duo';s.activatedAt=g.time;for(const e of s.pair){e.dormant=e.chinatownWaiting235=false;e.activeAt=g.time+.85;e.cd=Math.max(e.cd,.85);e.inv=e.wakeInv=0;e.dir=-1;}L.update(g);g.fx(480,250,'SAITO + AKARI','#f0d99b');g.event('chinatownDuo235');return true;}
function portals(g){if(!active(g)||!g.zoneClear||!settled(g)||g.transition||!L.canAdvance(g)||section(g)===3)return[];const k=section(g);return[{to:k+1,name:k===0?'LANTERN MARKET':k===1?'CHINATOWN DOJO':'ENTER DOJO',x:g.zoneDefinition.end-(k===2?175:105),y:455,direction:k===2?'up':'right'}];}
function travel(g,to){if(!active(g)||g.transition)return false;const q=portals(g).find(q=>q.to===to);if(!q)return false;g.cancelCharge();g.player.blocking=false;g.transition={chinatown235:true,...q,phase:'out',t:0};g.event('chinatownTravel235',{from:section(g),to});return true;}
function governmentReady(g){return !!g.government182&&root.Government182.section(g)===7&&g.zoneClear&&!g.transition&&!g.levelClear&&settled(g)&&L.canAdvance(g);}
function leaveGovernment(g){if(!governmentReady(g))return false;g.cancelCharge();g.transition={campaign235:'casino',phase:'out',t:0};g.event('governmentCasino235');return true;}
const transition=P.advanceTransition;P.advanceTransition=function(dt){const tr=this.transition;if(!tr?.chinatown235&&!tr?.campaign235)return transition.call(this,dt);tr.t+=dt;this.player.walk=0;this.transitionAlpha=tr.phase==='out'?clamp(tr.t/.5,0,1):1-clamp(tr.t/.6,0,1);if(tr.phase==='out'&&tr.t>=.5){if(tr.campaign235==='casino'){clearFlags(this);root.Casino192.start(this,0,true);}else{this.zone=BASE+tr.to;spawnSection(this);}tr.phase='in';tr.t=0;this.transition=tr;this.transitionAlpha=1;}else if(tr.phase==='in'&&tr.t>=.6){this.transition=null;this.transitionAlpha=0;this.player.inv=Math.max(1,this.player.inv);}};
const damage=P.damage;P.damage=function(e,...a){if(e.chinatownWaiting235)return false;return damage.call(this,e,...a);};
const protectedTarget=P.bossProtected;P.bossProtected=function(e){return !!e.chinatownWaiting235||protectedTarget.call(this,e);};
const finish=P.finishFinancialTick;P.finishFinancialTick=function(dt){if(!active(this))return finish.call(this,dt);const s=this.chinatown235,p=this.player,d=this.zoneDefinition;s.progress=Math.max(s.progress,p.x);if(!L.active(this))this.camera=clamp(this.camera+(clamp(p.x-350,0,d.end-960)-this.camera)*Math.min(1,dt*5),0,d.end-960);if(this.transition||this.levelClear)return;
if(section(this)===3&&!patrol(this)){if(s.phase==='warmup'){for(const e of s.pair){e.x=e.prevX=e.home235.x;e.y=e.prevY=e.home235.y;e.walk=0;e.act=null;e.dir=-1;}activatePair(this);}else if(s.phase==='duo'&&s.pair.every(e=>e.hp<=0)&&!this.pending.length&&this.settledDefeats()&&actionable(this)){s.phase='complete';s.completeAt=this.time;this.zoneClear=true;L.update(this);this.startLevelClear(5,{finish:true});this.levelClear.title='CHINATOWN · SAITO & AKARI DEFEATED';this.event('chinatownComplete235');}return;}
if(!this.enemiesRemaining&&this.settledDefeats()&&!this.zoneClear){this.zoneClear=true;this.event('clear');}for(const q of portals(this))if(q.direction==='up'&&Math.abs(p.x-q.x)<90&&p.y<=477&&this.input.up||q.direction==='right'&&p.x>q.x-25){travel(this,q.to);return;}};
const govMarkers=root.Government182.markers;root.Government182.markers=function(g){return governmentReady(g)?[{x:g.zoneDefinition.end-90,y:300,label:'GO → CASINO',campaign235:'casino'}]:govMarkers(g);};
const govStatus=root.Government182.status;root.Government182.status=g=>g.government182&&root.Government182.section(g)===7?(governmentReady(g)?'GOVERNMENT SECTOR EXIT · CASINO →':'GOVERNOR OFFICE · FINISH THE ENCOUNTER'):govStatus(g);
const tick=P.tick;P.tick=function(dt,input={}){const c=this.levelClear,casinoClear=this.casino192&&this.poolFight193?.phase==='complete'&&c&&c.level===4;if(casinoClear&&c.t+Math.min(.04,dt)>=c.duration&&this.playing){this.time+=Math.min(.04,dt);start(this,0,true);this.transition={chinatown235:true,to:0,phase:'in',t:0};this.transitionAlpha=1;this.event('casinoChinatown235');return;}if(this.government182&&root.Government182.section(this)===7)this.govOfficeAnnounced182=true;const now=this.time,r=tick.call(this,dt,input);if(this.time<=now)return r;if(governmentReady(this)&&this.player.x>this.zoneDefinition.end-115&&this.input.right)leaveGovernment(this);if(active(this)&&this.player.hp>=this.player.maxHp&&actionable(this))for(const it of this.items)if(it.chinatownReward235&&!it.gone&&!it.carriedByGunner126&&['pizza','fullHeal'].includes(it.kind)&&Math.abs(it.x-this.player.x)<24&&Math.abs(it.y-this.player.y)<19){it.gone=true;this.awardScore(250);this.fx(it.x,it.y-80,'SUPPLIES SECURED','#c4e4cb');}return r;};
const scenes=root.NeonScenes71,sceneStart=scenes.start;scenes.scenes.push(...levels.map((d,k)=>({id:d.id,name:d.name,zone:BASE+k})));scenes.start=function(g,id){const k=levels.findIndex(d=>d.id===id);return k>=0?start(g,k):sceneStart(g,id);};
function status(g){if(g.government182&&root.Government182.section(g)===7)return root.Government182.status(g);if(!active(g))return'';const s=g.chinatown235,k=section(g);if(k===3&&patrol(g))return g.zoneClear?'DOJO CLEAR · RETURN TO HEADQUARTERS':'CHINATOWN DOJO · DEFEAT THE PATROL';if(k===3)return s.phase==='warmup'?'DOJO · DEFEAT THE THUGS · SAITO & AKARI ARE WATCHING':s.phase==='duo'?'SAITO + AKARI · DEFEAT BOTH MARTIAL ARTISTS':'CHINATOWN CLEAR';return g.zoneClear?(k===2?'STREET CLEAR · ENTER THE DOJO ↑':'AREA CLEAR · CONTINUE THROUGH CHINATOWN →'):levels[k].name+' · DEFEAT ALL ENEMIES';}
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),chinatown235:active(g)?{section:levels[section(g)].id,phase:g.chinatown235.phase,activation:g.chinatown235.activatedAt,pending:g.pending.length,pair:g.chinatown235.pair.map(e=>({id:e.id,type:e.type,hp:e.hp,maxHp:e.maxHp,waiting:!!e.chinatownWaiting235,dormant:e.dormant,grabClass:N.Grab223?.classify(e)})),portals:portals(g).map(q=>q.name)}:null,campaign235:{governmentExit:governmentReady(g),casinoNext:'Chinatown'}};};
root.Chinatown235=N.Chinatown235={createTao,base:BASE,levels,plans,active,section,start,patrolSword,spawnSection,spawnPair,activatePair,portals,travel,settled,actionable,governmentReady,leaveGovernment,status,sceneId:g=>levels[section(g)]?.id};
})(typeof window!=='undefined'?window:globalThis);
