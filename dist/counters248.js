/* Authoritative neutral counter admission; choreography reuses shared119 synchronization. */

(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,W=N.Weapons248,clamp=N.clamp;
const adapters={};
const nikoInjuryChance={regular:.80,heavy:.25};
const C={attempt:.10,regular:.25,heavy:.25,attemptCost:10,successCost:15,threshold:.40,beat:.18,autoBeat:8/60,hold:2,windows:{niko:18,reina:16,broxton:13,nova:13,jack:11,nightshade:9,orion:8,forest:7}};

const moves={reina:{punch:{label:'BACK SHOULDER THROW',events:[[35,64]],frames:72,pose:'backThrow'},kick:{label:'REAR GRAB COUNTER',events:[],frames:38,pose:'gripSwitch',rear:true},short:{label:'KNIFE STEAL',events:[],frames:44,steal:true},long:{label:'BEHIND-THE-ATTACKER DODGE',events:[],frames:40,behind:true},special:{label:'RISING DRAGON BLADE',events:[[30,56]],frames:64,pose:'grabSword'}},broxton:{punch:{label:'BODYWEIGHT SLAM',events:[[43,58]],frames:84,pose:'broxCounterTackle',lift:true},kick:{label:'RUNNING CROSS',events:[[28,46]],frames:66,pose:'broxCounterClothesline'},short:{label:'ARM TAKEDOWN / STOMP',events:[[26,17],[49,35]],frames:84,pose:'broxCounterKnife'},long:{label:'WEAPON CATCH / STEAL',events:[],frames:46,steal:true}},nova:{punch:{label:'VAULT / HEAD YANK',events:[[46,40]],frames:82,pose:'novaCounterThrow',vault:true},kick:{label:'LEAPING FACE KICK',events:[[33,38]],frames:72,pose:'novaCounterKick',vault:true},short:{label:'SHOULDER ARM BREAK',events:[[31,18,'arm'],[47,22]],frames:82,pose:'novaCounterThrow'},long:{label:'SEIZE / BASH / BREAK',events:[[31,30]],frames:65,break:true,pose:'novaCounterStomp'}},forest:{punch:{label:'HYPER STAB / STEP KICK',events:[[20,16],[38,22]],frames:74,pose:'counterCombo'},kick:{label:'SWEEP / CROSSBOW / GUNNER',events:[[20,12],[36,0],[39,14],[60,14]],frames:96,pose:'counterTripStomp',dog:true},short:{label:'DODGING KNIFE SLASH',events:[[25,30]],frames:62,pose:'counterForearm',behind:true},long:{label:'SLIPPING CROSS SLASH',events:[[27,32]],frames:66,pose:'counterForearm',behind:true}},niko:{punch:{label:'ARM CONTROL / SHOULDER BREAK',events:[[25,20],[44,40,'arm']],frames:80,pose:'counterTakedown'},kick:{label:'LEG CATCH / KNEE ELBOW / THROW',events:[[24,24,'leg'],[43,34]],frames:78,pose:'counterTripStomp'},short:{label:'KNIFE STEAL',events:[],frames:44,steal:true},long:{label:'WEAPON STEAL',events:[],frames:46,steal:true},special:{label:'BATTLE CRY COUNTER',events:[[19,10],[27,10],[35,10],[43,10],[51,10],[73,50]],frames:110,pose:'counterCombo'}},orion:{punch:{label:'LIFT / ELECTROCUTE / THROW',events:[[30,22],[49,26]],frames:86,pose:'powerSlam',lift:true,electric:true},kick:{label:'RUGBEAT',events:[[28,15],[43,15],[58,18]],frames:94,pose:'powerSlam',rug:true},short:{label:'ARM BLOCK / CHARGED PUNCH',events:[[29,38]],frames:68,pose:'counterForearm',electric:true},long:{label:'ELECTRIFIED WEAPON STEAL',events:[],frames:48,steal:true}}};
const nikoArmBreakPunch={
 label:'ARM SNAP / FACE KICK',frames:80,events:[[24,20,'arm'],[44,40]],pose:'counterTakedown',
 nikoSnap:true,landingFrame:56
};
function nikoSnapPose(frame){
 return frame<5?0:frame<11?1:frame<24?2:frame<27?3:frame<44?4:frame<47?5:frame<56?6:7;
}
function advanceNikoSnap(g,p,a,v,f){
 const d=a.definition248,dir=a.dir248;
 const bound=g.combatBounds;
 // Reserve room for the two actors near an arena edge.
 const root=clamp(a.from248,bound.min+(dir<0?128:0),bound.max-(dir>0?128:0));
 const reach=nikoSnapPose(f)<1?43:72;
 p.x=mixSnap(a.from248,root,clamp(f/5,0,1));p.y=a.ground248;
 p.dir=dir;p.walk=0;p.running=false;
 a.phase248=f<24?'startup':f<47?'active':'recovery';
 if(f<d.landingFrame){
  const recoil=clamp((f-44)/12,0,1);
  v.dir=-dir;v.x=clamp(p.x+dir*(reach+recoil*42),bound.min,bound.max);v.y=p.y;
  v.act=null;v.walk=0;
  v.pairVisual={owner:p,action:a,cx:v.x,cy:v.y,pivot:0,angle:0,sourceDir:v.dir};
 }
 for(const [at,damage,injury] of d.events){
  if(f<at||a.events248.has(at))continue;
  a.events248.add(at);
  if(injury){
   eventHit(g,a,damage,injury,false);
   g.event('nikoArmSnap',{enemy:v.id});
  }else{
   if(p.hold?.victim===v)p.hold=null;
   if(v.heldBy===p)v.heldBy=null;
   eventHit(g,a,damage,injury,true);
  }
 }
 if(f>=d.landingFrame&&!a.snapLanded248){
  a.snapLanded248=true;
  clear(g,a);
  v.x=clamp(p.x+dir*114,bound.min,bound.max);
  v.inv=0;
  if(v.deferredDamage97>0)g.damage(v,0,dir,false,{attacker:p,force:true,releaseDefeat97:true,counter248:true});
  if(v.hp>0)g.knockDown(v,dir,1.45,true);
  N.Grab223.markThrow(g,v,a);
  v.fallFrom=v.fallTo=v.x;
 }
}
function mixSnap(from,to,amount){return from+(to-from)*amount;}
const nikoPunchSequence={
 label:'PULL-IN / STEP-IN HOOK',frames:66,events:[[18,16],[33,16],[50,28,'concussion']],
 pose:'counterCombo',nikoForward:true
};
function nikoForwardPose(frame){
 if(frame<10)return 0;
 if(frame<18)return 1;
 if(frame<24)return 2;
 if(frame<33)return 3;
 if(frame<40)return 4;
 if(frame<50)return 5;
 if(frame<57)return 6;
 return 7;
}
function advanceNikoForward(g,p,a,v,frame){
 const d=a.definition248,dir=a.dir248,bounds=g.combatBounds;
 const progress=(start,end)=>clamp((frame-start)/(end-start),0,1);
 const x=clamp(a.from248,bounds.min+(dir<0?88:0),bounds.max-(dir>0?88:0));
 const index=nikoForwardPose(frame);
 const step=28*progress(41,50);
 p.x=clamp(mixSnap(a.from248,x,progress(0,9))+dir*step,bounds.min,bounds.max);
 p.y=a.ground248;p.dir=dir;p.walk=0;p.running=false;
 a.phase248=frame<18?'startup':frame<51?'active':'recovery';
 if(a.nikoReleased248)return;
 const distance=mixSnap(Math.abs(a.enemyX248-a.from248),61,progress(0,9));
 const recoil=index===2||index===4?6:0;
 v.x=clamp(p.x+dir*(distance+recoil-step*.42),bounds.min,bounds.max);
 v.y=a.ground248;v.dir=-dir;v.act=null;v.walk=0;v.heldBy=p;
 const tilt=index===2||index===4?.16:0;
 v.pairVisual={owner:p,action:a,cx:v.x,cy:v.y,pivot:0,angle:-dir*tilt,sourceDir:v.dir};
 for(const [at,damage,injury] of d.events){
  if(frame<at||a.events248.has(at))continue;
  a.events248.add(at);
  const last=at===d.events.at(-1)[0];
  eventHit(g,a,damage,injury,last);
  if(!last)continue;
  a.nikoReleased248=true;
  clear(g,a);
  p.inv=Math.max(p.inv,a.total-a.t);
  const landing=clamp(v.x+dir*100,bounds.min,bounds.max);
  if(v.deferredDamage97>0){
   g.damage(v,0,dir,false,{attacker:p,force:true,releaseDefeat97:true,counter248:true});
  }else{
   g.knockDown(v,dir,1.45);
  }
  N.Grab223.markThrow(g,v,a);
  v.fallFrom=v.x;v.fallTo=landing;
 }
}

const nikoForwardKick={
 label:'RIGHT LEG CATCH / KNEE SLAM',frames:81,events:[[16,24],[49,34,'leg']],
 pose:'counterTripStomp',nikoKick:true,holdFrame:33,dropFrame:47,releaseFrame:55
};
const nikoKickStages=[0,5,9,12,16,24,33,47,49,55,69];
function nikoKickPose(frame){
 return Math.max(0,nikoKickStages.findLastIndex(start=>frame>=start));
}
function advanceNikoKick(g,p,a,v,frame){
 const d=a.definition248,dir=a.dir248,bounds=g.combatBounds;
 const progress=(start,end)=>clamp((frame-start)/(end-start),0,1);
 const index=nikoKickPose(frame);
 const room=Math.min(184,bounds.max-bounds.min);
 const root=clamp(a.from248,bounds.min+(dir<0?room:0),bounds.max-(dir>0?room:0));
 p.x=mixSnap(a.from248,root,progress(0,16));
 p.y=a.ground248;p.dir=dir;p.walk=0;p.running=false;
 a.phase248=frame<16?'startup':frame<d.holdFrame?'lift':frame<d.dropFrame?'overhead hold':
  frame<49?'downswing':frame<d.releaseFrame?'impact':'recovery';
 if(a.nikoReleased248)return;
 const scale=N.Forest125.scale(v)*(g.zone===11?1.12:1);
 const reach=mixSnap(Math.abs(a.enemyX248-a.from248),[76,88,114,140,166,132,127,148,177][index]??177,progress(0,12));
 const turn=progress(4,16),angle=dir*Math.PI*.5*turn;
 v.x=clamp(p.x+dir*reach,bounds.min,bounds.max);v.y=a.ground248;
 v.dir=turn>=.5?dir:-dir;v.act=null;v.walk=0;v.heldBy=p;
 v.pairVisual={owner:p,action:a,cx:v.x,cy:v.y-(65*Math.cos(Math.PI*.5*turn)+25*turn)*scale,
  pivot:65,angle,sourceDir:v.dir};
 for(const [at,damage,injury] of d.events){
  if(frame<at||a.events248.has(at))continue;
  a.events248.add(at);
  eventHit(g,a,damage,injury,!!injury);
  g.effects.push({kind:'dust',x:injury?p.x+dir*73:v.x,y:v.y,life:injury?.3:.22});
  g.shake=Math.max(g.shake,injury?12:4);
  if(injury)g.event('nikoKneeSlam',{enemy:v.id,frame:at,limb:'right'});
 }
 if(frame>=d.releaseFrame){
  a.nikoReleased248=true;
  const landing=v.x;
  clear(g,a);
  v.x=landing;v.y=a.ground248;v.dir=dir;
  if(v.hp>0)g.knockDown(v,dir,1.45,true);
  v.fallFrom=v.fallTo=landing;
  v.landed=true;
  a.knockSerial248=v.knockSerial;
  N.Grab223.markThrow(g,v,a);
  p.inv=Math.max(p.inv,a.total-a.t);
 }
}

const nikoNeutralKick={
 label:'LEG CATCH / THREE STOMPS',frames:106,events:[[61,16],[75,18],[90,24,'concussion']],
 pose:'counterTripStomp',nikoStomp:true,groundFrame:21,releaseFrame:96
};
const stompStages=[0,8,15,21,26,34,41,48,54,61,66,75,80,90,96];
const stompHeroX=[195,151,125,96,71,211,347,490,521,492,500,528,523,558,548];
const stompTargetX=[446,418,389,282,278,278,278,278,278,278,278,278,278,278,278];
function nikoStompPose(frame){
 return Math.max(0,stompStages.findLastIndex(start=>frame>=start));
}
function advanceNikoStomp(g,p,a,v,frame){
 const d=a.definition248,dir=a.dir248,bounds=g.combatBounds;
 const index=nikoStompPose(frame);
 const naturalScale=N.Forest125.scale(p)*(g.zone===11?1.12:1)*.48;
 const scale=Math.min(naturalScale,(bounds.max-bounds.min)/625);
 const roomBehind=175*scale,roomAhead=445*scale;
 const root=clamp(a.from248,bounds.min+(dir>0?roomBehind:roomAhead),
  bounds.max-(dir>0?roomAhead:roomBehind));
 const progress=clamp(frame/d.groundFrame,0,1);
 const anchor=mixSnap(a.from248,root,progress);
 const worldX=offset=>clamp(anchor+dir*(offset-195)*scale,bounds.min,bounds.max);
 const next=stompStages[index+1];
 const u=next?clamp((frame-stompStages[index])/(next-stompStages[index]),0,1):0;
 a.stompView248={anchor,scale};
 p.x=worldX(mixSnap(stompHeroX[index],stompHeroX[index+1]??stompHeroX[index],u));
 p.y=index===5||index===6?clamp(a.ground248-12,g.groundBounds.min,g.groundBounds.max):a.ground248;
 p.dir=index<7?dir:-dir;p.walk=index===5||index===6?1:0;p.running=false;
 p.walkPhase+=p.walk/8;
 a.phase248=frame<d.groundFrame?'takedown':frame<54?'pivot':frame<d.releaseFrame?'stomps':'recovery';
 if(a.nikoReleased248)return;
 const landed=frame>=d.groundFrame;
 const targetX=mixSnap(a.enemyX248,worldX(mixSnap(stompTargetX[index],stompTargetX[index+1]??stompTargetX[index],u)),progress);
 v.x=targetX;v.y=a.ground248;v.act=null;v.walk=0;v.heldBy=p;
 if(landed){
  if(!a.stompGround248){
   a.stompGround248=true;
   g.knockDown(v,dir,1.9,true);
   v.fallFrom=v.fallTo=targetX;
   g.land(v);
  }
  v.dir=dir;
  v.groundedCounter248=true;
  v.pairVisual={owner:p,action:a,cx:targetX,cy:v.y,pivot:0,angle:0,sourceDir:v.dir};
 }else{
  v.dir=-dir;
  const turn=clamp((frame-5)/16,0,1);
  v.pairVisual={owner:p,action:a,cx:targetX,cy:v.y-(65-40*turn)*N.Forest125.scale(v),
   pivot:65,angle:-dir*Math.PI*.5*turn,sourceDir:v.dir};
 }
 for(const [hit,damage,injury] of d.events){
  if(frame<hit||a.events248.has(hit))continue;
  a.events248.add(hit);
  const last=hit===d.events.at(-1)[0];
  eventHit(g,a,damage,injury,last);
  v.x=v.fallFrom=v.fallTo=targetX;
  g.shake=Math.max(g.shake,last?12:hit===61?5:8);
  g.event('nikoCounterStomp',{enemy:v.id,frame:hit,final:last});
 }
 if(frame>=d.releaseFrame){
  a.nikoReleased248=true;
  clear(g,a);
  v.x=v.fallFrom=v.fallTo=targetX;v.landed=true;
  a.knockSerial248=v.knockSerial;
  N.Grab223.markThrow(g,v,a);
  p.inv=Math.max(p.inv,a.total-a.t);
 }
}

function heavy(e){return N.Grab223.classify(e)==='HEAVY_BOSS';}
function kind(e,a){if(!a||a.counterable===false||a.uncounterable||a.uninterruptible||a.aoe||a.phase||a.unblockableCinematic||a.unbreakable||a.cinematic||a.antiAir||a.capture219||a.reversal198)return null;const n=a.name||'',k=a.kind212||a.kind237||'';if(/throw|shot|fire|reload|grab|clinch|grenade|taser|stomp|ground|bomb|splash|charge|tackle|heal|draw|switch/i.test(n+' '+k))return null;if(/kick|knee|sweep|roundhouse|martialCombo|martialHigh|martialFly|copLeap/i.test(n)||/fly|sweep|wakeKick/.test(k))return'kick';const weapon=N.WeaponCounters122.kind(e,a);if(weapon||W.category(e.weapon)&&/knife|scalpel|dagger|shiv|bat|pipe|plank|crowbar|weapon|slash|swing|thrust/i.test(n))return W.category(e.weapon)||'long';if(/punch|hook|fist|uppercut|oneTwo|combo|knuckle|jab/i.test(n))return'punch';// Explicit weapon move definitions keep their actual weapon category.
 if(e.weapon&&(a.def219?.weapon||a.definition233?.weapon||a.flint211))return W.category(e.weapon);return null;}
function allowed(g,e,a){const p=g.player;return !!kind(e,a)&&!!moves[p.type]?.[kind(e,a)]&&e.hp>0&&g.enemies.includes(e)&&!e.down&&!e.flight&&!e.heldBy&&!e.entering&&!e.entry&&!e.dormant&&!e.wakeInv&&!e.wakeArmor&&!e.grappleSession119?.active&&!g.bossProtected(e)&&(!heavy(e)||e.hp/e.maxHp<C.threshold)&&Math.abs(e.y-p.y)<=26&&(e.x-p.x)*p.dir>=0&&(p.x-e.x)*e.dir>=-16&&Math.abs(e.x-p.x)<=Math.min(190,(a.reach||110)+25);}
function free(g){const p=g.player;return g.playing&&p.hp>0&&!g.transition&&!g.uptownFade&&!g.finScene&&!g.alleyIntro&&!g.bossEnding&&!g.levelClear&&!g.destination183&&!N.Lab149?.cinematic(g)&&!N.Sterling152?.locked(g)&&!N.Maul175?.active(g)&&!p.flight&&!p.standingLock&&!p.pitFall202&&!p.poolState193&&!p.pairVisual&&!N.GrappleRecovery119.active(p)&&!p.hold&&!p.heldBy&&!p.jump&&!p.down&&!p.stun&&!p.shock&&!p.act&&!p.blocking&&!p.guardBreak&&!p.recovering&&p.cd<=0;}
function debit(g,amount,reason){return N.Defense496?N.Defense496.spend(g,amount,reason):g.spendDefense(amount);}
function windowFrames(g){const base=g.player.type==='jack'&&N.JackProtocols?.is(g,'niko')?C.windows.niko:C.windows[g.player.type];return base+(g.difficulty==='easy'?2:g.difficulty==='hard'?-2:0);}
function arm(g,i={}){const p=g.player;if(i.block||g.input?.block||!free(g)||p.counterCd>0||p.parryCd>0||p.defense<C.attemptCost)return false;g.cancelCharge();g.buffer=null;p.holdBuffer=null;p.attackGesture=null;p.attackCanceled=true;debit(g,C.attemptCost,'counter attempt');const frames=windowFrames(g);p.counter248={at:g.time,until:g.time+frames/60,dir:p.dir,inputDir:(i.right?1:0)-(i.left?1:0),paid:C.attemptCost};p.catchUntil=-1;p.counterReady186=p.specialPending186=p.bladeReady187=p.bladeChord187=p.bladeSpecial187=null;p.counterCd=.55;p.walk=0;p.running=false;p.runDir=0;p.blitzUntil=-1;g.counterDebug248={phase:'ARMED',frames,paid:C.attemptCost,reason:null};g.event('counterAttempt');return true;}
function clear(g,a){const p=g.player,v=a?.victim;if(v){v.pairVisual=null;v.grappleZ=v.grappleAngle=0;v.forestLock125=null;delete v.groundedCounter248;if(v.heldBy===p)v.heldBy=null;N.Forest125.settle(g,v,p.dir);}if(p.hold?.counter248)p.hold=null;delete p.counterHold248;p.grappleZ=0;if(a?.name==='counterMove248')p.inv=Math.min(p.inv,.05);if(a?.grappleSession119)N.GrappleRecovery119.end(g,a.grappleSession119);}
function beginHold(g,e,a,k,dir){
 const p=g.player,auto=p.type!=='reina'&&p.type!=='niko';
 p.counter248=null;e.act=null;e.walk=0;e.running=false;e.guarding=0;
 p.hold={victim:e,rear:false,counter:true,counter248:true,counterKind:k==='kick'?'leg':k==='punch'?'arm':'weapon',counterUntil:g.time+C.hold,age:0,idle:0};
 e.heldBy=p;
 g.start(p,'counterHold248',C.hold,999,{victim:e,kind248:k,incoming248:a,counter248:true,auto248:auto,capturedAt248:g.time,from248:p.x,enemyX248:e.x,ground248:p.y,dir248:dir});
 p.counterHold248=p.act;p.inv=0;
 g.counterDebug248={phase:auto?'AUTO COUNTER':'STOPPED ATTACK',kind:k,paid:C.attemptCost+C.successCost,target:e.id,hp:e.hp/e.maxHp,confirmation:null};
 if(!auto){
  const hint=p.type==='niko'&&k==='kick'?'ATTACK: THREE STOMPS · FORWARD + ATTACK: KNEE SLAM':'ATTACK TO COUNTER';
  g.fx(p.x,p.y-150,hint+(canSpecial(g,p.act)?' / SPECIAL':''),'#fff0ac');
 }
 return true;
}
function capture(g,e,a=e.act){
 const p=g.player,q=p.counter248;
 if(!q||g.time>q.until||!free(g))return false;
 p.dir=q.dir;
 if(!allowed(g,e,a))return false;
 if(p.defense+1e-7<C.successCost){g.counterDebug248.reason='INSUFFICIENT CONFIRMATION METER';return false;}
 debit(g,C.successCost,'counter capture');
 const category=kind(e,a);
 const captured=beginHold(g,e,a,category,q.dir);
 if(captured&&p.type==='niko'&&category==='punch')p.act.punchDirection248=q.inputDir===q.dir?'forward':q.inputDir?'away':'neutral';
 return captured;
}
function breakHold(g,a,reason){
 const p=g.player,v=a?.victim;
 if(a?.name!=='counterHold248'||(a!==p.act&&a!==p.counterHold248))return false;
 if(p.act===a)p.act=null;
 if(p.hold?.counter248&&p.hold.victim===v)p.hold=null;
 if(v?.heldBy===p)v.heldBy=null;
 if(v?.pairVisual?.action===a)v.pairVisual=null;
 if(p.counterHold248===a)delete p.counterHold248;
 p.cd=Math.max(p.cd||0,.18);
 if(v)v.cd=Math.max(v.cd||0,.22);
 if(g.counterDebug248)g.counterDebug248.phase=reason;
 if(a.grappleSession119)N.GrappleRecovery119.end(g,a.grappleSession119);
 if(v)N.Forest125.settle(g,v,p.dir);
 return true;
}
function canSpecial(g,a){const p=g.player;return ['punch','kick'].includes(a?.kind248)&&(['reina','niko'].includes(p.type)||!!adapters[p.type]?.canSpecial?.(g,a));}
function confirm(g,k,input={}){
 const a=g.player.act;
 if(a?.name!=='counterHold248'||a.auto248||a.t+1e-6>=C.hold||g.time-a.capturedAt248+1e-6>=C.hold||!['attack','special'].includes(k))return false;
 if(k==='special'&&(!canSpecial(g,a)||N.Energy316&&!N.Energy316.can(g,'powerful','counterMove248.special')))return false;
 a.queued248=k;
 if(g.player.type==='niko'&&a.kind248==='kick'&&k==='attack'){
  const horizontal=Number(!!input.right)-Number(!!input.left);
  a.kickForward248=horizontal===a.dir248;
  a.kickNeutral248=!input.left&&!input.right&&!input.up&&!input.down;
 }
 if(a.t>=C.beat)execute(g,a,k==='special');
 return true;
}
function execute(g,a,special=false){const p=g.player,v=a.victim;if(special&&(!canSpecial(g,a)||N.Energy316&&!N.Energy316.can(g,'powerful','counterMove248.special')))return false;if(adapters[p.type]?.execute)return adapters[p.type].execute(g,a,special);if(!v||v.hp<=0)return;const nikoPunch=p.type==='niko'&&!special&&a.kind248==='punch';
const nikoKick=p.type==='niko'&&!special&&a.kind248==='kick';
const definition=nikoPunch&&a.punchDirection248==='forward'?nikoArmBreakPunch:
 nikoPunch&&a.punchDirection248==='neutral'?nikoPunchSequence:
 nikoKick&&a.kickForward248?nikoForwardKick:
 nikoKick&&a.kickNeutral248?nikoNeutralKick:moves[p.type][special?'special':a.kind248];if(!definition)return;const d=p.type==='reina'&&!special&&a.kind248==='punch'&&(!g.difficulty||g.difficulty==='normal')?{...definition,events:[[35,32]]}:definition;if(special)(globalThis.NeonCombat?.Energy316?N.Energy316.pay(g,'powerful','counterMove248.special'):(p.hp=Math.max(1,p.hp-p.maxHp*.08)));if(a.grappleSession119){a.grappleSession119.active=false;v.grappleSession119=null;g.grappleSessions119.delete(a.grappleSession119);}g.start(p,'counterMove248',d.frames/60,999,{counter248:true,victim:v,definition248:d,special248:special,kind248:a.kind248,dir248:a.dir248,from248:p.x,enemyX248:v.x,enemyDir248:v.dir,ground248:p.y,events248:new Set(),phase248:'startup'});p.inv=Math.max(p.inv,p.act.total);if(d.dog&&N.Companion126.available(g))N.Companion126.cancel(g);if(p.type==='forest'){p.act.forest125=true;p.act.kind125='counter248';p.act.dir125=a.dir248;p.act.groundY=a.ground248;}p.counterHold248=null;g.counterDebug248.phase=d.label;g.counterDebug248.confirmation=special?'special':'attack';g.event('counterSuccess');}
function eventHit(g,a,damage,injury,last){
 const p=g.player,e=a.victim;
 e.inv=0;e.guarding=0;e.blocking=false;
 const hit=g.damage(e,damage,a.dir248,false,{attacker:p,force:true,grab:true,ground:!!e.down,deferDefeat97:true,counter248:true});
 e.hitFlash=.15;e.stun=Math.max(e.stun,.16);
 if(injury){
  if(p.type==='niko'){
   if(hit)N.Niko185.rollCounterInjury(g,e,injury,nikoInjuryChance[heavy(e)?'heavy':'regular']);
  }else N.Niko185.apply(g,e,[{key:injury,seconds:injury==='arm'?12:10}]);
 }
 if(a.definition248.electric)N.Orion205.shock(g,e,a,'counter248');
 if(last){a.landed248=true;g.event('powerSlam');}else g.event('powerHit');
}
function advance(g,p,a,dt=1/60){if(a.name==='counterMove248'&&adapters[p.type]?.advance)return adapters[p.type].advance(g,p,a,dt);const v=a.victim;if(!v||!g.enemies.includes(v)||p.hp<=0){clear(g,a);p.act=null;return;}const f=a.t*60;if(a.name==='counterHold248'){v.act=null;v.heldBy=p;v.x=a.enemyX248;v.y=a.ground248;p.x=a.from248;p.y=a.ground248;p.walk=v.walk=0;p.dir=a.dir248;if(a.t+1e-6>=C.hold){breakHold(g,a,'RELEASED WITHOUT FOLLOW-UP');return;}if(a.auto248?a.t+1e-6>=C.autoBeat:a.t>=C.beat&&a.queued248)execute(g,a,!a.auto248&&a.queued248==='special');return;}
const d=a.definition248,last=d.events.at(-1)?.[0]??24;
if(d.nikoSnap)return advanceNikoSnap(g,p,a,v,f+1e-7);
if(d.nikoForward)return advanceNikoForward(g,p,a,v,f+1e-7);
if(d.nikoKick)return advanceNikoKick(g,p,a,v,f+1e-7);
if(d.nikoStomp)return advanceNikoStomp(g,p,a,v,f+1e-7);
const bodyweight=p.type==='broxton'&&a.kind248==='punch';a.phase248=f<12?'startup':f<=last+4?'active':'recovery';p.walk=0;p.running=false;p.y=a.ground248;p.dir=a.dir248;v.act=null;v.walk=0;v.heldBy=p;
const close=clamp(f/14,0,1),px=a.from248+(a.enemyX248-a.dir248*42-a.from248)*close;p.x=clamp(px,g.combatBounds.min,g.combatBounds.max);let x=p.x+a.dir248*44,z=0,angle=0;
if(d.behind||d.rear){const u=clamp((f-6)/24,0,1);p.x=clamp(a.from248+(a.enemyX248+a.dir248*38-a.from248)*u,g.combatBounds.min,g.combatBounds.max);x=a.enemyX248;}
if(d.lift){z=55*Math.sin(Math.PI*clamp((f-9)/(last-9),0,1));angle=f>last-10?Math.PI*.65*clamp((f-last+10)/10,0,1):0;}
if(d.vault)p.grappleZ=55*Math.sin(Math.PI*clamp((f-6)/(last-6),0,1));
if(d.rug){const u=clamp((f-13)/(last-13),0,1);x=p.x+a.dir248*Math.cos(u*Math.PI*3)*68;z=65*Math.abs(Math.sin(u*Math.PI*3));angle=Math.PI*.6*Math.sin(u*Math.PI*3);}
if(p.type==='reina'&&a.kind248==='punch'){const u=clamp((f-10)/25,0,1);x=p.x+a.dir248*(44-104*u);z=92*Math.sin(u*Math.PI);angle=-u*Math.PI*.8;}if(p.type==='broxton'&&a.kind248==='kick'){p.x=clamp(p.x+a.dir248*65*clamp((f-10)/18,0,1),g.combatBounds.min,g.combatBounds.max);x=p.x+a.dir248*44;}if(d.vault){const u=clamp((f-6)/(last-6),0,1);p.x=clamp(a.from248+(a.enemyX248+a.dir248*38-a.from248)*u,g.combatBounds.min,g.combatBounds.max);x=a.kind248==='punch'?a.enemyX248+a.dir248*102*clamp((f-last+14)/14,0,1):p.x+a.dir248*44;}if(p.type==='niko'&&a.kind248==='punch'&&f>=25){z=0;angle=Math.PI/2;}if(d.dog&&f>=20){p.x=clamp(px-65*clamp((f-20)/10,0,1),g.combatBounds.min,g.combatBounds.max);x=a.enemyX248;z=0;angle=Math.PI/2;}if(a.landed248){z=0;angle=Math.PI/2;x=d.dog?a.enemyX248:p.x+a.dir248*(bodyweight?44:d.rug?-68:p.type==='reina'&&a.kind248==='punch'?-64:64);}
if(p.type==='reina'&&a.special248){p.grappleZ=N.RisingBlade187.leap(f);a.sword187=N.RisingBlade187.sword(g,{t:a.t,dir187:a.dir248,heroY:a.ground248},f);if(f>=30){const u=clamp((f-30)/24,0,1);x=a.enemyX248+a.dir248*135*u;z=60*Math.sin(u*Math.PI);angle=.3*Math.sin(u*Math.PI);}}if(p.type==='niko'&&a.special248&&f>=5&&!a.cried248){a.cried248=true;g.event('nikoBattleCry186');}
v.x=clamp(x,g.combatBounds.min,g.combatBounds.max);v.y=a.ground248;v.dir=(d.rear||d.behind)?(a.enemyDir248??-a.dir248):-a.dir248;const grounded=d.rug?(f>=last||d.events.some(it=>Math.abs(f-it[0])<=1)):(p.type==='reina'&&a.special248?f>=54:a.landed248||bodyweight&&f+1e-7>=last||p.type==='broxton'&&a.kind248==='short'&&f>=26||p.type==='niko'&&a.kind248==='punch'&&f>=25||d.dog&&f>=20);v.groundedCounter248=!!grounded;v.pairVisual=grounded?{owner:p,action:a,cx:v.x,cy:v.y,pivot:0,angle:0,sourceDir:v.dir}:{owner:p,action:a,cx:v.x,cy:v.y-z-(65*Math.abs(Math.cos(angle))+24*Math.abs(Math.sin(angle)))*N.Forest125.scale(v),pivot:65,angle,sourceDir:v.dir};
if(d.steal&&f>=19&&!a.disarmed248){a.disarmed248=true;const w=W.steal(g,v,a.incoming248);if(w)W.equip(g,w);}if(d.break&&f>=19&&!a.disarmed248){a.disarmed248=true;const broken=W.steal(g,v,a.incoming248);W.destroy(g,broken,v.x,v.y,100);}
if(d.dog&&g.gunner125&&N.Companion126.available(g)&&!a.dogDisabled126&&f>=24&&f<65){N.Forest125.dogMove(g,v.x-a.dir248*28,a.ground248,dt,420);g.gunner125.dir=a.dir248;if(f>=47&&N.Forest125.dogNear(g,v))g.gunner125.state='bite';}
for(let n=0;n<d.events.length;n++){const it=d.events[n];if((bodyweight?f+1e-7:f)>=it[0]&&!a.events248.has(n)){a.events248.add(n);if(it[1]>0&&(!(d.dog&&n===3)||N.Companion126.available(g)&&!a.dogDisabled126&&N.Forest125.dogNear(g,v)))eventHit(g,a,it[1],it[2],n===d.events.length-1);if(d.dog&&n===1){N.Forest125.bolt(g,{dir125:a.dir248,groundY:a.ground248},{damage:0,target127:v,muzzle127:80,maxRange:120,z:24});}}}}
function finish(g,p,a){if(a.name==='counterMove248'&&adapters[p.type]?.finish)return adapters[p.type].finish(g,p,a);const d=a.definition248,v=a.victim;if(a.name==='counterHold248'){breakHold(g,a,'RELEASED WITHOUT FOLLOW-UP');return;}if(d.rear){const facing=v.dir;clear(g,a);v.dir=p.dir=facing;v.down=0;v.stun=0;p.act=null;g.acquireGrab(v,true,true);if(p.hold){p.hold.rear=true;p.hold.counter=false;p.hold.reinaCounter248=true;p.hold.counterUntil=0;p.hold.age=0;p.dir=v.dir;p.rearBonus248={victim:v,used:false};}return;}const facing=v.dir;
if(d.nikoSnap||d.nikoForward||d.nikoKick||d.nikoStomp){
 if(!a.nikoReleased248&&!a.snapLanded248)clear(g,a);
 p.cd=Math.max(p.cd,.12);g.counterDebug248.phase='COMPLETE';return;
}
clear(g,a);if(d.behind)v.dir=facing;if(d.events.length){g.knockDown(v,a.dir248,1.45,true);N.Grab223.markThrow(g,v,a);v.fallTo=v.fallFrom=v.x;}else if(d.behind){p.dir=-a.dir248;v.stun=Math.max(v.stun,.18);}p.cd=Math.max(p.cd,.12);g.counterDebug248.phase='COMPLETE';}
N.GrappleRecovery119.moves.add('counterHold248');N.GrappleRecovery119.moves.add('counterMove248');
const startOld=P.start;P.start=function(p,name,...args){const bonus=p===this.player&&p.hold?.reinaCounter248&&p.rearBonus248&&!p.rearBonus248.used?p.rearBonus248:null;const r=startOld.call(this,p,name,...args);if(bonus&&p.act&&name!=='gripSwitch'&&name!=='gripTransition124'){p.act.rearBonus248=bonus.victim;bonus.used=true;}return r;};
const holdOld=P.holdAction;P.holdAction=function(k,i={}){if(this.player.hold?.reinaCounter248){if(k==='jump')return false;if(k==='grab'){this.release(this.player);return true;}}return holdOld.call(this,k,i);};
const command=P.command;P.command=function(k,i={}){const p=this.player,a=p.act;if(k==='counter')return arm(this,i);if(p.counter248&&this.time<=p.counter248.until){if(['block','dodge','jump'].includes(k))p.counter248=null;else return false;}i={...i,counter:false};if(a?.counter248){if(a.name==='counterHold248')return confirm(this,k,i);return false;}if(p.type==='reina'&&k==='attack'&&i.down&&!p.jump&&!p.hold&&this.enemies.some(e=>e.hp>0&&e.down&&Math.abs(e.x-p.x)<130&&Math.abs(e.y-p.y)<28))return false;if(p.hold?.reinaCounter248){if(k==='jump')return false;if(k==='grab'){this.release(p);return true;}if(k==='attack'||k==='special'){const b=p.rearBonus248;if(b&&!b.used)b.actionPending=true;const r=command.call(this,k,i);if(p.act&&b?.actionPending){p.act.rearBonus248=b.victim;b.used=true;delete b.actionPending;}return r;}}return command.call(this,k,i);};
const attack=P.attackInput;P.attackInput=function(on,i={}){if(this.player.act?.counter248){this.player.physicalAttack=!!on;if(on)this.command('attack',i);return;}return attack.call(this,on,i);};
P.catchPunch=function(e,a=e.act){return capture(this,e,a);};
const damage=P.damage;P.damage=function(e,n,d,k,o={}){if(e===this.player&&!o.projectile102&&!o.projectile&&!o.firearm&&!o.hazard&&!o.grab&&!o.ground&&o.attacker&&capture(this,o.attacker,o.attacker.act))return false;if(e!==this.player&&this.player.act?.rearBonus248===e)n*=1.5;return damage.call(this,e,n,d,k,o);};
const advanceOld=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(a.counter248)return advance(this,p,a,dt);return advanceOld?.call(this,p,a,dt);};const hitOld=P.hitPlayerAttack;P.hitPlayerAttack=function(a){if(a.counter248)return;return hitOld.call(this,a);};const finishOld=P.finishHeroAction;P.finishHeroAction=function(p,a){if(a.counter248)return finish(this,p,a);return finishOld?.call(this,p,a);};
const ai=P.ai;P.ai=function(e,dt){if(e.heldBy?.act?.counter248)return;return ai.call(this,e,dt);};
const tick=P.tick;P.tick=function(dt,i={}){const p=this.player,a=p.act;if(p.counter248){p.dir=p.counter248.dir;p.walk=0;}const r=tick.call(this,dt,p.counter248?{...i,left:false,right:false,up:false,down:false,attack:false,run:false}:a?.counter248?{...i,block:false,run:false,attack:false}:i);if(p.counter248&&this.time>p.counter248.until){p.counter248=null;this.counterDebug248.phase='MISSED';}if(a?.counter248&&p.act!==a&&!p.act?.counter248&&(p.hold?.counter248||a.victim?.pairVisual?.action===a))clear(this,a);return r;};
const releaseOld=P.release;P.release=function(p,...args){const rear=!!p.hold?.reinaCounter248;const r=releaseOld.call(this,p,...args);if(rear)p.rearBonus248=null;return r;};
const reportOld=N.Audit135.report;N.Audit135.report=function(g){return{...reportOld(g),counter248:{...g.counterDebug248,armed:g.player.counter248,hold:g.player.act?.name==='counterHold248',phase:g.player.act?.phase248,selected:g.player.act?.definition248?.label},weapons248:{equipped:g.player.heldWeapon248,drops:(g.weaponDrops248||[]).filter(q=>q.zone===g.zone),projectiles:(g.thrownWeapons248||[]).map(q=>({weapon:q.w,x:q.x,y:q.y,age:q.age}))}};};
N.Counter248={nikoSnapPose,nikoForwardPose,nikoKickPose,nikoStompPose,beginHold,breakHold,debit,windowFrames,adapters,canSpecial,confirm,config:C,moves,heavy,kind,allowed,free,arm,capture,execute,advance,finish,clear};})(typeof window!=='undefined'?window:globalThis);
