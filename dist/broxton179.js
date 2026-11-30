
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,clamp=N.clamp,F=N.Forest125;
const C={scale:1.05,armorDuration:10,armorCooldown:120,combo:[6,6,28],comboFrames:[12,12,38],hitFrames:[5,5,12],reach:[80,83,94],depth:24,blitz:{total:68,start:12,active:[23,38],travel:170,damage:52,secondary:34/52,cooldown:2.2},moves:{forward:{total:56,start:5,release:28,mandatory:38,damage:48,secondary:12,travel:190},back:{total:116,start:7,release:82,mandatory:98,damage:60,secondary:9,travel:160},choke:{total:160,start:8,release:127,mandatory:153,damage:72,secondary:18,travel:270}}};
const bodyPolicy=Object.freeze({size:1.05,buildWidth:.8184,height:1.05,standingHeight:152});
N.Charge130.config.names.broxton='IRON WILL';
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
function state(g){return g.broxton179??={active:0,cooldown:0,fade:0,serial:0};}
function armor(g){return g.player.type==='broxton'&&g.player.hp>0&&state(g).active>0;}
function ordinary(o={}){return !o.labFire168&&!o.labHazard166&&!o.hazard179&&!o.stageHazard&&!o.cinematic&&!o.bypassArmor179;}
function log(g,type,data={}){g.event(type,data);const q=state(g);(q.events??=[]).push({type,time:g.time,...data});if(q.events.length>40)q.events.shift();}
function locked(g){return !g.playing||g.player.hp<=0||g.transition||g.uptownFade||g.finScene||g.alleyIntro||g.bossEnding||g.levelClear||g.uptownEnd||N.Lab149?.cinematic(g)||N.Sterling152?.locked(g);}
function beginArmor(g){const p=g.player,q=state(g);if(locked(g)||p.type!=='broxton'||p.hp<=0||q.active>0||q.cooldown>0)return false;g.start(p,'ironWill179',30/60,999,{broxton179:true,rootX:p.x,rootY:p.y});q.armorSerial=(q.armorSerial||0)+1;log(g,'ironWillStart179');return true;}
function valid(g,a){return a?.broxGrapple179&&g.player.act===a&&g.player.hp>0&&g.enemies.includes(a.victim)&&!g.transition&&!g.uptownFade;}
function protectedNow(g){const a=g.player.act;if(!valid(g,a))return false;const d=C.moves[a.move179];return a.t*60>=d.start-1e-7&&a.t*60<d.mandatory-1e-7;}
function protection(g,a){const yes=protectedNow(g);if(yes!==!!a.protected179){a.protected179=yes;log(g,yes?'GrappleProtectionStarted':'GrappleProtectionEnded',{session:a.id179,reason:'SynchronizedGrapple'});}}
function detach(g,a){if(g.player.hold?.victim===a.victim)g.release(g.player);if(a.victim.heldBy===g.player)a.victim.heldBy=null;}
function clean(g,a,interrupted=false){if(!a?.broxGrapple179||a.clean179)return;a.clean179=true;if(a.protected179){a.protected179=false;log(g,'GrappleProtectionEnded',{session:a.id179,reason:interrupted?'interrupted':'SynchronizedGrapple'});}detach(g,a);const v=a.victim;
 const released=a.launched179&&(v.flight||v.pairVisual?.action===a&&v.pairVisual.released);
 if(!released&&(!v.pairVisual||v.pairVisual.action===a)){
  v.pairVisual=null;v.grappleZ=v.grappleAngle=v.grapplePivot=0;
 }
 if(v.forestLock125===a)v.forestLock125=null;
 if(!released)F.settle(g,v,a.dir179);
 if(!released&&!v.flight&&g.enemies.includes(v)&&a.t*60>=C.moves[a.move179].start){if(!v.down)g.knockDown(v,a.dir179,1.45,true);v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.5);}if(interrupted&&a.grappleSession119)N.GrappleRecovery119.end(g,a.grappleSession119,true);if(g.broxAction179===a)g.broxAction179=null;g.player.broxPose179=null;log(g,interrupted?'GrappleInterrupted':'GrappleRecoveryCompleted',{session:a.id179});}
