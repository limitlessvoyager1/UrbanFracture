/* Broxton grab contacts and front-grab chokeslam, drag, and throw. */
(function(r){'use strict';const N=r.NeonCombat,P=N.Brawler.prototype,C=N.clamp,F=N.Forest125;
const body=N.Broxton179.bodyPolicy;
const config={height:body.size*body.height,width:body.size*body.buildWidth,hopHeight:18,hopStart:37,impact:49,frames:[0,8,12,16,23,30,35,43,46,49,58,70],comboDamage:[6,6,28],comboFrames:[12,12,38],dashReach:70};
function index(a){let i=0;const f=a.t*60;while(i<11&&f>=config.frames[i+1])i++;return i;}
function paintScale(g,f){return 1.46515635*1.10*(g.zone===11?1.12:1)*(N.PCBI316?.is(f)?.82:1)*(f.type==='security'?1.08:1)*(f.poolBoss193?1.02:f.type==='bouncer'?1.10:f.type==='knifeThug'?.92:f.type==='reina'?.912:f.type==='cop'?.94:f.type==='enforcer'?(f.casinoSecurity192?1.1253497942386832:f.routeTruck197?1:1.15):f.type==='boss'?1.20:f.type==='thug'?.92:f.type==='broxton'?1.05:1)*(r.WrestlingArena?.ringScale(g,f.y)??1);}
function hop(a){const f=a.t*60;return f>config.hopStart&&f<config.impact?config.hopHeight*Math.sin(Math.PI*(f-config.hopStart)/(config.impact-config.hopStart)):0;}
// The grip families have different source resolutions. Measure the same
// standing pose in each, then share that calibration with the contact solver.
const gripStandingHeight={navy:611,burgundy:624};
function gripPose(p,i){
 const variant=N.Broxton179.outfit179(p);
 const frame=r.BroxtonChokeslam497Data.variants[variant].frames[i];
 return {...frame,scale:body.standingHeight/gripStandingHeight[variant]};
}
function handPoints(g,p,a){const q=gripPose(p,index(a)),s=paintScale(g,p),z=a.noHop497?0:hop(a);return q.hands.map(([x,y])=>({x:p.x+a.dir179*(x-q.ax)*q.scale*s*config.width,y:a.groundY-z+(y-q.ay)*q.scale*s*config.height}));}
const necks={thug:[0,-112],knifeThug:[0,-117],enforcer:[0,-120],biker:[0,-112],cop:[0,-110],flint:[0,-116],sato:[0,-116],akari:[0,-112],boss:[0,-124],bouncer:[0,-124],security:[0,-126]};
function neck(v){return N.GrabView497?.neckLocal(v)||r.GrabContact497Data?.actors[v.type]?.neckLocal||necks[v.type]||[0,-116];}
function ordinary(g){const p=g.player,h=p.hold,v=h?.victim,old=g.ordinaryGrab497;
 if(!h||h.counter||p.act||p.type!=='broxton'||!v||!r.GrabContact497Data?.actors[v.type]||N.GrabView497&&!N.GrabView497.eligible(v)){if(old?.victim.pairVisual?.ordinary497)old.victim.pairVisual=null;if(old?.victim)delete old.victim.ordinary497;delete p.grip497;g.ordinaryGrab497=null;return;}
 v.ordinary497=true;const n=neck(v),s=paintScale(g,v),dir=h.rear?p.dir:-p.dir,targetY=p.y+n[1]*s;let best=null;
 for(const i of [2,3,4,5,6,7,8,9]){const a={t:config.frames[i]/60,dir179:p.dir,groundY:p.y,noHop497:true},hands=handPoints(g,p,a),mid={x:(hands[0].x+hands[1].x)/2,y:(hands[0].y+hands[1].y)/2},error=Math.abs(mid.y-targetY);if(!best||error<best.error)best={index:i,hands,mid,error};}
 v.x=C(best.mid.x-dir*n[0]*s,g.combatBounds.min+18,g.combatBounds.max-18);v.y=p.y;v.dir=dir;v.walk=0;v.pairVisual={owner:p,cx:v.x,cy:v.y,angle:0,pivot:0,sourceDir:dir,groundY:v.y,neck497:true,ordinary497:true};p.grip497={...best,dir:p.dir};g.ordinaryGrab497={victim:v};
}
const dragSpecial = {
  lift:18,hold:32,slam:41,turn:103,release:127,stride:184,
  keyframes:[0,7,18,32,41,46,54,62,70,78,86,94,103,113,123,127]
};
function grabSpecialFrame(a){
  const frame=a.t*60+1e-7;
  let i=0;
  while(i+1<dragSpecial.keyframes.length&&frame>=dragSpecial.keyframes[i+1])i++;
  return i;
}
function specialPose(p,a){
  const variant=p.broxtonCostume==='burgundy-hood'||r.BroxtonCostume?.hooded(p)?'burgundy':'navy';
  const i=grabSpecialFrame(a),drag=[7,7,8,9,0,1,2,3,1,2,3,1,4,4,5,6],stock=[2,4,6,7];
  const alternate=r.BroxtonDragSpecialArt?.[variant]?.frames[drag[i]];
  if(alternate)return {...alternate,custom:true,hands:[alternate.hand]};
  if(!r.BroxtonChokeslam497Data?.variants[variant])return null;
  const traditional=gripPose(p,stock[i]??9);
  const [left,right]=traditional.hands;
  return {...traditional,hand:[(left[0]+right[0])/2,(left[1]+right[1])/2]};
}
const eased=(n)=>{n=C(n,0,1);return n*n*(3-2*n);};
function choke(g,p,a){
  const v=a.victim,f=a.t*60+1e-7,d=N.Broxton179.config.moves.choke,dir=a.dir179;
  if(!v||!g.enemies.includes(v)||p.hp<=0){N.Broxton179.clean(g,a,true);p.act=null;return;}
  const limits=g.combatBounds;
  const travel=dragSpecial.stride*eased((f-dragSpecial.slam)/(dragSpecial.turn-dragSpecial.slam))+
    25*eased((f-dragSpecial.turn)/(dragSpecial.release-dragSpecial.turn));
  p.x=C(a.fromX+dir*travel,limits.min+44,limits.max-44);
  p.grappleZ=0;
  p.broxPose179=null;
  a.choke497=true;
  if(a.launched179){
    p.x=a.dragReleaseX497;
    return;
  }

  const q=specialPose(p,a),s=paintScale(g,p);
  const visibleGrip=q?{
    x:p.x+dir*(q.hand[0]-q.ax)*q.scale*s*config.width,
    y:a.groundY+(q.hand[1]-q.ay)*q.scale*s*config.height
  }:{
    x:p.x+dir*(f<dragSpecial.hold?58:26),
    y:a.groundY-(f<dragSpecial.hold?195:f<dragSpecial.slam?110:f<dragSpecial.turn?44:123)
  };
  const n=neck(v),bodyScale=paintScale(g,v),facing=-dir;
  const nx=n[0]*bodyScale*facing,ny=n[1]*bodyScale;
  const radius=Math.max(1,Math.hypot(nx,ny));
  const liftFromFloor=f<dragSpecial.turn?a.groundY-visibleGrip.y:45;
  const floorAngle=dir*Math.acos(C(liftFromFloor/radius,0,.85))-Math.atan2(nx,-ny);
  const drop=eased((f-dragSpecial.hold)/(dragSpecial.slam-dragSpecial.hold));
  const pivot=eased((f-dragSpecial.turn)/(dragSpecial.release-dragSpecial.turn));
  const angle=floorAngle*drop*(1-.48*pivot);
  const rootX=visibleGrip.x-(nx*Math.cos(angle)-ny*Math.sin(angle));
  const shift=C(rootX,limits.min+18,limits.max-18)-rootX;
  const planted=C(p.x+shift,limits.min+18,limits.max-18);
  visibleGrip.x+=planted-p.x;
  const cx=rootX+planted-p.x;
  p.x=planted;
  const cy=visibleGrip.y-(nx*Math.sin(angle)+ny*Math.cos(angle));
  delete v.ordinary497;
  v.x=cx;v.y=a.groundY;v.dir=facing;v.walk=0;v.act=null;v.flight=null;v.heldBy=p;v.grappleZ=0;
  v.pairVisual={owner:p,action:a,cx,cy,angle,pivot:0,sourceDir:facing,groundY:a.groundY,neck497:true};
  a.hands497=[visibleGrip];
  a.neck497={x:cx+nx*Math.cos(angle)-ny*Math.sin(angle),y:cy+nx*Math.sin(angle)+ny*Math.cos(angle)};
  if(f>=dragSpecial.slam&&!a.events179.has('slam')){
    a.events179.add('slam');
    const hp=v.hp,damage=Math.min(42,Math.max(0,hp-1));
    if(damage>0)F.hit(g,a,v,damage,false,{action169:a,damageEvent169:'slam'});
    a.slamDamage497=Math.max(0,hp-v.hp);
    g.shake=Math.max(g.shake,10);
    g.effects.push({kind:'dust',x:cx,y:a.groundY,life:.28});
    g.event('powerSlam',{dragSpecial:true});
  }
  if(f<dragSpecial.release)return;
  const releasePose=v.pairVisual;
  a.dragReleaseX497=p.x;
  F.hit(g,a,v,Math.max(1,d.damage-(a.slamDamage497||0)),false,{action169:a,damageEvent169:'toss'});
  v.pairVisual=releasePose;
  N.Broxton179.toss(g,a,d);
  if(v.flight){
    v.flight.dragSpecial=true;
    v.flight.dragDir=dir;
    v.flight.total=.34;
    v.flight.startZ=Math.max(0,a.groundY-cy);
    v.flight.startAngle=angle;
  }
}

const proneLandings=new WeakMap();
const markProneLanding=(v,flight)=>proneLandings.set(v,flight.dragDir);
const knockDown=P.knockDown;
P.knockDown=function(v,...args){
  const dir=proneLandings.get(v);
  proneLandings.delete(v);
  const out=knockDown.call(this,v,...args);
  if(dir){
    v.dragProne497={dir,serial:v.knockSerial};
    v.pairVisual=null;
    v.grappleZ=v.grappleAngle=v.grapplePivot=0;
    v.dir=dir;
  }
  if(v.hp>0&&v.dragProne497&&v.knockSerial!==v.dragProne497.serial)delete v.dragProne497;
  return out;
};
const advanceDefeated=P.advanceDefeated;
P.advanceDefeated=function(v,dt){
  const f=v.flight;
  if(f?.dragSpecial&&f.t+dt>=f.total)markProneLanding(v,f);
  return advanceDefeated.call(this,v,dt);
};
const advanceDown=P.advanceDown;
P.advanceDown=function(v,dt){
  const out=advanceDown.call(this,v,dt);
  if(v.hp>0&&!v.down)delete v.dragProne497;
  return out;
};

const riseFrames=[.07,.15,.24,.36,.49];
function proneStage(v){
  if(v.heldBy)return null;
  const f=v.flight;
  if(f?.dragSpecial&&v.pairVisual&&f.t>=f.total*.68){
    const u=C((f.t/f.total-.68)/.32,0,1);
    return {index:u<.68?0:1,dir:f.dragDir,air:u};
  }
  const q=v.dragProne497;
  if(!q||f||(v.hp>0&&(!v.down||q.serial!==v.knockSerial)))return null;
  const remaining=v.downTotal-v.downAge;
  const rise=v.hp>0&&!v.grappleSession119?.active;
  const step=rise?riseFrames.findIndex(end=>remaining<end):-1;
  return {index:step<0?1:6-step,dir:q.dir};
}
const previousFlightContacts=P.flightContacts;
P.flightContacts=function(v,flight){
  if(!flight.dragSpecial)return previousFlightContacts.call(this,v,flight);
  const past=flight.lastDragX??flight.from;
  flight.lastDragX=v.x;
  const lo=Math.min(past,v.x)-35,hi=Math.max(past,v.x)+35,dir=Math.sign(flight.to-flight.from)||this.player.dir;
  if(flight.from!==flight.to)for(const target of this.enemies){
    if(target===v||target.hp<=0||target.down||target.flight||target.dormant||target.fleeing||
       target.heldBy||target.entry||target.entering||target.liftEntry||target.grappleSession119?.active||
       target.inv>0||target.wakeInv>0||this.bossProtected(target)||flight.hits.has(target.id)||
       target.x<lo||target.x>hi||Math.abs(target.y-v.y)>=23)continue;
    flight.hits.add(target.id);
    this.damage(target,flight.collateral,dir,true,{attacker:this.player,force:true});
  }
  if(flight.t>=flight.total)markProneLanding(v,flight);
};
const damage=P.damage;P.damage=function(target,amount,dir,knock,o={}){const p=this.player,a=p.act,before=a?.armorHits,hp=p.hp,out=damage.call(this,target,amount,dir,knock,o);const pv=target.pairVisual,session=N.GrappleRecovery119.active(target);if(p.type==='broxton'&&target!==p&&pv?.owner===p&&pv.action===p.act&&pv.action?.victim===target&&session?.attacker===p&&session.action===pv.action&&!target.flight&&!target.down)target.x=pv.cx;if(target===p&&p.type==='broxton'&&a?.name==='broxGrabDash'&&before>0&&a.armorHits<before&&p.hp<hp&&p.act===a)p.armorHit497={at:this.time,until:this.time+.18,action:a};return out;};
const command=P.command;P.command=function(key,input={}){const p=this.player,previous=p.act,inv=p.inv,out=command.call(this,key,input);if(p.type==='broxton'&&p.act!==previous&&p.act?.name==='broxGrabDash'){p.inv=Math.min(p.inv,inv);p.act.armorHits=1;}return out;};
const tick=P.tick;P.tick=function(dt,i={}){const p=this.player,a=p.act,zone=this.zone,out=tick.call(this,dt,i);if(a?.choke497&&(p.act!==a||zone!==this.zone||this.transition)){p.grappleZ=0;if(a.victim?.pairVisual?.action===a)a.victim.pairVisual=null;}if(p.armorHit497?.until<=this.time)delete p.armorHit497;if(this.playing&&!this.transition)ordinary(this);else if(this.ordinaryGrab497?.victim.pairVisual?.ordinary497)this.ordinaryGrab497.victim.pairVisual=null;return out;};
N.Broxton497={config,index,hop,gripPose,handPoints,paintScale,neck,choke,ordinary,specialPose,grabSpecialFrame,dragSpecial,proneStage};
})(globalThis);
