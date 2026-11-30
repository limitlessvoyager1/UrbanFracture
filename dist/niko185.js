
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,F=N.Forest125,{clamp}=N;
const C={hp:110,walk:175,run:245,air:235,apex:115,combo:[3,3,4,6],comboFrames:[20,22,30,50],comboHit:[7,8,11,22],comboActive:[3,3,3,3],comboLink:[16,17,22,null],grab:[4,4,6],retaliation:{window:1.2,multiplier:1.12},groundCooldown:7,resistance:{standard:[1,1],strong:[.65,.75],mini:[.45,.60],boss:[.30,.40]},injury:{arm:{seconds:12},leg:{seconds:10},concussion:{seconds:8}},moves:{throat:{frames:78,impact:37,recover:58,damage:14,status:[['concussion',.35]]},armbar:{frames:100,impact:44,recover:78,damage:12,status:[['arm',.65]]},rearLeg:{frames:85,impact:44,recover:65,damage:14,status:[['leg',.50],['concussion',.18]]},reverse:{frames:91,impact:43,recover:70,damage:15,status:[['concussion',.60]]},ground:{frames:70,impact:32,recover:50,damage:7,status:[['leg',.70]]},special:{frames:132,impact:67,recover:110,damage:18,status:[['arm',.85],['leg',.85]]},mount:{frames:240,impact:18,recover:220,damage:8,status:[]}}};
N.HEROES.niko={name:'Niko',hp:C.hp,walk:C.walk,run:C.run,air:C.air,apex:C.apex};Object.assign(N.Charge130.config.colors,{niko:'#8fd6ff'});Object.assign(N.Charge130.config.names,{niko:'THUNDER PALMS'});Object.assign(N.Charge130.config.walk,{niko:0});
const mix=(a,b,u)=>a+(b-a)*u,ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},kick=a=>/kick|knee|sweep|roundhouse|leg|cannon/i.test(a?.name||''),ranged=a=>/gunFire|taserShot|taserProbe|flask|knifeThrow/i.test(a?.name||'');
function locked(g){return !g.playing||g.player.hp<=0||g.transition||g.destination183||g.uptownFade||g.finScene||g.alleyIntro||g.bossEnding||g.levelClear||g.uptownEnd||N.Lab149?.cinematic(g)||N.Sterling152?.locked(g);}
function category(e){if(['boss','gangster'].includes(e.type)||e.boss185)return'boss';if(['bouncer','security','dorian'].includes(e.type)||e.dirk182||e.miniBoss185)return'mini';if(['enforcer','flint'].includes(e.type)||e.strong185)return'strong';return'standard';}
function liveStatus(g,e,key){return e?.injuries185?.[key]?.until>g.time;}
function random(g){if(!g.nikoRandom185){let v=root.UrbanEnvironment156?.hash((g.environment156?.seed??185)+'|niko-injuries')||185;g.nikoRandom185={next(){v^=v<<13;v^=v>>>17;v^=v<<5;return(v>>>0)/4294967296}};}return g.nikoRandom185.next();}
function statusAllowed(g,e){return e&&e.hp>0&&!e.dormant&&!e.fleeing&&!g.bossProtected(e)&&!e.act?.unbreakable&&!e.act?.unblockableCinematic&&!e.act?.cinematic&&!e.entry&&!e.liftEntry;}
function rollInjury(g,e,key,chance){
 if(liveStatus(g,e,key))return false;
 // Expired entries record which injuries have already landed on this actor.
 const previouslyApplied=e.injuries185?.[key]!==undefined;
 return random(g)<(previouslyApplied?chance/2:chance);
}
function rolls(g,e,statuses){if(!statusAllowed(g,e))return[];const [chance,duration]=C.resistance[category(e)],out=[];for(const[key,p]of statuses){if(rollInjury(g,e,key,p*chance))out.push({key,seconds:C.injury[key].seconds*duration});}return out;}
function apply(g,e,items){if(!e||e.hp<=0)return;for(const it of items){if(liveStatus(g,e,it.key))continue;e.injuries185??={};e.injuries185[it.key]={until:g.time+it.seconds,next:g.time+1.25,pulseUntil:0};g.event('nikoInjury185',{enemy:e.id,character:e.type,status:it.key,duration:it.seconds});g.fx(e.x,e.y-155,it.label||({arm:'ARM INJURY',leg:'LEG INJURY',concussion:'CONCUSSION'})[it.key],'#ffd38b');}}
function rollCounterInjury(g,e,key,chance){
 if(!statusAllowed(g,e)||!rollInjury(g,e,key,chance))return;
 const label={arm:'ARM BREAK',leg:'LEG BREAK',concussion:'CONCUSSION'}[key];
 apply(g,e,[{key,seconds:C.injury[key].seconds,label}]);
}
function activePair(g){const a=g.player.act;return a?.niko185&&a.pair185&&g.nikoPair185===a&&!a.cleaned185&&g.enemies.includes(a.victim);}
function protectedPair(g){const a=g.player.act;if(!activePair(g)||!a.committed185)return false;return a.t*60>=a.protectFrom185&&a.t*60<a.recover185;}
function pairEligible(g,e,ground=false){if(!e||e.hp<=0||e.dormant||e.fleeing||e.heldBy||e.flight||e.entry||e.entering||e.liftEntry||e.grappleSession119?.active||e.forestLock125||e.maulOwner175||e.grappleOwner177||g.bossProtected(e)||e.wakeInv>0||e.groundProtected185||e.act?.unbreakable||e.act?.cinematic)return false;if(ground)return e.down>0&&e.downAge>=.32&&e.downAge<e.downTotal-.42&&g.time>=(e.nikoGroundAt185||0)&&(category(e)!=='boss'||e.allowGround185===true);if(e.down||e.grabImmune>0||g.time<(e.grabReady169||0))return false;if(['enforcer','bouncer'].includes(e.type)&&e.hp>e.maxHp*.4)return false;if(e.type==='security'&&e.hp>=e.maxHp*.75)return false;return !e.act;}
function retaliation(g,a){if(g.player.retaliation185?.until>g.time){a.retaliation185=C.retaliation.multiplier;g.player.retaliation185=null;g.event('nikoRetaliate185');}else a.retaliation185=1;}
function begin(g,kind,frames,opts={}){const p=g.player;g.start(p,opts.victim?'nikoPair185':'niko185',frames/60,999,{niko185:true,kind185:kind,fromX:p.x,groundY:p.y,dir185:p.dir,dir125:p.dir,events185:new Set(),...opts});const a=p.act;if(!a?.niko185)return null;if(opts.retaliation185)a.retaliation185=opts.retaliation185;else if(!['sidestep','parry'].includes(kind))retaliation(g,a);p.walk=0;p.running=false;g.buffer=null;p.holdBuffer=null;p.nikoPose185=null;if(a.victim){a.pair185=true;a.vx=a.victim.x;a.vdir=a.victim.dir;a.vy=a.victim.y;a.victim.forestLock125=a;g.nikoPair185=a;}return a;}
function floor(g,a){F.floor(g,a,a.victim.x);a.victim.nikoFloor185=a;}
function detach(g,a){if(g.player.hold?.victim===a.victim)g.release(g.player);if(a.victim.heldBy===g.player)a.victim.heldBy=null;}
function clean(g,a,interrupted=false){if(!a?.pair185||a.cleaned185)return;a.cleaned185=true;const v=a.victim,p=g.player,keep=a.kind185==='grabCombo'&&a.combo185<3&&!interrupted&&v?.hp>0&&!a.grounded125;if(!keep)detach(g,a);if(v){if(v.forestLock125===a)v.forestLock125=null;v.pairVisual=null;v.grappleZ=v.grappleAngle=v.grapplePivot=0;v.nikoFloor185=null;F.settle(g,v,a.dir185);if(!keep&&g.enemies.includes(v)&&(a.grounded125||a.committed185)){floor(g,a);v.forestLock125=null;v.nikoFloor185=null;v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.35);}if(!keep&&v.heldBy===p)v.heldBy=null;}
if(a.others185)for(const e of a.others185){if(e===v)continue;if(e.forestLock125===a)e.forestLock125=null;e.pairVisual=null;e.grappleZ=0;F.settle(g,e,a.dir185);if(e.hp>0&&a.committed185)g.knockDown(e,-Math.sign(e.x-p.x),1.3,true);}
if(g.nikoPair185===a)g.nikoPair185=null;p.nikoPose185=null;p.grappleZ=0;if(interrupted&&a.grappleSession119)N.GrappleRecovery119.end(g,a.grappleSession119,true);}
function hit(g,a,e,amount,key,{statuses=[],knock=false,ground=false,paired=false,airborne=false,statusLabel}={}){if(!e||e.hp<=0||!g.enemies.includes(e)||e.dormant||g.bossProtected(e))return false;if(a.events185.has(key))return false;a.events185.add(key);const pending=rolls(g,e,statuses),base=amount*(a.retaliation185||1),bonus=pending.length?Math.min(a.bonusCap185??amount*.25,Math.max(0,(a.bonusCap185??amount*.25)-(a.bonusPaid185||0))):0;const oldFlash=e.blockFlash||0;
if(paired)e.inv=0;const ok=g.damage(e,base+bonus,a.dir185,knock&&!paired,{attacker:g.player,action169:a,damageEvent169:key,airborne,...(paired?{force:true,grab:true,hypeArmor:true,ground:ground||!!e.down,deferDefeat97:true}:{} )});if(ok){a.connected185=true;a.bonusPaid185=(a.bonusPaid185||0)+bonus;if(statusLabel)for(const item of pending)item.label=statusLabel;apply(g,e,pending);g.event('nikoImpact185',{kind:a.kind185,contact:key});if(paired){e.forestLock125=a;e.act=null;e.walk=0;}}else if((e.blockFlash||0)>oldFlash)a.connected185=true;return ok;}
const kneeBlitz={travel:42,contact:13,land:22,total:24,stun:18/60,damage:11};
const blitzSpecials={
 uppercut:{energy:'standard',frames:33,contact:12,damage:32,travel:74,down:2.10},
 throw:{energy:'powerful',frames:42,contact:22,damage:26,down:1.80,hop:18}
};
function blitzTarget(g,e){
 return e.hp>0&&g.enemies.includes(e)&&!e.dormant&&!e.fleeing&&!e.down&&!e.flight&&!e.jump
   &&!e.entry&&!e.entering&&!e.liftEntry&&!e.heldBy&&!e.grappleSession119?.active
   &&!e.forestLock125&&!e.maulOwner175&&!e.grappleOwner177&&!e.wakeInv&&!g.bossProtected(e);
}
function blitzWindow(g){
 const p=g.player,w=p.nikoBlitzWindow;
 if(!w)return null;
 const e=w.target,dx=(e.x-p.x)*w.knee.dir185;
 if(p.type!=='niko'||locked(g)||p.stun||p.down||p.flight||p.hold||p.heldBy||p.shock||p.guardBreak
   ||g.time>=w.until||!e.stun||!blitzTarget(g,e)||dx<8||dx>84||Math.abs(e.y-p.y)>22
   ||(p.act&&p.act!==w.knee)||(!p.act&&!w.landed)){
  delete p.nikoBlitzWindow;
  return null;
 }
 return w;
}
function startBlitzSpecial(g,w,kind){
 const p=g.player,e=w.target,move=blitzSpecials[kind],energy=N.Energy316;
 const name=kind==='throw'?'nikoBlitzThrow':'nikoBlitzUppercut';
 if(!energy||p.defense<energy.quote(g,move.energy,name).cost){
  g.fx(p.x,p.y-112,'INSUFFICIENT ENERGY','#ffb28b');
  return false;
 }
 if(kind==='throw'&&e.grabImmune>0)return false;
 p.dir=w.knee.dir185;
 g.cancelCharge();
 const a=begin(g,name,move.frames,{
  dir185:p.dir,blitzTarget:e,blitzFrom:e.x,blitzMove:move,
  energyClass316:'SPECIAL',...(kind==='throw'?{victim:e}:{}),
 });
 if(!a)return false;
 energy.pay(g,move.energy,name);
 delete p.nikoBlitzWindow;
 if(kind==='throw'){e.heldBy=p;e.act=null;e.walk=0;}
 else e.stun=Math.max(e.stun,(move.contact+1)/60);
 g.event('nikoBlitzFollowUp',{enemy:e.id,kind});
 return true;
}
function blitzInput(g,key,i={}){
 if(key!=='special')return undefined;
 const p=g.player,w=blitzWindow(g);
 if(!w)return p.act?.kind185==='kneeBlitz'?false:undefined;
 const dx=(i.right?1:0)-(i.left?1:0);
 if((dx&&dx!==w.knee.dir185)||i.up||i.down)return false;
 if(w.queued)return true;
 const kind=dx?'throw':'uppercut';
 if(p.act===w.knee){w.queued=kind;return true;}
 if(p.cd>0)return false;
 return startBlitzSpecial(g,w,kind);
}
function clearKneeProtection538(g,p){
 const q=p.kneeProtection538;
 if(!q||p.act===q.action&&q.action.t*60<22)return;
 const remaining=Math.max(0,q.until-g.time);
 if(p.inv<=remaining+1e-6)p.inv=Math.max(0,q.priorUntil-g.time);
 delete p.kneeProtection538;
}
function advanceKneeBlitz(g,p,a,f){
 const m=kneeBlitz,dir=a.dir185,progress=ease((f-4)/(m.contact-4));
 if(a.travel185==null){
  const gap=Math.min(...g.enemies.filter(e=>blitzTarget(g,e)&&Math.abs(e.y-p.y)<=19)
   .map(e=>(e.x-p.x)*dir).filter(dx=>dx>=8));
  a.travel185=clamp(gap-34,0,m.travel);
 }
 if(f+1e-7>=m.total)a.total=Math.min(a.total,a.t);
 p.x=clamp(a.fromX+dir*a.travel185*progress,g.combatBounds.min,g.combatBounds.max);
 p.y=a.groundY;
 a.kneeHeight185=22*Math.sin(Math.PI*clamp((f-4)/(m.land-4),0,1));
 p.nikoPose185=f<7?{sheet:3,index:0}:f<m.land?{sheet:3,index:1}:{sheet:0,index:0};
 // The ordinary invulnerability timer also protects native enemy captures.
 // Own only this action's remaining airborne interval; preserve prior grants.
 if(f+1e-7>=7&&f<m.land-1e-7){
  const until=g.time+(m.land-f)/60;
  if(!p.kneeProtection538)p.kneeProtection538={action:a,until,priorUntil:g.time+Math.max(0,p.inv||0)};
  p.inv=Math.max(p.inv||0,until-g.time);
 }else clearKneeProtection538(g,p);
 // Keep sampling the authored knee contact window until one actual attempt.
 // An initially empty lane must not consume the whole active move.
 if(f+1e-7>=m.contact&&f<m.contact+6-1e-7&&!a.kneeAttempt538){
  const e=g.enemies.filter(e=>blitzTarget(g,e)&&!e.inv&&strikeTarget(g,a,e,52,19))
   .sort((l,r)=>Math.abs(l.x-p.x)-Math.abs(r.x-p.x))[0];
  if(!e)return;
  a.kneeAttempt538=true;
  const hp=e.hp;
  if(!hit(g,a,e,m.damage,'knee-blitz')||e.hp>=hp||!blitzTarget(g,e)||e.act)return;
  e.stun=Math.max(e.stun,m.stun);
  e.walk=0;
  p.nikoBlitzWindow={knee:a,target:e,until:g.time+m.stun};
 }
}
function advanceBlitzSpecial(g,p,a,f){
 const dir=a.dir185,e=a.blitzTarget,m=a.blitzMove,throwing=a.kind185==='nikoBlitzThrow';
 if(throwing){
  if(!a.cleaned185&&(!g.enemies.includes(e)||e.hp<=0||e.heldBy!==p||g.bossProtected(e)||locked(g))){
   clean(g,a,true);p.act=null;return;
  }
  p.nikoPose185=f<7?{sheet:3,index:3}:f<15?{sheet:3,index:4}:f<31?{sheet:3,index:5}:{sheet:0,index:0};
  if(a.cleaned185){
   if(a.blitzHopFrom!==undefined&&f>=26){
    const u=clamp((f-26)/12,0,1);
    p.x=mix(a.blitzHopFrom,a.blitzHopTo,ease(u));
    a.blitzHeight185=9*Math.sin(Math.PI*u);
    p.nikoPose185=u<1?{sheet:4,index:4}:{sheet:0,index:0};
   }
   return;
  }
  const reach=clamp((a.blitzFrom-a.fromX)*dir-53,0,22);
  p.x=clamp(a.fromX+dir*reach*ease(f/7),g.combatBounds.min,g.combatBounds.max);
  const near=p.x+dir*45;
  const pulled=near-dir*10;
  const drop=p.x+dir*46;
  e.x=clamp(f<7?mix(a.blitzFrom,near,ease(f/7)):f<15?mix(near,pulled,ease((f-7)/6))
    :mix(pulled,drop,ease((f-15)/7)),g.combatBounds.min,g.combatBounds.max);
  e.y=a.groundY;
  const descent=clamp((f-15)/7,0,1);
  const tilt=f<15?-.19*ease((f-7)/6):mix(-.19,Math.PI/2,descent);
  const pivot=72*F.scale(e);
  e.pairVisual={owner:p,action:a,cx:e.x,cy:e.y-mix(pivot,pivot*.20,descent),
   angle:tilt*dir,pivot:72,sourceDir:a.vdir,groundY:e.y};
  once(a,'blitzThrowImpact',m.contact,()=>{
   const connected=hit(g,a,e,m.damage,'blitz-throw',{paired:true});
   clean(g,a);
   if(connected){
    e.x=e.prevX=clamp(drop,g.combatBounds.min,g.combatBounds.max);
    g.knockDown(e,dir,m.down,true);
    a.blitzHopFrom=p.x;
    a.blitzHopTo=clamp(p.x-dir*m.hop,g.combatBounds.min,g.combatBounds.max);
    e.grabImmune=Math.max(e.grabImmune||0,1.5);
   }
   p.nikoPose185={sheet:3,index:5};
  });
  return;
 }
 const reach=clamp((a.blitzFrom-a.fromX)*dir-40,0,27);
 p.x=clamp(a.fromX+dir*reach*ease(f/m.contact),g.combatBounds.min,g.combatBounds.max);
 p.nikoPose185=f<23?{sheet:4,index:f<5?0:f<m.contact-1e-7?1:f<15?2:3}:{sheet:0,index:0};
 once(a,'blitzUpperImpact',m.contact,()=>{
  if(!blitzTarget(g,e)||!strikeTarget(g,a,e,66,22)||!hit(g,a,e,m.damage,'blitz-uppercut'))return;
  e.stun=0;e.act=null;e.jump=0;e.walk=0;
  e.fall287={at:g.time,sourceDir:e.dir,back:true,landed:false};
  e.flight={style:'nikoBlitzUppercut',bornAt:g.time,t:0,total:.30,arc:34,from:e.x,
   to:clamp(e.x+dir*m.travel,g.combatBounds.min,g.combatBounds.max),hits:new Set(),collateral:0};
  uppercutLandings.set(e,e.flight);
 });
}
const uppercutLandings=new WeakMap();
const knockDown=P.knockDown;
P.knockDown=function(e,dir,duration,grounded){
 const flight=uppercutLandings.get(e);
 const thrown=dashThrowLandings.get(e);
 if(thrown){
  dashThrowLandings.delete(e);
  if(!e.flight&&grounded&&thrown.t+1e-7>=thrown.total)duration=(duration??1.45)+dashThrow.wakeDelay;
 }
 if(flight){
  uppercutLandings.delete(e);
  if(!e.flight&&grounded&&flight.t>=flight.total)duration=blitzSpecials.uppercut.down;
 }
 return knockDown.call(this,e,dir,duration,grounded);
};
const dashThrow={frames:52,dashFrom:9,dashTo:29,travel:135,reach:68,pull:12,windup:12,damage:10,wakeDelay:1};
function startDashThrow(g){
 const p=g.player,energy=N.Energy316,name='nikoDashThrow';
 if(energy?!energy.can(g,'powerful',name):p.hp<=16)return false;
 g.cancelCharge();
 const a=begin(g,'dashThrow',dashThrow.frames,{energyClass316:'SPECIAL',retaliation185:1});
 if(!a)return false;
 if(energy)energy.pay(g,'powerful',name);
 else p.hp-=16;
 p.specialCd=1.5;
 return true;
}
function dashThrowBounds(g){
 const view=g.bounds,arena=g.combatBounds;
 return {min:Math.max(view.min,arena.min),max:Math.min(view.max,arena.max)};
}
function advanceDashThrow(g,p,a,f){
 const m=dashThrow,dir=a.dir185,{min,max}=dashThrowBounds(g);
 p.y=a.groundY;
 if(a.cleaned185){
  p.nikoPose185=f<a.release185+6?{sheet:2,index:6}:{sheet:0,index:0};
  return;
 }
 if(!a.victim){
  p.nikoPose185={sheet:0,index:f<m.dashFrom?8:f<m.dashTo?10:0};
  if(f>m.dashTo+1e-7)return;
  p.x=clamp(a.fromX+dir*m.travel*ease((f-m.dashFrom)/(m.dashTo-m.dashFrom)),min,max);
  if(f+1e-7<m.dashFrom+2)return;
  const e=g.enemies.filter(e=>e.x>=min&&e.x<=max&&!e.grabImmune
    &&blitzTarget(g,e)&&strikeTarget(g,a,e,m.reach,24)
    &&!N.Grab223?.highHP(e,g)&&(!N.Grab223||N.Grab223.targetAllowed(g,e,{special:true,report:false})))
   .sort((left,right)=>(left.x-right.x)*dir)[0];
  if(!e)return;
  Object.assign(a,{victim:e,pair185:true,vx:e.x,vy:e.y,vdir:e.dir,release185:f+m.windup});
  g.nikoPair185=a;
  e.heldBy=p;e.forestLock125=a;e.act=null;e.walk=0;
  g.event('nikoDashThrowGrab',{enemy:e.id});
 }
 const e=a.victim;
 if(!g.enemies.includes(e)||e.hp<=0||e.heldBy!==p||g.bossProtected(e)||locked(g)){
  clean(g,a,true);p.act=null;return;
 }
 const age=f-(a.release185-m.windup);
 const pull=ease((age-3)/6),near=clamp(p.x+dir*43,min,max);
 e.x=clamp(mix(a.vx,near,ease(age/3))-dir*m.pull*pull,min,max);
 e.y=a.groundY;
 const pivot=72*F.scale(e);
 e.pairVisual={owner:p,action:a,cx:e.x,cy:e.y-pivot,angle:-.15*dir*pull,pivot:72,sourceDir:a.vdir,groundY:e.y};
 p.nikoPose185={sheet:3,index:age<3?3:4};
 once(a,'dashThrowRelease',a.release185,()=>{
  const connected=hit(g,a,e,m.damage,'dash-throw',{paired:true});
  clean(g,a);
  if(!connected)return;
  e.x=e.prevX=clamp(e.x,min,max);
  const to=dir>0?max:min;
  const total=clamp(Math.abs(to-e.x)/1100,.28,.58);
  const flight={style:'nikoDashThrow',bornAt:g.time,t:0,total,arc:45,startZ:14,
   from:e.x,to,hits:new Set(),collateral:0};
  e.stun=0;e.act=null;e.jump=0;e.walk=0;e.down=e.downAge=e.downTotal=0;e.flight=flight;
  e.fall287={at:g.time,sourceDir:a.vdir,back:true,landed:false};
  dashThrowLandings.set(e,flight);
  g.event('nikoDashThrowRelease',{enemy:e.id,from:flight.from,to});
  p.nikoPose185={sheet:2,index:6};
 });
}
const dashThrowLandings=new WeakMap();
function groundTarget(g){const p=g.player;return g.enemies.filter(e=>pairEligible(g,e,true)&&Math.abs(e.x-p.x)<85&&Math.abs(e.y-p.y)<23).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];}
function beginPair(g,kind,v,extra={}){const p=g.player,d=C.moves[kind];if(locked(g)||p.type!=='niko'||!v||p.act||p.cd>0||p.stun||p.down||p.heldBy||p.sticky166||p.jump&&kind!=='mount')return false;if(kind==='ground'&&!pairEligible(g,v,true))return false;if(kind!=='ground'&&kind!=='mount'&&p.hold?.victim!==v)return false;if(kind==='mount'&&!pairEligible(g,v))return false;if(g.bossProtected(v)||v.dormant)return false;if(kind==='special'&&((globalThis.NeonCombat?.Energy316?!N.Energy316.can(g,'grab','nikoPair185.special'):p.hp<=18)||p.specialCd>0))return false;const a=begin(g,kind,d.frames,{victim:v,recover185:d.recover,protectFrom185:10,committed185:true,bonusCap185:d.damage*.25,...extra});if(!a)return false;v.act=null;v.walk=0;if(kind==='mount'){a.startZ185=Math.max(0,Math.sin(p.jump/.68*Math.PI)*(p.jumpApex||100));p.jump=0;a.committed185=false;a.pinLimit191=v.type==='boss'?.75:v.type==='bouncer'?.9:v.type==='enforcer'?1.1:['biker','cop'].includes(v.type)?1.5:2.2;a.pinBreak191=v.type==='enforcer'&&random(g)<.30;const gc=N.CombatQuality169.config;v.grabs169=(v.grabs169||[]).filter(t=>g.time-t<=gc.repeatWindow);v.grabs169.push(g.time);if(v.grabs169.length>=gc.repeatCount)v.repeatProtection169=true;}if(kind==='ground')v.nikoGroundAt185=g.time+C.groundCooldown;if(kind==='special'){(globalThis.NeonCombat?.Energy316?N.Energy316.pay(g,'grab','nikoPair185.special'):(p.hp-=18));p.specialCd=1.3;}p.inv=0;return true;}
N.GrappleRecovery119.moves.add('nikoPair185');
const strikeNames=['lead-palm','rear-palm','gut-kick','heel-drop'];
const strikeDepth=14;
function strikeTarget(g,a,e,reach,lane=strikeDepth){
 const dx=(e.x-g.player.x)*a.dir185;
 return dx>=12&&Math.abs(e.y-g.player.y)<=lane&&!e.jump&&!e.inv&&!e.wakeInv&&!e.grappleSession119?.active
   &&!g.bossProtected(e)&&(N.Plane304?N.Plane304.nikoCandidate(g,a,e,reach):e.hp>0&&!e.down&&!e.dormant&&!e.flight&&!e.heldBy&&dx<=reach);
}
function combo(g,n){
 const p=g.player;
 const previous=n>1?p.chain185?.target:null;
 const a=begin(g,'combo',C.comboFrames[n-1],{combo185:n,damage:C.combo[n-1],reach:84,hitFrame185:C.comboHit[n-1],activeFrames185:C.comboActive[n-1],linkFrame185:C.comboLink[n-1],comboTarget185:previous});
 if(!a)return false;
 p.lastAttack=g.time;p.combo=n;
 return true;
}
function comboImpact(g,p,a){
 const n=a.combo185;
 const target=n===1?g.enemies.filter(e=>strikeTarget(g,a,e,a.reach))
   .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0]:a.comboTarget185;
 if(!target||!g.enemies.includes(target)||!strikeTarget(g,a,target,a.reach))return;
 const before=target.hp, incoming=target.act;
 const key=strikeNames[n-1];
 if(!hit(g,a,target,a.damage,key,{knock:n===4})||target.hp>=before){
   a.connected185=false;
   return;
 }
 a.comboTarget185=target;
 a.contact185={target,kind:key,until:g.time+.047};
 if(target.hp>0&&!target.down&&incoming&&target.act===incoming)return;
 if(n===4&&target.down){
   target.fallFrom=target.fallTo=target.x;
   if(target.fall287)target.fall287.back=false;
   target.nikoReact185={kind:key,at:g.time,until:g.time+target.down,dir:a.dir185,serial:target.knockSerial};
 }else if(target.hp>0&&!target.down){
   const duration=n===3?.58:.19;
   target.stun=Math.max(target.stun,duration);
   target.nikoReact185={kind:key,at:g.time,until:g.time+duration,dir:a.dir185};
 }
}
function palmsImpact(g,p,a){
 const targets=g.enemies.filter(e=>strikeTarget(g,a,e,120,23))
   .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x));
 for(const target of targets.slice(0,2)){
   const incoming=target.act;
   if(!hit(g,a,target,18,'palms-'+target.id)||target.hp<=0||target.down||target.flight||incoming&&target.act===incoming)continue;
   a.contact185??={target,kind:'palms',until:g.time+.045};
   target.stun=Math.max(target.stun,.34);
   target.nikoReact185={kind:'palms',at:g.time,until:g.time+.34,dir:a.dir185};
   target.nikoPush185={at:g.time,until:g.time+.30,from:target.x,
     to:clamp(target.x+a.dir185*145,g.combatBounds.min,g.combatBounds.max),targetHp:target.hp};
 }
}
function grabCombo(g){const p=g.player,h=p.hold,v=h?.victim;if(!h||h.counter||p.act||p.cd>0||p.stun||v.hp<=0||v.down||v.flight)return false;const n=(h.nikoStrikes185||0)+1,a=begin(g,'grabCombo',[23,25,34][n-1],{victim:v,combo185:n,recover185:[17,18,25][n-1],protectFrom185:6,committed185:n===3,bonusCap185:0});if(!a)return false;h.idle=0;p.inv=0;return true;}
function launch(g,a,e,travel,collateral=2){if(e.hp<=0||e.flight)return;g.launch(e,a.dir185,0,collateral,'palm');if(e.flight){e.flight.from=e.x;e.flight.to=clamp(e.x+a.dir185*travel,g.combatBounds.min+12,g.combatBounds.max-12);e.flight.total=.45;e.flight.niko185=true;}}
function melee(g,a,damage,key,{reach=90,knock=false,limit=1,airborne=false}={}){const p=g.player,list=g.enemies.filter(e=>N.Plane304?N.Plane304.nikoCandidate(g,a,e,reach):e.hp>0&&!e.down&&!e.flight&&!e.heldBy&&!e.dormant&&!e.fleeing&&Math.abs(e.y-p.y)<24&&(e.x-p.x)*a.dir185>=-6&&(e.x-p.x)*a.dir185<=reach+(e.sterlingBoss195?22:0)).sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x));for(const e of list.slice(0,limit)){if(hit(g,a,e,damage,key+e.id,{knock:false,airborne})){if(knock)launch(g,a,e,a.kind185==='palms'?150:55,2);else if(!e.down&&!e.act)e.stun=Math.max(e.stun,N.Street209?.armorless(e)?.5:.20);}}}
function once(a,key,frame,fn){if(a.t*60+1e-7>=frame&&!a.events185.has('cue:'+key)){a.events185.add('cue:'+key);fn();}}
const reset=P.reset;P.reset=function(...args){if(this.nikoPair185)clean(this,this.nikoPair185,true);const r=reset.apply(this,args);this.nikoRandom185=null;this.nikoPair185=null;if(this.selectedHero==='niko'){const p=this.player,s=N.HEROES.niko;Object.assign(p,{type:'niko',name:s.name,hp:s.hp,maxHp:s.hp,walkSpeed:s.walk,runSpeed:s.run,airSpeed:s.air,jumpApex:s.apex,retaliation185:null,chain185:null,nikoPose185:null});this.gunner125=null;}return r;};
const select=P.selectHero;P.selectHero=function(key){if(key!=='niko')return select.call(this,key);this.selectedHero=key;this.reset(this.zone||0);return true;};
function manualReady(g,e,a){if(N.NikoCounters186)return !!g.player.counterReady186&&N.NikoCounters186.eligible(g,e,a,true);const p=g.player,n=a?.name||'',weapon=!!e.weapon&&!kick(a);return !locked(g)&&p.type==='niko'&&p.hp>0&&!p.blocking&&!g.input.block&&!p.guardBreak&&!p.jump&&!p.down&&!p.stun&&!p.act&&!p.hold&&!p.heldBy&&g.time<=p.catchUntil&&p.parryCd<=0&&statusAllowed(g,e)&&Math.abs(e.x-p.x)<(weapon?180:150)&&Math.abs(e.y-p.y)<30&&(e.x-p.x)*p.dir>=0&&!ranged(a)&&!a?.antiAir&&!a?.unblockableCinematic&&!a?.unbreakable&&(!['boss','strong','mini'].includes(category(e))||e.hp<=e.maxHp*.50)&&(/hook|punch|combo|oneTwo|kick|uppercut|knife|bat|pipe|chain|frontKick|roundhouse|pistolWhip|otisBaton/i.test(n))&&!/slash|sweep|flintHeavy/i.test(n);}
function counter(g,e,a){if(N.NikoCounters186)return N.NikoCounters186.intercept(g,e,a);const p=g.player;if(!manualReady(g,e,a))return false;const cost=g.counterCost(e,a),needed=Math.max(0,cost-(p.counterPaid||0));if(p.defense<needed)return false;g.spendDefense(needed);p.counterPaid=0;p.catchUntil=-1;p.parryCd=.85;p.counterCd=.95;p.counterCue=.6;g.focusEnemy(e);e.act=null;e.stun=Math.max(e.stun,.35);e.cd=Math.max(e.cd,.45);g.event('parry');if(root.Niko185?.manualCounterResolver){return root.Niko185.manualCounterResolver(g,e,a)!==false;}g.event('nikoCounterReserved185',{enemy:e.id,kind:kick(a)?'kick':e.weapon?'weapon':'punch'});g.start(p,'niko185',.30,999,{niko185:true,kind185:'parry',fromX:p.x,groundY:p.y,dir185:p.dir,events185:new Set()});return true;}
const caught=P.catchPunch;P.catchPunch=function(e,a=e.act){return this.player.type==='niko'?counter(this,e,a):caught.call(this,e,a)};
const command=P.command;P.command=function(key,i={}){const p=this.player;
if(p.type!=='niko')return command.call(this,key,i);
if(locked(this))return false;p.idle185=0;if(p.sticky166||p.heldBy||p.down||p.shock||p.guardBreak)return command.call(this,key,i);const counterInput=N.NikoCounters186?.input(this,key,i);if(counterInput!==undefined)return counterInput;if(p.act?.niko185){if(key==='attack'&&p.act.kind185==='combo'&&p.act.combo185<4)p.act.queued185=true;return false;}if(p.act)return command.call(this,key,i);
if(p.hold)return this.holdAction(key,i);if(key==='counter'){if(p.blocking||i.block||this.input.block||p.jump||p.stun||p.cd>0||p.counterCd>0||p.parryCd>0||p.defense<10)return false;this.cancelCharge();this.spendDefense(10);p.counterPaid=10;p.counterFacing=p.dir;p.counterChoice=((i.right?1:0)-(i.left?1:0))*p.dir;p.catchUntil=this.time+7/60;p.counterCd=.7;p.walk=0;this.event('counterAttempt');return true;}
if(key==='dodge'&&!p.jump&&!p.stun&&p.cd<=0){if(p.dodgeCd>0||p.defense<(N.Energy316?N.Energy316.defensive(this,'dodge',25):25))return false;this.cancelCharge();this.spendDefense((N.Energy316?N.Energy316.defensive(this,'dodge',25):25));p.dodgeCd=2;begin(this,'sidestep',26,{side185:(i.left?-1:i.right?1:-p.dir),lane185:i.up?-1:i.down?1:0});return true;}
if(key==='special'&&!p.jump&&!p.stun&&p.cd<=0){if(p.specialCd>0)return false;const forward=((i.right?1:0)-(i.left?1:0))*p.dir>0;if(forward)return startDashThrow(this);const available=this.enemies.filter(e=>pairEligible(this,e)&&Math.abs(e.y-p.y)<25&&Math.abs(e.x-p.x)<145),left=available.find(e=>e.x<p.x-18),right=available.find(e=>e.x>p.x+18);if(!left||!right||(globalThis.NeonCombat?.Energy316?!N.Energy316.can(this,'standard','nikoHeadbutt185'):p.hp<=12))return false;this.cancelCharge();const a=begin(this,'headbutt',64,{victim:left,others185:[left,right],recover185:47,protectFrom185:10,committed185:true,bonusCap185:0});a.rx=right.x;a.ry=right.y;right.forestLock125=a;right.act=null;(globalThis.NeonCombat?.Energy316?N.Energy316.pay(this,'standard','nikoHeadbutt185'):(p.hp-=12));p.specialCd=1.5;p.inv=0;return true;}
if(key==='attack'&&!p.stun&&p.cd<=0){if(p.jump){if(p.airHit)return false;p.airHit=true;if(i.down){begin(this,'airMount',52,{hitFrame185:12});p.jumpVx=p.dir*120;return true;}const neutral=p.jumpNeutral&&!i.left&&!i.right;begin(this,'airKick',Math.max(24,p.jump*60),{damage:neutral?6:7,hitFrame185:7,airborne185:true,airNeutral190:neutral});p.jumpVx=neutral?0:p.dir*p.airSpeed;return true;}if(i.down){const v=groundTarget(this);if(v)return beginPair(this,'ground',v);return combo(this,1);}if(this.time<=p.blitzUntil&&p.blitzRecovery<=0){p.dir=p.blitzDir;this.cancelCharge();p.blitzRecovery=2.9;delete p.nikoBlitzWindow;return !!begin(this,'kneeBlitz',kneeBlitz.total,{hitFrame185:kneeBlitz.contact,energyClass316:'HEAVY'});}const n=p.chain185&&p.chain185.until>this.time&&p.chain185.n<4?p.chain185.n+1:1;return combo(this,n);}
return command.call(this,key,i);};
const hold=P.holdAction;P.holdAction=function(key,i={}){const p=this.player,h=p.hold;if(p.type!=='niko'||!h)return hold.call(this,key,i);if(locked(this)||p.act||p.cd>0||p.stun||p.down||p.sticky166)return false;const rel=((i.right?1:0)-(i.left?1:0))*p.dir;if(key==='special')return beginPair(this,'special',h.victim);if(key==='attack')return rel?beginPair(this,h.rear?(rel>0?'rearLeg':'reverse'):(rel>0?'throat':'armbar'),h.victim):grabCombo(this);return hold.call(this,key,i);};
const start=P.start;P.start=function(p,name,total,at,opts={}){if(p===this.player&&p.type!=='niko'&&name==='groundKick'){p.cd=Math.max(p.cd,.12);return false;}return start.call(this,p,name,total,at,opts)};
const attack=P.hitPlayerAttack;P.hitPlayerAttack=function(a){if(a?.niko185)return;return attack.call(this,a)};
const advance=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(p!==this.player||p.type!=='niko'||!a.niko185)return advance.call(this,p,a,dt);const f=a.t*60,dir=a.dir185;p.dir=dir;p.walk=0;p.running=false;p.nikoPose185=null;
if(a.kind185==='kneeBlitz')return advanceKneeBlitz(this,p,a,f);
if(a.blitzMove)return advanceBlitzSpecial(this,p,a,f);
if(a.kind185==='dashThrow')return advanceDashThrow(this,p,a,f);
if(a.pair185){const v=a.victim;if(!v||!this.enemies.includes(v)||p.hp<=0||locked(this)||v.heldBy&&v.heldBy!==p){clean(this,a,true);if(p.act===a)p.act=null;return;}if(N.Niko283?.handles(a))return N.Niko283.advance(this,p,a,dt);const kind=a.kind185,d=C.moves[kind],S=F.scale(v);p.y=a.groundY;if(kind==='mount'){p.x=mix(a.fromX,a.vx-dir*18,ease(f/18));p.grappleZ=(a.startZ185||0)*(1-ease(f/18));}v.y=a.groundY;v.walk=0;v.act=null;v.flight=null;const recover=a.recover185;if(f>=recover){if(kind==='grabCombo'&&a.combo185<3){p.nikoPose185={sheet:1,index:0};return;}if(!a.released185){detach(this,a);a.released185=true;v.pairVisual=null;}if(a.grounded125)floor(this,a);p.nikoPose185={sheet:0,index:0};return;}
if(kind==='headbutt'){const other=a.others185[1],u=ease((f-10)/16);v.x=mix(a.vx,p.x-37,u);other.x=mix(a.rx,p.x+37,u);other.y=p.y;other.act=null;other.walk=0;p.nikoPose185={sheet:1,index:11};once(a,'heads',28,()=>{hit(this,a,v,10,'head-left',{paired:true});hit(this,a,other,10,'head-right',{paired:true});});return;}
if(kind==='grabCombo'){v.x=p.x+dir*48;v.dir=-dir;p.nikoPose185={sheet:1,index:a.combo185};once(a,'grabHit',[8,9,13][a.combo185-1],()=>{hit(this,a,v,C.grab[a.combo185-1],'grab-'+a.combo185,{paired:true});if(a.combo185===3){detach(this,a);floor(this,a);}else if(p.hold)p.hold.nikoStrikes185=a.combo185;});if(a.grounded125)floor(this,a);return;}
const turn=ease((f-12)/Math.max(10,(d?.impact||35)-12)),closeX=p.x+dir*62;if(!a.grounded125){v.x=mix(a.vx,closeX,ease((f-5)/16));v.pairVisual={owner:p,action:a,cx:v.x,cy:a.groundY-72*S-Math.sin(turn*Math.PI)*14,angle:(kind==='reverse'?-1:1)*Math.PI*.5*turn*dir,pivot:70,sourceDir:a.vdir,groundY:a.groundY};}else floor(this,a);
if(kind==='throat'){p.nikoPose185={sheet:1,index:4};once(a,'impact',37,()=>{hit(this,a,v,14,'throat',{statuses:d.status,paired:true});detach(this,a);floor(this,a);});}
if(kind==='armbar'){p.nikoPose185={sheet:1,index:f<30?4:f<67?5:7};once(a,'fall',29,()=>floor(this,a));once(a,'arm',44,()=>hit(this,a,v,8,'armbar',{statuses:d.status,ground:true,paired:true}));once(a,'stomp',70,()=>hit(this,a,v,4,'armbar-stomp',{ground:true,paired:true}));}
if(kind==='rearLeg'){p.nikoPose185={sheet:f<30?0:1,index:f<30?7:10};once(a,'knee',21,()=>{hit(this,a,v,6,'rear-knee',{statuses:[['leg',.5]],paired:true});v.pairVisual={owner:p,action:a,cx:v.x,cy:a.groundY-48*S,angle:0,pivot:70,sourceDir:a.vdir,groundY:a.groundY};});once(a,'head',44,()=>{hit(this,a,v,8,'rear-head',{statuses:[['concussion',.18]],paired:true});detach(this,a);floor(this,a);});}
if(kind==='reverse'){p.nikoPose185={sheet:1,index:f<20?8:f<44?5:9};once(a,'ddt',33,()=>{hit(this,a,v,9,'reverse-ddt',{paired:true});floor(this,a);});once(a,'chop',51,()=>hit(this,a,v,6,'reverse-chop',{statuses:d.status,ground:true,paired:true}));}
if(kind==='ground'){p.nikoPose185={sheet:1,index:6};once(a,'floor',1,()=>floor(this,a));once(a,'joint',32,()=>hit(this,a,v,7,'ground-leg',{statuses:d.status,ground:true,paired:true}));}
if(kind==='special'){p.nikoPose185={sheet:1,index:f<38?(Math.floor(f/9)%3+1):f<79?5:f<98?7:6};once(a,'punch',16,()=>hit(this,a,v,4,'special-punch',{paired:true}));once(a,'kick',32,()=>hit(this,a,v,4,'special-kick',{paired:true}));once(a,'arm',67,()=>hit(this,a,v,4,'special-arm',{statuses:[['arm',.85]],paired:true}));once(a,'ground',83,()=>floor(this,a));once(a,'leg',100,()=>hit(this,a,v,6,'special-leg',{statuses:[['leg',.85]],paired:true,ground:true}));}
if(kind==='mount'){
v.x=a.vx;if(a.grounded125)floor(this,a);
p.nikoPose185={sheet:1,index:9};
once(a,'takeDown',18,()=>{hit(this,a,v,4,'mount-takedown',{paired:true});p.jump=0;floor(this,a);this.fx(p.x,p.y-115,'FORWARD: ARM / AWAY: LEG','#8ee6de');});
if(f>=18&&!a.submission191){const age=(f-18)/60,rel=((this.input.right?1:0)-(this.input.left?1:0))*dir;
if(N.Grab223.classify(v)==='HEAVY_BOSS'&&((a.pinBreak191&&age>=.35)||age>=a.pinLimit191)){clean(this,a,true);p.act=null;p.stun=.28;p.cd=Math.max(p.cd,.45);v.down=v.downAge=v.downTotal=0;v.stun=0;v.inv=.35;v.cd=.25;v.recoveryNotBefore119=this.time;v.grabImmune=.75;v.grabReady169=this.time+.75+(v.repeatProtection169?1.5:0);v.repeatProtection169=false;this.fx(v.x,v.y-120,'GRAB BROKEN','#ffbd83');this.event('grabBreak');return;}
if(rel){a.submission191=rel>0?'arm':'leg';a.choiceFrame191=f;a.recover185=f+48;a.total=(f+62)/60;a.committed185=true;this.event('nikoSubmission191',{enemy:v.id,limb:a.submission191});}}
if(a.submission191){const u=f-a.choiceFrame191;p.nikoPose185={sheet:1,index:a.submission191==='arm'?5:6};once(a,'joint191',a.choiceFrame191+27,()=>hit(this,a,v,4,'mount-joint191',{paired:true,ground:true,statuses:[[a.submission191,.70]]}));}
}return;}
if(a.kind185==='combo'){
 const n=a.combo185, impact=a.hitFrame185, frame=f+1e-7;
 const index=n===4?(frame<5?7:frame<impact?3:frame<impact+6?4:7):frame>=impact+6?7:frame<impact-2?(n===3&&frame>=2?8:7):n-1;
 p.nikoPose185={sheet:2,index};
 if(!a.connected185&&frame>=impact&&frame<impact+a.activeFrames185)comboImpact(this,p,a);
 // Finish through the normal action lifecycle at the link point, or after full recovery.
 const finishAt=a.linkFrame185!==null&&a.connected185&&a.queued185?a.linkFrame185:C.comboFrames[n-1];
 if(frame>=finishAt)a.total=Math.min(a.total,a.t);
}
if(a.kind185==='palms'){
 p.nikoPose185={sheet:2,index:f<3?5:f<12?6:7};
 once(a,'palms',4,()=>palmsImpact(this,p,a));
}
if(a.kind185==='airKick'){if(!p.jump){p.jumpVx=p.jumpVy=p.grappleZ=0;p.nikoPose185={sheet:0,index:0};if(!a.landed191){a.landed191=true;a.total=a.t+.10;}return;}p.y=a.groundY;p.jumpVy=0;p.jumpVx=a.airNeutral190?0:dir*p.airSpeed;p.x=clamp(a.fromX+p.jumpVx*a.t,this.bounds.min,this.bounds.max);p.nikoPose185={sheet:0,index:12};once(a,'air',a.hitFrame185,()=>melee(this,a,a.damage,'airkick',{reach:88,knock:!a.airNeutral190,airborne:true}));}
if(a.kind185==='airMount'){if(!p.jump){p.nikoPose185={sheet:0,index:0};p.grappleZ=0;a.total=Math.min(a.total,a.t+.10);return;}p.nikoPose185={sheet:0,index:12};if(f>=12&&!a.triedMount185){a.triedMount185=true;const v=this.enemies.find(e=>pairEligible(this,e)&&Math.abs(e.y-p.y)<23&&(e.x-p.x)*dir>=0&&(e.x-p.x)*dir<85);if(v){p.act=null;p.cd=0;beginPair(this,'mount',v,{retaliation185:a.retaliation185});}}}
if(a.kind185==='sidestep'){p.x=clamp(a.fromX+a.side185*48*ease((f-3)/11),this.bounds.min,this.bounds.max);p.y=clamp(a.groundY+a.lane185*16*Math.sin(clamp(f/26,0,1)*Math.PI),this.groundBounds.min,this.groundBounds.max);if(f>=4&&f<13)p.inv=Math.max(p.inv,dt+.001);p.nikoPose185={sheet:0,index:10};}
if(a.kind185==='parry')p.nikoPose185={sheet:0,index:11};
};
const finish=P.finishHeroAction;P.finishHeroAction=function(p,a){if(p===this.player&&a.niko185){if(a.pair185)clean(this,a);p.nikoPose185=null;p.grappleZ=0;if(a.kind185==='combo'){p.chain185=a.connected185?{n:a.combo185,until:this.time+.75,target:a.comboTarget185}:null;if(a.connected185&&a.queued185&&a.combo185<4)p.nextNikoCombo185=a.combo185+1;}if(a.kind185==='kneeBlitz'&&p.nikoBlitzWindow?.knee===a)p.nikoBlitzWindow.landed=true;if(a.kind185==='palms'||a.kind185==='dashThrow')p.cd=Math.max(p.cd,.28);}return finish.call(this,p,a)};
const damage=P.damage;P.damage=function(e,amount,dir=1,knock=false,o={}){const p=this.player,source=o.attacker||this.incoming185?.enemy,attack=this.incoming185?.attack||source?.act;const hazard=o.labFire168||o.labHazard166||o.stageHazard||o.hazard179||o.cinematic;clearKneeProtection538(this,p);
if(e===p&&p.type==='niko'&&protectedPair(this)&&!hazard)return false;
if(source&&source!==p&&!hazard&&!o.injuryScaled185){const cls=kick(attack)?'leg':ranged(attack)||source.weapon||/punch|hook|combo|oneTwo|upper|throw|slam|bomb|clinch|stab|knife|bat|pipe|chain|chop|bodyPunch|pistolWhip/i.test(attack?.name||'')?'arm':null;if(cls&&liveStatus(this,source,cls)){amount*=.5;o={...o,injuryScaled185:true};}}
const before=this.events.length,r=damage.call(this,e,amount,dir,knock,o);if(e===p&&p.type==='niko'&&p.hp>0&&r&&this.events.slice(before).some(q=>q.type==='block')){p.retaliation185={until:this.time+C.retaliation.window};this.event('nikoBlockReady185');}return r;};
const enemyHit=P.enemyHit;P.enemyHit=function(e,a){const previous=this.incoming185;this.incoming185={enemy:e,attack:a};try{return enemyHit.call(this,e,a)}finally{this.incoming185=previous}};
const enemyAct=P.enemyAct;P.enemyAct=function(e,name,total,at,o={}){if(!o.gus219&&e.hp>0&&!e.act&&!e.down&&!e.heldBy){if(liveStatus(this,e,'arm')&&['hook','oneTwo','marcusCombo'].includes(name)&&['thug','enforcer','dorian','bouncer'].includes(e.type)&&random(this)<.35){name='frontKick';total=.90;at=.32;o={damage:14,reach:95,knock:false};}else if(liveStatus(this,e,'leg')&&['kick','frontKick','chainKick'].includes(name)&&['thug','enforcer','dorian','bouncer'].includes(e.type)&&random(this)<.40){name='hook';total=.85;at=.3;o={damage:12,reach:85};}}return enemyAct.call(this,e,name,total,at,o)};
const ai=P.ai;P.ai=function(e,dt){if(this.player.type==='niko'&&e.hp>0&&!e.act&&!e.down&&!e.flight&&!e.heldBy&&!e.stun&&!e.entry&&!e.dormant&&!e.fleeing&&e.cd<=0&&Math.abs(e.x-this.player.x)<170){if(this.time>=(e.nikoThink185||0)){e.nikoThink185=this.time+2.3;if(random(this)<.25)e.nikoFeint185=this.time+.2;}if(e.nikoFeint185>this.time){const side=e.y<=this.player.y?-1:1;e.y=clamp(e.y+side*35*dt,this.groundBounds.min,this.groundBounds.max);e.walk=1;return;}}return ai.call(this,e,dt)};
const tick=P.tick;P.tick=function(dt,input={}){clearKneeProtection538(this,this.player);const active=this.playing&&!locked(this),positions=active?this.enemies.filter(e=>liveStatus(this,e,'leg')).map(e=>[e,e.x,e.y,e.walkPhase,e.runPhase]):[];if(active)for(const e of this.enemies){const q=e.injuries185?.concussion;if(!q||q.until<=this.time)continue;if(e.down||e.flight){q.wake191=true;continue;}if((q.wake191||this.time>=q.next)&&!e.heldBy&&!e.grappleSession119?.active&&!e.forestLock125&&!e.dormant&&!this.bossProtected(e)&&!e.act?.armor&&!e.act?.unbreakable&&!e.act?.cinematic&&!e.act?.unblockableCinematic&&!(e.type==='boss'&&['switch','draw','whistle','jackalWhistle'].includes(e.act?.name))){const duration=2*C.resistance[category(e)][1];q.wake191=false;q.next=this.time+duration+1.8+random(this)*.8;e.act=null;e.stun=Math.max(e.stun,duration);e.walk=0;q.pulseUntil=this.time+duration;this.event('nikoConcussion185',{enemy:e.id,duration});}}
const r=tick.call(this,dt,input);
for(const e of this.enemies){
 const push=e.nikoPush185;
 if(e.nikoReact185&&(e.nikoReact185.until<=this.time||e.flight||e.heldBy||e.pairVisual
   ||(e.nikoReact185.kind==='heel-drop'?e.knockSerial!==e.nikoReact185.serial:e.down||e.hp<=0||!e.stun)))delete e.nikoReact185;
 if(!push)continue;
 if(e.hp!==push.targetHp||e.down||e.flight||e.heldBy||e.act||e.dormant||locked(this)){delete e.nikoPush185;continue;}
 const progress=clamp((this.time-push.at)/(push.until-push.at),0,1);
 const next=push.from+(push.to-push.from)*ease(progress);
 e.x=clamp(e.x+next-(push.last??push.from),this.combatBounds.min,this.combatBounds.max);
 push.last=next;
 if(progress===1)delete e.nikoPush185;
}
for(const[e,x,y,walk,run]of positions)if(e.hp>0&&!e.down&&!e.flight&&!e.heldBy&&!e.grappleSession119?.active&&!e.entry&&!e.liftEntry&&(e.walk||e.running||/rush|dash|charge|martialFly|copLeap|bellyRam/i.test(e.act?.name||''))){e.x=e.arenaReentry222?x+(e.x-x)*.5:clamp(x+(e.x-x)*.5,this.bounds.min,this.bounds.max);e.y=e.arenaReentry222?y+(e.y-y)*.5:clamp(y+(e.y-y)*.5,this.groundBounds.min,this.groundBounds.max);if(e.walkPhase>=walk)e.walkPhase=walk+(e.walkPhase-walk)*.5;if(e.runPhase>=run)e.runPhase=run+(e.runPhase-run)*.5;}
const p=this.player,w=blitzWindow(this);
clearKneeProtection538(this,p);
if(w?.queued&&!p.act&&p.cd<=0){const kind=w.queued;delete w.queued;startBlitzSpecial(this,w,kind);}
if(this.nikoPair185&&p.act!==this.nikoPair185)clean(this,this.nikoPair185,true);if(p.type==='niko'){if(p.nextNikoCombo185&&!p.act&&!p.stun&&!p.down&&!p.heldBy&&!locked(this)){const n=p.nextNikoCombo185;p.nextNikoCombo185=null;p.cd=0;combo(this,n);}if(active&&!p.walk&&!p.act&&!p.down&&!p.stun&&!p.hold&&!p.heldBy&&!this.enemies.some(e=>e.act&&Math.abs(e.x-p.x)<180)){p.idle185=(p.idle185||0)+dt;p.idleSmirk185=p.idle185>5&&p.idle185<5.7;}else{p.idle185=0;p.idleSmirk185=false;}}return r;};
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),niko185:{retaliation:g.player.retaliation185,manualCounters:N.NikoCounters186?'complete186: directional, weapon and Battle Cry':'framework only; final sequences reserved',protected:protectedPair(g),action:g.player.act?.kind185,injuries:g.enemies.filter(e=>e.injuries185).map(e=>({id:e.id,name:e.name,status:e.injuries185}))}}};
root.Niko185={config:C,blitzInput,category,rolls,apply,rollCounterInjury,liveStatus,pairEligible,groundTarget,beginPair,combo,hit,clean,protected:protectedPair,manualReady,manualCounterResolver:null,registerManualCounters(fn){if(typeof fn!=='function')throw Error('Counter resolver must be a function');this.manualCounterResolver=fn;},beginPalms(g){if(g.player.type!=='niko'||locked(g))return false;return !!begin(g,'palms',32);}};N.Niko185=root.Niko185;
})(typeof window!=='undefined'?window:globalThis);