N.GrappleRecovery119.moves.add('broxGrapple179');
function beginGrab(g,move){const p=g.player,h=p.hold,v=h?.victim,d=C.moves[move];if(locked(g)||p.type!=='broxton'||!v||h.counter||p.act||p.cd>0||p.down||p.stun||p.heldBy||v.hp<=0||v.down||v.flight||g.bossProtected(v))return false;if(move==='choke'&&((globalThis.NeonCombat?.Energy316?!N.Energy316.can(g,'grab','broxtonChoke179'):p.hp<=23)||p.specialCd>0))return false;g.cancelCharge();g.start(p,'broxGrapple179',d.total/60,999,{broxton179:true,broxGrapple179:true,move179:move,victim:v,groundY:p.y,fromX:p.x,vx:v.x,vdir:v.dir,dir179:p.dir,dir125:p.dir,events179:new Set(),id179:++state(g).serial});const a=p.act;g.broxAction179=a;v.forestLock125=a;v.guarding=0;v.act=null;v.walk=0;p.walk=0;p.running=false;p.inv=0;g.buffer=null;if(move==='choke'){(globalThis.NeonCombat?.Energy316?N.Energy316.pay(g,'grab','broxtonChoke179'):(p.hp-=23));p.specialCd=1.2;}log(g,'GrabMoveCommitted',{session:a.id179,move});return true;}
function hit(g,a,key,at,damage){if(a.t*60+1e-7<at||a.events179.has(key))return false;a.events179.add(key);const ok=F.hit(g,a,a.victim,damage,false,{action169:a,damageEvent169:key});if(ok){log(g,'GrappleImpact',{session:a.id179,contact:key,damage});g.event('powerSlam');}return ok;}
function paired(g,a,x,cy,angle=0,pivot=70){const v=a.victim;v.x=clamp(x,g.bounds.min+18,g.bounds.max-18);v.y=a.groundY;v.walk=0;v.act=null;v.flight=null;v.pairVisual={owner:g.player,action:a,cx:v.x,cy,angle:angle*a.dir179,pivot,sourceDir:a.vdir,groundY:a.groundY};}
function floor(g,a){F.floor(g,a,a.victim.x);a.victim.noBounce=true;}
function toss(g,a,d){const v=a.victim,dir=a.move179==='back'?-a.dir179:a.dir179;const pv=v.pairVisual,release=pv?{cx:pv.cx,cy:pv.cy,angle:pv.angle,sourceDir:pv.sourceDir}:null;detach(g,a);v.pairVisual=pv;v.forestLock125=null;v.down=0;v.inv=0;v.stun=0;v.flight={style:'brox179',bornAt:g.time,t:0,total:a.move179==='back'?.50:.32,from:v.x,to:clamp(v.x+dir*d.travel,g.combatBounds.min+15,g.combatBounds.max-15),hits:new Set(),collateral:d.secondary,startZ:release?Math.max(0,a.groundY-release.cy):65,startAngle:release?.angle??dir*Math.PI/2,descending:true};
 if(pv){
  if((pv.backbreaker||a.move179==='forward')&&backbreakerVictims[v.type]){
   v.broxtonLanding179=(v.knockSerial||0)+1;
   pv.overhead179=a.move179==='forward';
  }
  pv.released=true;pv.throwDir=dir;v.dir=release.sourceDir||v.dir;
  v.prevX=v.x;v.prevY=v.y;
  v.flight.pairVisual=pv;v.flight.pairRelease=release;
 }
 if(a.move179==='back')v.flight.arc179=160;a.launched179=true;log(g,'GrappleVictimReleased',{session:a.id179});}
function forwardThrowFrame(a){const n=a.t*60;return n<5?0:n<11?1:n<17?2:n<22?3:n<28?4:n<34?5:n<43?6:7;}
// Local coordinates in the high-resolution sprite, measured from the planted boot.
const kneeSprites={
 navy:{src:'assets/broxton497/backbreaker-navy.webp',anchor:[103,519],knee:[229,134],height:520},
 burgundy:{src:'assets/broxton497/backbreaker-burgundy.webp',anchor:[101,519],knee:[280,142],height:520}
};
function outfit179(p){return root.BroxtonCostume?.hooded(p)||p.broxtonCostume==='burgundy-hood'?'burgundy':'navy';}
function kneeSprite(p){return kneeSprites[outfit179(p)];}
function kneeContact(g,p,a){
 const q=root.BroxtonBackbreaker179Data?.[outfit179(p)]?.frames[4]||kneeSprite(p);
 const k=q.scale??152/q.height;
 const body=bodyPolicy;
 const world=N.Broxton497?.paintScale(g,p)??F.scale(p);
 return {
  x:p.x+a.dir179*(q.knee[0]-q.anchor[0])*k*world*body.size*body.buildWidth,
  y:a.groundY+(q.knee[1]-q.anchor[1])*k*world*body.size*body.height
 };
}
function grabTick(g,p,a){if(!valid(g,a)){clean(g,a,true);if(p.act===a)p.act=null;return;}const d=C.moves[a.move179],f=a.t*60,S=F.scale(p),dir=a.dir179,v=a.victim;protection(g,a);p.dir=dir;p.y=a.groundY;p.walk=0;p.running=false;p.broxPose179=null;
 if(f>=d.mandatory){if(!a.released179){a.released179=true;detach(g,a);log(g,'GrappleAttackerReleased',{session:a.id179});log(g,'GrappleRecoveryStarted',{session:a.id179});}if(a.move179==='choke'&&!a.launched179)floor(g,a);p.broxPose179={base:0};return;}
 if(a.move179==='choke'&&N.Broxton497)return N.Broxton497.choke(g,p,a);
 if(a.move179==='choke'){const lift=ease((f-12)/18),drop=ease((f-39)/10),x=p.x+dir*(72*S+25*F.scale(v));p.broxPose179={pose:f<12?0:6};if(f<49){const collarY=a.groundY-mix(102,160,lift)*S,cy=mix(collarY+27*F.scale(v),a.groundY-23,drop);paired(g,a,x,cy,-Math.PI*.5*drop,70);}if(hit(g,a,'slam',49,d.damage)){detach(g,a);v.pairVisual=null;floor(g,a);a.grounded179=true;}if(f>=49){floor(g,a);v.pairVisual={owner:p,action:a,cx:v.x,cy:a.groundY-23-Math.sin(clamp((f-49)/13,0,1)*Math.PI)*12,angle:-dir*Math.PI/2,pivot:70,sourceDir:a.vdir,groundY:a.groundY};}}
 else if(a.move179==='back')backbreakerTick(g,p,a,f,d);
 else {
  p.broxPose179={pose:f<12?0:4};
  if(!a.launched179&&f<=d.release+1e-5){
   const hurl=ease((f-17)/11);
   p.x=clamp(a.fromX+dir*22*hurl,g.bounds.min,g.bounds.max);
   const frames=root.BroxtonThrow245Data?.frames;
   const previous=frames?.[3]?.gripLocal||[55,-128];
   const push=frames?.[4]?.gripLocal||[55,-66];
   const open=frames?.[5]?.gripLocal||[64,-52];
   const moveOut=f<26?ease((f-22)/4):ease((f-26)/2);
   const from=f<26?previous:push,to=f<26?push:open;
   const grip=f<22?(frames?.[forwardThrowFrame(a)]?.gripLocal||previous):
    [mix(from[0],to[0],moveOut),mix(from[1],to[1],moveOut)];
   const offset=grip[0]*S*dir;
   p.x=clamp(p.x+clamp(p.x+offset,g.bounds.min+18,g.bounds.max-18)-(p.x+offset),g.bounds.min,g.bounds.max);
   paired(g,a,p.x+offset,a.groundY+grip[1]*S,Math.PI*.5*ease((f-5)/12));
   v.pairVisual.overhead179=true;
  }
  if(hit(g,a,'toss',d.release,d.damage))toss(g,a,d);
 }
}

const backbreakerFrames=[0,9,24,51,56,68];
function backbreakerFrame(f){
 let i=0;
 while(i+1<backbreakerFrames.length&&f+1e-6>=backbreakerFrames[i+1])i++;
 return i;
}
// Back and hip landmarks in the existing high-detail tucked victim sprites.
const backbreakerVictims=Object.freeze({
 thug:{sheet:'victim-motion-marcus-kevin',index:7,back:[45,70]},
 enforcer:{sheet:'victim-motion-bruno-frankie',index:7,back:[47,88]}
});
function backbreakerTick(g,p,a,f,d){
 const v=a.victim,dir=a.dir179,scale=N.Broxton497?.paintScale(g,p)??F.scale(p);
 const m=bodyPolicy.size,xd=scale*m*bodyPolicy.buildWidth,yd=scale*m*bodyPolicy.height;
 const pose=root.GrabContact497Data?.ordinaryActors[v.type];
 const victimScale=N.Broxton497?.paintScale(g,v)??F.scale(v);
 const backEdge=backbreakerVictims[v.type]?0:pose?pose.rect[2]*.16*pose.scale:10;
 const pivot=pose?(v.type==='thug'?pose.ay-121:pose.ay-pose.rect[3]*.36)*pose.scale:76;
 p.x=a.fromX;
 const knee=kneeContact(g,p,a);
 const outfit=outfit179(p);
 const points=root.BroxtonBackbreaker179Data?.[outfit]?.frames;
 const hand=(i, fallback)=>{
  const frame=points?.[i];
  const loc=frame?frame.hand.map((x,axis)=>(x-frame.anchor[axis])*frame.scale):fallback;
  return [p.x+dir*loc[0]*xd,a.groundY+loc[1]*yd];
 };
 const overhead=hand(2,[10,-170]);
 const descending=hand(3,[10,-115]);
 const release=hand(5,[-32,-162]);
 const raised=ease(f/24);
 const drop=ease((f-50)/8),carry=ease((f-50)/4),tossUp=ease((f-65)/(d.release-65));
 const carryX=mix(overhead[0],descending[0],carry);
 const carryY=mix(overhead[1],descending[1],carry)-12;
 let x=mix(mix(mix(a.vx,carryX,raised),knee.x,drop),release[0],tossUp);
 const y=mix(mix(mix(a.groundY-pivot*victimScale,carryY,raised),knee.y-backEdge*victimScale,drop),release[1]-12,tossUp);
 if(!a.launched179){
  const constrained=clamp(x,g.bounds.min+18,g.bounds.max-18);
  const shift=clamp(p.x+constrained-x,g.bounds.min,g.bounds.max)-p.x;
  p.x+=shift;
  x+=shift;
 }else p.x=a.releaseX179??p.x;
 p.broxPose179={pose:f>=51&&f<68?5:4};
 if(f>=25&&!a.events179.has('backbreakerCry')){
  a.events179.add('backbreakerCry');
  g.event('broxHoller179');
 }
 if(!a.launched179){
  paired(g,a,x,y,Math.PI*.5*raised,pivot);
  const pv=v.pairVisual;
  pv.sourceDir=-dir;
  pv.backbreaker=true;
  pv.kneeContact=f>=58-1e-7&&f<66;
  a.releaseX179=p.x;
  if(hit(g,a,'backbreaker',58,36))g.shake=Math.max(g.shake,9);
  if(hit(g,a,'toss',d.release,24))toss(g,a,d);
 }
}
function startCombo(g,n){const p=g.player;g.start(p,'broxCombo179',C.comboFrames[n-1]/60,C.hitFrames[n-1]/60,{broxton179:true,combo:n,damage:C.combo[n-1],reach:C.reach[n-1],knock:n===3,fromX:p.x,dir179:p.dir,groundY:p.y,connected179:false});p.combo=n;if(n===1)p.comboConfirmed129=false;p.lastAttack=g.time;g.buffer=null;}

function lariatFrame(a){const starts=root.BroxtonLariat244Data?.frameStarts||[0,5,12,17,23,28,33,38,43,48,54,61],f=a.t*60;let n=0;for(let i=1;i<starts.length;i++)if(f>=starts[i]-1e-7)n=i;return n;}
function lariatTravel(f, distance=C.blitz.travel){return 10*ease((f-12)/11)+(distance-10)*ease((f-23)/20);}
function lariatHeight(a){const f=a.t*60;return f>17&&f<38?10*Math.sin((f-17)/21*Math.PI):0;}
function lariatArm(g,a,at=a.t*60){const sample={t:at/60},D=root.BroxtonLariat244Data,n=lariatFrame(sample),q=D?.contactSource?.[n],fr=D?.frames[n];if(!q||!fr)return null;const S=F.scale(g.player),point=v=>({x:clamp(a.fromX+a.dir179*lariatTravel(at),g.bounds.min,g.bounds.max)+a.dir179*(v[0]-fr.sourceBox[0]-fr.anchorX)*D.scale*S,y:a.groundY-lariatHeight(sample)+(v[1]-fr.sourceBox[3])*D.scale*S});return{A:point(q.A),B:point(q.B),frame:n};}
function lariatContact(g,a,e){const box=N.Combat134.box(e,g),pad=5,lo=Math.max(23,a.sweepFrom244??a.t*60),hi=Math.min(38-1e-6,a.t*60);if(hi<lo)return false;const count=Math.max(1,Math.ceil((hi-lo)*2));for(let i=0;i<=count;i++){const frame=lo+(hi-lo)*i/count;
 const arm=a.shoulder179?N.BroxtonShoulder179.contact(g,a,frame):lariatArm(g,a,frame);if(arm&&N.DragonTail121.contact(arm.A,arm.B,{left:box.left-pad,right:box.right+pad,top:box.top-pad,bottom:box.bottom+pad})){a.lastContact244=arm;return true;}}return false;}

function lariatPoise(g,o){const p=g.player,a=p.act,e=o.attacker,f=(a?.t||0)*60;return p.type==='broxton'&&a?.name==='broxRush179'&&!a.poiseSpent244&&f>=23&&f<38&&e&&e!==p&&ordinary(o)&&!o.force&&!o.grab&&!o.ground&&!o.stageHazard&&!o.unblockable102&&!o.armorBreak&&!o.armorBreaker&&!e.act?.antiAir&&!/gun|shot|taser|grab|throw|slam|bomb/i.test(e.act?.name||'')&&(e.x-p.x)*a.dir179>=0&&Math.abs(e.y-p.y)<40;}
function beginBlitz(g){const p=g.player;if(locked(g)||p.blitzRecovery>0)return false;p.dir=p.blitzDir;p.blitzUntil=-1;p.lastTapAt=-10;p.jump=0;p.blitzRecovery=C.blitz.total/60+C.blitz.cooldown;const shoulder179=!!N.BroxtonShoulder179;g.start(p,'broxRush179',C.blitz.total/60,C.blitz.active[0]/60,{broxton179:true,fromX:p.x,groundY:p.y,dir179:p.dir,damage:C.blitz.damage,hitCount179:0,reach:100,active:15/60,lariat244:!shoulder179,shoulder179});g.event('powerBlitz');return true;}
const command=P.command;P.command=function(k,i={}){const p=this.player;if(p.type!=='broxton')return command.call(this,k,i);if(locked(this))return false;if(p.sticky166||p.shock>0||p.guardBreak>0)return command.call(this,k,i);p.flex179=0;p.idle179=0;if(p.act?.broxGrapple179||p.act?.name==='ironWill179'||p.act?.name==='broxRush179')return false;if(p.act?.name==='broxCombo179'){if(k==='attack'&&p.act.t*60>=2&&p.act.combo<3)p.act.queued179=true;return false;}if(p.hold&&!p.hold.counter&&['attack','special'].includes(k))return this.holdAction(k,i);if(k==='attack'&&!p.jump&&!p.hold&&!p.heldBy&&!p.down&&!p.stun&&!p.act&&p.cd<=0&&!i.down&&!i.block&&!p.blocking&&this.playing){if(this.time<=p.blitzUntil&&p.blitzRecovery<=0)return beginBlitz(this);const chain=p.chain179,n=chain&&chain.until>this.time&&chain.n<3?chain.n+1:1;return startCombo(this,n);}return command.call(this,k,i);};
const hold=P.holdAction;P.holdAction=function(k,i={}){const p=this.player,h=p.hold;if(p.type==='broxton'&&h&&!h.counter){const rel=((i.right?1:0)-(i.left?1:0))*p.dir;if(k==='special'){if(!h.rear)return beginGrab(this,'choke');this.fx(p.x,p.y-140,'FRONT GRAB REQUIRED','#ffe16b');return false;}if(k==='attack'&&h.rear&&rel)return beginGrab(this,rel>0?'forward':'back');}return hold.call(this,k,i);};
const advance=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(p!==this.player||p.type!=='broxton'||!a.broxton179)return advance.call(this,p,a,dt);const f=a.t*60;if(a.broxGrapple179)return grabTick(this,p,a);if(a.name==='ironWill179'){p.x=a.rootX;p.y=a.rootY;p.walk=0;p.broxPose179={pose:f<19?0:1};for(const frame of[9,16,21,26])if(f>=frame&&!(a['cue'+frame])){a['cue'+frame]=true;this.event(frame===21?'broxHoller179':frame===26?'ironWillGlow179':'broxChest179');if(frame===26){state(this).active=C.armorDuration;log(this,'ironWillActive179');}}return;}
 if(a.name==='broxRush179'){p.dir=a.dir179;p.y=a.groundY;p.x=clamp(a.fromX+a.dir179*lariatTravel(f,a.shoulder179?N.BroxtonShoulder179.travel:undefined),this.bounds.min,this.bounds.max);p.broxPose179=null;a.lariatFrame244=lariatFrame(a);a.sweepFrom244=a.previousFrame244??0;if(f>=C.blitz.active[0]&&a.sweepFrom244<C.blitz.active[1])this.hitPlayerAttack(a);a.previousFrame244=f;return;}
 if(a.name==='broxCombo179'){p.dir=a.dir179;p.y=a.groundY;if(a.combo===3)p.x=clamp(a.fromX+p.dir*27*ease((f-4)/9),this.bounds.min,this.bounds.max);p.broxPose179={base:f<C.hitFrames[a.combo-1]-2?0:a.combo===3?6:a.combo===2?5:4};if(f>=C.hitFrames[a.combo-1]&&f<C.hitFrames[a.combo-1]+3)this.hitPlayerAttack(a);}
};
const attack=P.hitPlayerAttack;P.hitPlayerAttack=function(a){const p=this.player;if(!a?.broxton179)return attack.call(this,a);if(a.name!=='broxCombo179'&&a.name!=='broxRush179')return;const blitz=a.name==='broxRush179';if(blitz&&(a.t*60<C.blitz.active[0]||(a.sweepFrom244??a.t*60)>=C.blitz.active[1]))return;if(!blitz&&(a.t<a.hitAt||a.t>=a.hitAt+3/60))return;for(const e of this.enemies){if(p.act!==a||p.down||p.stun||p.hp<=0)break;if(a.hits.has(e.id)||e.hp<=0||e.down||e.flight||e.heldBy||e.dormant||e.fleeing||this.bossProtected(e))continue;const dx=(e.x-p.x)*p.dir;if(Math.abs(e.y-p.y)>C.depth)continue;if(blitz){if(!lariatContact(this,a,e))continue;}else{const box=N.Combat134.box(e,this),front=p.x+p.dir*8,tip=p.x+p.dir*(a.reach+16);if(box.right<Math.min(front,tip)||box.left>Math.max(front,tip))continue;}const oldFlash=e.blockFlash||0;const amount=a.damage*(blitz&&a.hitCount179?C.blitz.secondary:1),heavy=['enforcer','bouncer','security','boss','gangster','dorian'].includes(e.type),ok=this.damage(e,amount,p.dir,blitz?!heavy:a.combo===3,{attacker:p,action169:a,damageEvent169:a.shoulder179?'shoulder':'fist'});a.hits.add(e.id);if(ok||(e.blockFlash||0)>oldFlash){a.connected179=true;if(!blitz)p.comboConfirmed129=true;}if(ok){if(blitz){a.hitCount179++;this.chargeHitstop130=Math.max(this.chargeHitstop130||0,2/60);this.event('clotheslineImpact189',{target:e.id});if(e.down)e.fallTo=clamp(e.x+p.dir*(heavy?45:125),this.bounds.min,this.bounds.max);}else if(!e.down&&!e.act){e.stun=Math.max(e.stun,.24);e.x=clamp(e.x+p.dir*(a.combo===3?20:2),this.bounds.min,this.bounds.max);}log(this,'BroxtonContact179',{move:a.name,combo:a.combo,target:e.id,damage:amount});}}};
const finish=P.finishHeroAction;P.finishHeroAction=function(p,a){if(p===this.player&&a.broxton179){if(a.broxGrapple179)clean(this,a);p.broxPose179=null;const r=finish.call(this,p,a);if(a.name==='broxCombo179'){p.chain179=(a.connected179||p.comboConfirmed129)?{n:a.combo,until:this.time+.9}:null;if(a.connected179&&a.queued179&&a.combo<3&&p.hp>0&&!p.down&&!p.stun){p.cd=0;p.nextCombo179=a.combo+1;}}return r;}return finish.call(this,p,a);};
const damage=P.damage;P.damage=function(p,amount,dir=1,knock=false,o={}){if(p===this.player&&protectedNow(this)&&ordinary(o)){log(this,'GrappleDamageDiscarded179',{amount});return false;}if(p===this.player&&armor(this)&&ordinary(o)&&!o.armorBreaker)o={...o,ironWill179:true,hypeArmor:true};const poise=p===this.player&&lariatPoise(this,o),a=p.act,hp=p.hp;if(poise)o={...o,broxtonPoise179:true};const r=damage.call(this,p,amount,dir,knock,o);if(poise&&p.hp<hp&&p.act===a){a.poiseSpent244=true;p.poiseFlash244=.06;this.event('broxtonPoise244');}if(p===this.player&&p.hp<=0&&state(this).active>0){state(this).active=0;state(this).cooldown=C.armorCooldown;log(this,'ironWillEnded179',{reason:'defeat'});}return r;};
const enemyHit=P.enemyHit;P.enemyHit=function(e,a){if((armor(this)&&ordinary(a)||protectedNow(this)&&ordinary(a))&&!a.gunnerTarget126&&['clinch','bombGrab','taserGrab','knifeClinch'].includes(a.name)){a.done=true;return;}const q=armor(this)&&ordinary(a),p=this.player,stun=p.stun,shock=p.shock,r=enemyHit.call(this,e,a);if(q&&p.hp>0&&!p.heldBy){p.stun=stun;p.shock=shock;}return r;};
const tick=P.tick;P.tick=function(dt,i={}){const p=this.player,q=state(this),a=this.broxAction179||p.act,playing=this.playing;const step=playing?Math.min(.04,dt):0;if(p.type==='broxton'&&step){if(q.active>0){q.active=Math.max(0,q.active-step);if(!q.active){q.cooldown=C.armorCooldown;q.fade=.25;log(this,'ironWillEnded179');}}else q.cooldown=Math.max(0,q.cooldown-step);q.fade=Math.max(0,q.fade-step);}const r=tick.call(this,dt,i);p.poiseFlash244=Math.max(0,(p.poiseFlash244||0)-step);if(p.nextCombo179){const n=p.nextCombo179;delete p.nextCombo179;if(!p.act&&p.hp>0&&!p.stun&&!p.down)startCombo(this,n);}if(a?.broxGrapple179&&(p.act!==a||this.transition||this.uptownFade||p.hp<=0||!this.enemies.includes(a.victim))){clean(this,a,true);if(p.act===a)p.act=null;}if(p.type==='broxton'){if(p.hp<=0){q.active=0;p.broxPose179=null;}else if(step){const free=!p.act&&!p.walk&&!p.stun&&!p.down&&!p.hold&&!p.heldBy&&!p.jump&&!p.blocking&&!i.attack&&!i.left&&!i.right&&!i.up&&!i.down&&!this.transition&&!this.enemies.some(e=>e.hp>0&&e.act&&Math.abs(e.x-p.x)<300);p.idle179=free?(p.idle179||0)+step:0;p.flex179=free&&p.idle179>5?(p.flex179||0)+step:0;if(p.flex179>55/60){p.flex179=0;p.idle179=0;}}p.ironWillVisual179=q.active;p.ironWillFade179=q.fade*2;if(!p.act?.broxton179)p.broxPose179=null;}return r;};
const before=N.Director148.beforeAI;N.Director148.beforeAI=function(g,e,dt){const p=g.player;if(p.type!=='broxton'||e.hp<=0||e.act||e.stun||e.down||e.heldBy||e.dormant||e.entry||e.fleeing)return before(g,e,dt);const q=state(g),normal=['thug','knifeThug','biker','cop','sato','akari'].includes(e.type);if(armor(g)&&normal&&e.armorSerial179!==q.armorSerial){e.armorSerial179=q.armorSerial;if(Math.random()<.30)e.avoid179=g.time+.8+Math.random()*.5;}if(e.avoid179>g.time&&Math.abs(e.x-p.x)<210){const dx=Math.sign(e.x-p.x)||-p.dir,travel=80*dt;e.x=clamp(e.x+dx*travel,g.bounds.min,g.bounds.max);e.y=clamp(e.y+(e.id%2?1:-1)*25*dt,g.groundBounds.min,g.groundBounds.max);e.walk=1;e.walkPhase=((e.walkPhase||0)+travel/130)%1;return true;}if(!armor(g)&&['knifeThug','biker','sato','akari'].includes(e.type)&&e.cd>0&&Math.abs(e.x-p.x)<140&&!p.act){if(g.time>=(e.broxDecision179||0)){e.broxDecision179=g.time+2;if(Math.random()<.3)e.avoid179=g.time+.45;}if(e.avoid179>g.time){const dx=Math.sign(e.x-p.x)||-p.dir,travel=65*dt;e.x=clamp(e.x+dx*travel,g.bounds.min,g.bounds.max);e.y=clamp(e.y+(e.id%2?1:-1)*22*dt,g.groundBounds.min,g.groundBounds.max);e.walk=1;e.walkPhase=((e.walkPhase||0)+travel/130)%1;return true;}}return before(g,e,dt);};
const reset=P.reset;P.reset=function(...args){if(this.broxAction179)clean(this,this.broxAction179,true);const r=reset.apply(this,args);this.broxton179={active:0,cooldown:0,fade:0,serial:0};return r;};
const report=N.Audit135.report;function debug(g){const q=state(g),a=g.player.act;return{armor:armor(g),remaining:q.active,cooldown:q.cooldown,protected:protectedNow(g),action:a?.name,frame:(a?.t||0)*60,move:a?.move179,lariatFrame:a?.name==='broxRush179'?lariatFrame(a):null,lariatArm:a?.name==='broxRush179'?lariatArm(g,a):null,poiseSpent:!!a?.poiseSpent244,events:q.events||[]};}N.Audit135.report=function(g){return{...report(g),broxton179:debug(g)};};
N.Broxton179={config:C,bodyPolicy,kneeSprite,kneeSprites,kneeContact,backbreakerVictims,outfit179,toss,state,armor,beginArmor,beginGrab,beginBlitz,startCombo,forwardThrowFrame,backbreakerFrame,lariatTravel,lariatFrame,lariatHeight,lariatArm,lariatContact,lariatPoise,protected:protectedNow,clean,debug};
})(typeof window!=='undefined'?window:globalThis);
