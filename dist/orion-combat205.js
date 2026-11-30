
(function(root){'use strict';const N=root.NeonCombat,O=N.Orion205,P=N.Brawler.prototype,F=N.Forest125,{clamp}=N,C=O.config;
const boostSlam={takeoff:10,overhead:34,release:46,slam:59,stomp:74,rebound:79,land:109,total:126,height:196,bounce:42};
const wallRush={takeoff:8,speed:1200,height:98,rebound:104,landing:34,damage:34,collateral:8,depth:34};
const def=(start,active,recovery,extra={})=>({start,active,recover:start+active,total:start+active+recovery,...extra});
C.combo={damage:[5,6,7,12],frames:[19,21,25,55],hit:[11,13,16,23],reach:[86,92,100,111],active:[4,4,5,6]};
C.moves={grab:def(30,4,74,{total:108,recover:78,release:74,hits:[[30,4],[42,5],[54,5],[74,14]]})};Object.assign(C.moves,{blast:def(72,6,30,{liftAt:10,shockAt:24,release:72,hits:[[72,30]]}),robo:def(34,4,78,{total:116,recover:80,release:76,hits:[[34,12],[56,12],[76,6]]}),piston:def(boostSlam.slam,boostSlam.stomp-boostSlam.slam+1,boostSlam.total-boostSlam.stomp-1,{recover:boostSlam.land,release:boostSlam.release,hits:[[boostSlam.slam,12],[boostSlam.stomp,16]]}),inverted:def(70,5,54,{recover:95,release:70,hits:[[70,34]]}),counter:def(18,4,28,{release:18,hits:[[18,24]]})});C.airMoves={airNeutral:def(8,5,14),airKnee:def(8,14,12),airDown:def(15,6,24)};C.dodge=def(5,12,12);
const valid=(g,e)=>e&&g.enemies.includes(e)&&e.hp>0&&!e.dormant&&!e.fleeing&&!g.bossProtected(e);
function once(a,key,at,fn){if(a.t*60+1e-7>=at&&!a.events205.has(key)){a.events205.add(key);fn();}}
// Reserve recursive contacts only while native admission runs. Rejected contacts
// remain eligible on later ticks of the move's existing active window.
const pendingHits228=new WeakMap();
function hit(g,a,e,damage,key,{paired=false,knock=false,electric=false,force=false}={}){const id=key+':'+e?.id;let pending=pendingHits228.get(a);if(!valid(g,e)||a.hits228.has(id)||pending?.has(id))return false;if(!pending)pendingHits228.set(a,pending=new Set());pending.add(id);if(paired)e.inv=0;const block=e.blockFlash,hp=e.hp,defense=e.defense,blockCount=e.blockCount,lastBlockAt=e.lastBlockAt;let result;
 try{result=g.damage(e,damage,a.dir205,knock&&!paired,{attacker:g.player,action169:a,damageEvent169:key,airborne:g.player.jump>0,force:force||paired,...(paired?{force:true,grab:true,ground:true,deferDefeat97:true}: {})});}finally{pending.delete(id);if(!pending.size)pendingHits228.delete(a);}
 if(result||e.hp<hp||e.blockFlash>block||e.blockCount!==blockCount||e.lastBlockAt!==lastBlockAt||e.defense<defense)a.hits228.add(id);
 if(result){a.connected205=true;if(electric){O.shock?.(g,e,a,key);e.electricHit400={at:g.time,until:g.time+.65,key};if(key==='laser')e.laserBurn400={at:g.time,until:g.time+1.2};}if(paired){e.forestLock125=a;e.act=null;e.walk=0;}g.event('orionImpact205',{kind:a.kind205,key,victim:e.id});}else if(e.blockFlash>block)a.connected205=true;return result;}
function height(e){return e.flight?40:e.grappleZ||e.introZ||((e.jump||0)>0?Math.sin(clamp(e.jump/.68,0,1)*Math.PI)*94:0);}
function box(g,a){const p=g.player,k=a.kind205,n=a.stage205||1,reach=k==='combo'?C.combo.reach[n-1]:k==='airKnee'?94:k==='airDown'?78:88,down=k==='airDown';return{x:p.x+p.dir*(down?34:reach*.66),y:a.groundY,z:height(p)+(down?32:k==='airKnee'?68:92)*O.verticalScale(p),rx:down?30:reach*.36,depth:24,rz:down?42:36,origin:[p.x,a.groundY],limb:k==='combo'&&n===4||down?'robotic right fist':k==='airKnee'?'forward knee':'kicking foot'};}
function melee(g,a,damage,key,{launch=false,electric=false,down=false}={}){const p=g.player,b=box(g,a);a.box228=b;for(const e of g.enemies){if(!valid(g,e)||e.down||e.flight||e.heldBy||Math.abs(e.y-b.y)>b.depth)continue;const z=height(e),torso=z+75;if(Math.abs(e.x-b.x)>b.rx+18||Math.abs(torso-b.z)>b.rz+42)continue;if(down&&p.jump>.34)continue;if(hit(g,a,e,damage,key,{electric,knock:false})&&launch)launchTarget(g,a,e,180,4);}}
function kneeContact(g,p,a,fromX){
 const scale=N.Plane304?.scale(g,p)??F.scale(p),elevation=N.Plane304?.height(g,p)??height(p);
 const reach=51*scale,low=elevation+18*scale*O.verticalScale(p),high=elevation+90*scale*O.verticalScale(p);
 a.box228={x:p.x+a.dir205*reach/2,y:a.groundY,z:(low+high)/2,rx:reach/2,rz:(high-low)/2,depth:26,limb:'forward knee'};
 for(const e of g.enemies){
  if(!valid(g,e)||e.down||e.heldBy||e.flight||Math.abs(e.y-a.groundY)>26)continue;
  const target=N.Plane304?.scale(g,e)??F.scale(e),z=N.Plane304?.height(g,e)??height(e);
  const dx=(e.x-p.x)*a.dir205,previous=(e.x-fromX)*a.dir205;
  if(dx< -10*target||Math.min(dx,previous)>reach+17*target||high<z+23*target||low>z+130*target)continue;
  hit(g,a,e,12,'air');
 }
}
function launchTarget(g,a,v,travel=170,collateral=4){if(!v||v.hp<=0)return false;const p=g.player,pv=v.pairVisual,visualHeight=pv?Math.max(0,a.groundY-(pv.cy+90*F.scale(v))):height(v),visualAngle=pv?.angle||0;if(p.hold?.victim===v)g.release(p);v.pairVisual=null;v.grappleZ=v.grappleAngle=v.grapplePivot=0;v.forestLock125=null;v.inv=0;v.stun=0;const result=g.launch(v,a.dir205,0,collateral,'palm');if(v.flight){v.flight.to=clamp(v.x+a.dir205*travel,g.bounds.min+12,g.bounds.max-12);v.flight.total=.45;v.flight.startZ=visualHeight;v.flight.startAngle=visualAngle;v.flight.orion228={cap:2,damaged:new Set()};v.orionDebt205=!!v.deferredDamage97;}a.released205=true;return result;}
function hold(g,a,hx=43,hy=-101,angle=0,lift=0,anchor=[0,-90],attachFrames=18){const p=g.player,v=a.victim,ps=F.scale(p),u=clamp(a.t*60/attachFrames,0,1),targetX=p.x+a.dir205*hx*ps;v.x=clamp(a.vx+(targetX-a.vx)*u,g.bounds.min+12,g.bounds.max-12);v.y=a.groundY;v.act=null;v.walk=0;v.flight=null;v.dir=a.vdir;v.forestLock125=a;v.grappleZ=v.grappleAngle=v.grapplePivot=0;const hand={x:v.x,y:a.groundY+(hy*O.verticalScale(p)-lift)*ps};const prev=a.neckStart205;
if(prev){const u=smoothStep(a.t*60/8);hand.y=mix(prev.cy,hand.y,u);angle=mix(prev.angle*a.dir205,angle,u);anchor=anchor.map((q,i)=>mix(prev.anchor205[i],q,u));}
a.grip228=hand;v.pairVisual={owner:p,action:a,orion205:true,cx:hand.x,cy:hand.y,angle:angle*a.dir205,pivot:0,sourceDir:a.vdir,groundY:a.groundY,anchor205:anchor};}
function ground(g,a,x=a.victim?.x){const v=a.victim;if(!v)return;if(g.player.hold?.victim===v)g.release(g.player);v.pairVisual=null;v.forestLock125=null;g.knockDown(v,a.dir205,1.8,true);F.floor(g,a,x);a.grounded205=true;a.released205=true;}
function clean(g,a,interrupted=false){if(!a?.orion228||a.cleaned205)return;a.cleaned205=true;const p=g.player,v=a.victim;if(v){if(p.hold?.victim===v)g.release(p);if(v.heldBy===p)v.heldBy=null;if(v.forestLock125===a)v.forestLock125=null;v.pairVisual=null;v.grappleZ=v.grappleAngle=v.grapplePivot=0;if(v.flight)v.orionDebt205=!!v.deferredDamage97;else{F.settle(g,v,a.dir205);if(g.enemies.includes(v)&&!v.down&&a.t>.12)ground(g,a,v.x);if(v.down)v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.35);}if(p.orionPair205===a)p.orionPair205=null;}p.orionPose205=null;p.grappleZ=p.grappleAngle=p.grapplePivot=0;}
function protect(g){const p=g.player,a=p.act;return p.type==='orion'&&!!a?.orion228&&!!a.victim&&!a.cleaned205&&!a.released205;}
function pair(g,kind){const p=g.player,v=p.hold?.victim,rush205=kind==='wallRush'?planWallRush(g,p):null,d=rush205?.def||C.moves[kind];if(!d||O.locked(g)||!valid(g,v)||p.act||p.stun||p.down||p.cd>0||p.heldBy||p.jump)return false;g.cancelCharge();
 const grip=v.pairVisual;
 const neckStart205=grip?.orionChoke205?{cy:grip.cy,angle:grip.angle,anchor205:grip.anchor205}:null;
 return !!O.begin(g,kind,d,{victim:v,neckStart205,...(rush205&&{rush205})});}
N.GrappleRecovery119.moves.add('orionPair205');
const holdAction=P.holdAction;P.holdAction=function(key,input={}){const p=this.player,h=p.hold;if(p.type!=='orion'||!h)return holdAction.call(this,key,input);if(key==='attack'){const rel=((input.right?1:0)-(input.left?1:0))*p.dir;return pair(this,rel?(h.rear?(rel>0?'wallRush':'piston'):(rel>0?'blast':'robo')):'grab');}if(key==='special')return O.specialPair?.(this)||false;return holdAction.call(this,key,input);};
function combo(g,n){n=clamp(Math.trunc(n)||1,1,4);return O.begin(g,'combo',def(C.combo.hit[n-1],C.combo.active[n-1],C.combo.frames[n-1]-C.combo.hit[n-1]-C.combo.active[n-1]),{stage205:n});}
const command=P.command;P.command=function(key,input={}){const p=this.player;if(p.type!=='orion')return command.call(this,key,input);if(O.locked(this))return false;p.idle205=0;if(p.heldBy||p.down||p.shock||p.stun)return command.call(this,key,input);const q=N.Charge130.state(p);if(['Charging','FullyCharged','Releasing'].includes(q.state)&&!this.chargeDispatch130)return command.call(this,key,input);
 if(p.act?.orion228){if(key==='attack'&&p.act.kind205==='combo'&&p.act.stage205<4&&p.act.t*60>=4)p.act.queued205=true;return false;}if(p.act)return command.call(this,key,input);if(p.hold)return this.holdAction(key,input);if(p.cd>0||p.sticky166||p.standingLock>0)return command.call(this,key,input);
 if(key==='counter'){const facing=p.dir,r=command.call(this,key,input);if(p.catchUntil>this.time&&!p.blocking){p.counterFacing=facing;p.runDir=0;p.boostV205=0;p.walk=0;}return r;}
 if(key==='special')return O.special?.(this,input)||false;
 if(key==='dodge'&&!p.jump){if(p.dodgeCd>0||p.defense<(N.Energy316?N.Energy316.defensive(this,'dodge',25):25))return false;this.cancelCharge();this.spendDefense((N.Energy316?N.Energy316.defensive(this,'dodge',25):25));p.dodgeCd=2;return !!O.begin(this,'dodge',C.dodge,{retreat205:-p.dir});}
 if(key==='attack'){if(p.jump){if(p.airHit)return false;p.airHit=true;const forward=((input.right?1:0)-(input.left?1:0))*p.dir>0,kind=input.down?'airDown':p.jumpNeutral&&!forward?'airNeutral':'airKnee',d={...C.airMoves[kind]},vx=kind==='airNeutral'?0:p.dir*C.air;d.total=Math.max(d.total,p.jump*60+(kind==='airDown'?24:14));const near=this.enemies.filter(e=>valid(this,e)&&!e.down&&(e.x-p.x)*p.dir>0&&Math.abs(e.y-p.y)<26).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];p.jumpVy=0;p.jumpVx=vx;return !!O.begin(this,kind,d,{airVelocity228:vx,airStop228:near?p.x+p.dir*Math.max(0,(near.x-p.x)*p.dir-27):null});}if(this.time<=p.blitzUntil&&p.blitzRecovery<=0)return O.meteor?.(this)||false;return !!combo(this,p.chain205&&p.chain205.until>this.time?p.chain205.n:1);}return command.call(this,key,input);};
const damage=P.damage;P.damage=function(e,n,dir,knock,options={}){if(e===this.player&&protect(this)&&!options.stageHazard&&!options.hazard179&&!options.labFire168&&!options.labHazard166)return false;
 if(this.player.type==='orion'&&n>0&&options.force&&!options.attacker){for(const v of this.enemies){const f=v.flight,q=f?.orion228;if(!q||!f.hits.has(e.id)||Math.abs(e.x-v.x)>=35||Math.abs(e.y-v.y)>=23)continue;if(q.damaged.size>=q.cap)return false;q.damaged.add(e.id);break;}}
 const a=this.player.act,chargeBefore=this.player.type==='orion'&&(['Charging','FullyCharged','Releasing'].includes(this.player.charge130?.state)||a?.kind205==='repair'),heldBefore=this.player.physicalAttack,r=damage.call(this,e,n,dir,knock,options);if(e===this.player&&r&&chargeBefore&&heldBefore&&(this.player.stun||this.player.down||this.player.act!==a))this.player.chargeReleaseRequired228=true;if(e===this.player&&a?.orion228&&this.player.act!==a){clean(this,a,true);this.player.orionPose205=null;}return r;};
function markElectricHit(g,e,transfers=true){
 if(e.flight){e.flight.orionElectric205=true;return;}
 const fall=e.down>0?e.knockSerial:null;
 const contact=transfers&&fall!=null&&!e.landed&&e.fallFrom!==e.fallTo
  ?{hits:new Set(),from:e.fallFrom,to:e.fallTo,collateral:0,orionElectric205:true}:null;
 e.orionHitShock205={until:g.time+.32,fall,contact};
}
function flightElectricContact(g,source,flight,target){
 if(!flight.orionElectric205)return false;
 // The launch collider uses ground-plane depth. Electricity also needs body overlap.
 const body=N.Plane304?.scale(g,target)??F.scale(target);
 const sourceZ=N.Plane304?.height(g,source)??0,targetZ=N.Plane304?.height(g,target)??0;
 if(sourceZ>targetZ+110*body||sourceZ+75*F.scale(source)<targetZ)return false;
 const hp=target.hp,dir=Math.sign(flight.to-flight.from),damage=flight.collateral+6;
 const landed=g.damage(target,damage,dir,true,{force:true,attacker:g.player,electric:true});
 if(landed||target.hp<hp){
  O.shock?.(g,target,null,'flightTransfer205',true);
  markElectricHit(g,target,false);
  (g.orionElectric205??=[]).push({kind:'transfer205',x:source.x,y:source.y-sourceZ-50,
   to:target.x,toY:target.y-targetZ-65,at:g.time,life:.19});
  g.event('orionFlightTransfer205',{from:source.id,victim:target.id,damage});
 }
 return true;
}
const smoothStep=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const mix=(a,b,u)=>a+(b-a)*u;
const frontGripR={shoulder:[144,130],wrist:[138,66],cut:[[116,41],[150,41],[149,88],[147,106],[152,122],[148,134],[131,135],[116,108]]};
const frontGripL={shoulder:[144,129],wrist:[142,66],cut:[[122,41],[151,41],[151,90],[147,107],[152,122],[149,134],[132,135],[121,108]]};
const frontGripArt=dir=>dir>0?frontGripR:frontGripL;
const frontGripAngle=-.77,frontGripScale=128/190;
function neckSocket(dir,front=false){
 if(front){
  const {shoulder:[sx,sy],wrist:[wx,wy]}=frontGripArt(dir);
  const dx=wx-sx,dy=wy-sy,c=Math.cos(frontGripAngle),s=Math.sin(frontGripAngle);
  return {x:-dir*(sx+dx*c-dy*s-160)*frontGripScale,y:(sy+dx*s+dy*c-280)*frontGripScale};
 }
 const shear=dir>0?.40:.20;
 return {x:(dir>0?-14:-12)+dir*144*shear,y:-144,shear:dir*shear};
}
function neckAnchor(v){return [v.type==='enforcer'?4:7,-109];}
function liftNeck(g,p){
 const h=p.hold,v=h?.victim;
 if(!v||h.counter||v.heldBy!==p||p.act||p.down||p.stun||!valid(g,v))return;
 const u=smoothStep((h.age||0)/.13),ps=F.scale(p),vs=F.scale(v),dir=p.dir,front=!h.rear,socket=neckSocket(dir,front),anchor=neckAnchor(v);
 const x=p.x+mix(dir*32,socket.x*ps,u);
 const struggleAge=front?h.age||0:0;
 const tilt=front?.43+.08*Math.sin(struggleAge*13):.10;
 const cy=p.y+mix(anchor[1]*vs,socket.y*ps*O.verticalScale(p),u);
 v.x=clamp(x,g.bounds.min+12,g.bounds.max-12);v.y=p.y;
 v.pairVisual={owner:p,orion205:true,orionChoke205:true,frontChoke205:front,struggleAge,cx:x,cy,angle:-tilt*dir*u,pivot:0,sourceDir:v.dir,groundY:p.y,anchor205:anchor};
}
const acquire=P.acquireGrab;
P.acquireGrab=function(...args){
 const accepted=acquire.apply(this,args);
 if(accepted&&this.player.type==='orion')liftNeck(this,this.player);
 return accepted;
};
const release=P.release;
P.release=function(p){
 const v=p.hold?.victim,pair=v?.pairVisual;
 const out=release.call(this,p);
 if(pair?.orionChoke205&&v.pairVisual===pair)v.pairVisual=null;
 return out;
};
const ascentBoots={L:[[-1,-32],[5,-18]],R:[[-12,-18],[1,-38]]};
const throwBoots={L:[[-22,-2],[45,-1]],R:[[-50,-1],[24,-1]]};
const hoverBoots={L:[[-1,-29],[5,-18]],R:[[-25,-28],[25,-18]]};
function boostPose(a){
 const f=a.t*60+1e-7,d=a.dir205<0?'L':'R',b=boostSlam;
 if(f<b.takeoff)return {family:'extra',index:d==='L'?4:0,state:'boost-grip',boots:[[10,0],[-15,0]]};
 if(f<b.overhead)return {family:'grapple-'+d,index:11,state:'boost-ascent',boots:ascentBoots[d]};
 if(f<b.release)return {family:'extra',index:d==='L'?5:1,state:'boost-overhead',boots:d==='L'?[[-36,-1],[12,-1]]:[[-27,-1],[21,-1]]};
 if(f<b.slam)return {family:'grapple-'+d,index:10,state:'boost-throw',boots:throwBoots[d]};
 if(f<b.stomp)return {family:'core-'+d,index:24,state:'boost-descent',boots:d==='L'?[[-47,-1],[34,-1]]:[[-42,-1],[42,-1]]};
 if(f<b.rebound)return {family:'grapple-'+d,index:10,state:'boost-stomp',boots:throwBoots[d]};
 if(f<b.land)return {family:'grapple-'+d,index:14,state:'boost-hover',boots:hoverBoots[d]};
 return {family:'grapple-'+d,index:13,state:'boost-landing',boots:[[-27,0],[24,0]]};
}
function setupBoostFlight(g,v,to,startZ,total,arc=0){
 v.down=0;v.stun=0;v.act=null;v.walk=0;v.pairVisual=null;
 v.flight={style:'palm',bornAt:g.time,from:v.x,to,t:0,total,
  startAngle:0,startZ,arc,descending:!arc,hits:new Set(),collateral:0};
 return v.flight;
}
function planWallRush(g,p){
 const dir=p.dir,arena=g.combatBounds||g.bounds;
 const min=Math.max(g.camera,arena.min,g.bounds.min),max=Math.min(g.camera+960,arena.max,g.bounds.max);
 const edge=dir>0?max:min;
 const travel=Math.max(0,(edge-p.x)*dir-65);
 const impact=wallRush.takeoff+Math.max(5,Math.ceil(travel*60/wallRush.speed));
 const land=impact+wallRush.landing;
 return {edge,travel,impact,land,camera:g.camera,def:def(impact,1,land-impact+9,{recover:land,release:impact})};
}
function rushPose(a){
 const f=a.t*60+1e-7,dir=a.dir205,side=dir<0?'L':'R',family='grapple-'+side;
 if(f<wallRush.takeoff)return{family:'extra',index:dir<0?4:0,state:'boost-grip'};
 if(f<a.rush205.impact)return{family,index:11,state:'rush-flight',boots:ascentBoots[side]};
 if(f<a.rush205.impact+4)return{family,index:10,state:'rush-impact',boots:throwBoots[side]};
 if(f<a.rush205.land)return{family,index:14,state:'rush-rebound',boots:hoverBoots[side]};
 return{family,index:13,state:'rush-land'};
}
function sweepWallRush(g,a,from,to){
 const dir=a.dir205,lead=(to-from)*dir;
 for(const e of g.enemies){
  if(e===a.victim||!valid(g,e)||e.down||e.flight||e.heldBy||e.pairVisual||e.forestLock125||e.phaseTransition||e.act?.scripted||e.wakeInv)continue;
  if(Math.abs(e.y-a.groundY)>wallRush.depth||(N.Plane304?.height(g,e)??height(e))>65)continue;
  const distance=(e.x-from)*dir;
  if(distance< -20||distance>lead+25||(e.x-a.rush205.edge)*dir>0||!hit(g,a,e,wallRush.collateral,'rush-collateral',{force:true}))continue;
  if(e.hp>0){
   const room=Math.max(0,(a.rush205.edge-e.x)*dir-12);
   setupBoostFlight(g,e,e.x+dir*Math.min(120,room),0,.38,49);
  }
  g.event('orionWallRush205',{phase:'collateral',victim:e.id});
 }
}
function advanceWallRush(g,p,a){
 const r=a.rush205,v=a.victim,dir=a.dir205,f=a.t*60+1e-7,k=F.scale(p);
 if(!a.released205){
  if(!valid(g,v)||p.hold?.victim!==v){clean(g,a,true);return;}
  const previousX=p.x,u=clamp((f-wallRush.takeoff)/(r.impact-wallRush.takeoff),0,1);
  const dip=clamp((f-wallRush.takeoff)/5,0,1);
  p.x=a.fromX+dir*r.travel*u;
  p.grappleZ=wallRush.height*smoothStep(f/(wallRush.takeoff+5));
  const socket=neckSocket(dir),pose=rushPose(a);
  const hand=root.Orion384Data?.families[pose.family]?.frames[pose.index]?.hand||(dir>0?[24,-58]:[-24,-56]);
  hold(g,a,mix(dir*socket.x,dir*hand[0],dip),mix(socket.y,hand[1],dip),-.18*dip,p.grappleZ/k,[7,-105],wallRush.takeoff);
  Object.assign(v.pairVisual,{rushCarry205:true,struggleAge:a.t});
  if(f>=wallRush.takeoff)sweepWallRush(g,a,previousX,f<r.impact?v.x:r.edge-dir*18);
  if(f<r.impact)return;

  r.impactX=p.x;
  r.height=p.grappleZ;
  const victimZ=Math.max(25,a.groundY-v.pairVisual.cy-82*F.scale(v));
  hit(g,a,v,wallRush.damage,'rush-wall',{paired:true});
  if(p.hold?.victim===v)g.release(p);
  v.heldBy=null;v.forestLock125=null;
  a.released205=true;
  const min=Math.max(g.camera+12,g.bounds.min),max=Math.min(g.camera+948,g.bounds.max);
  v.x=v.prevX=clamp(r.edge-dir*18,min,max);
  setupBoostFlight(g,v,clamp(v.x-dir*30,min,max),victimZ,.32).startAngle=-.36*dir;
  p.grappleZ=r.height;
  O.effect(g,'wallRush205',r.edge-dir*5,a.groundY-victimZ-72,{dir,life:.32});
  g.shake=Math.max(g.shake||0,12);
  g.event('powerSlam');
  g.event('orionWallRush205',{phase:'impact',victim:v.id,edge:r.edge});
 }
 if(f>=r.impact){
  const u=clamp((f-r.impact)/(r.land-r.impact),0,1);
  p.x=clamp(r.impactX-dir*wallRush.rebound*(1-(1-u)**3),g.bounds.min,g.bounds.max);
  p.grappleZ=r.height*(1-smoothStep(u))+Math.sin(Math.PI*u)*25;
  once(a,'rush-land',r.land,()=>g.event('orionWallRush205',{phase:'land',victim:v.id}));
 }
}
function advanceBoostSlam(g,p,a){
 if(a.cleaned205)return;
 const b=boostSlam,v=a.victim,f=a.t*60+1e-7,dir=a.dir205,ps=F.scale(p);
 if(!a.released205&&!valid(g,v)){clean(g,a,true);return;}

 const safe=x=>clamp(x,g.bounds.min+17,g.bounds.max-17);
 const climb=smoothStep((f-b.takeoff)/(b.overhead-b.takeoff));
 p.x=safe(a.fromX+dir*38*climb);
 const peak=b.height-(b.height-17)*clamp((f-b.slam)/(b.stomp-b.slam),0,1)**2;
 p.grappleZ=f<b.overhead?b.height*climb:peak;
 if(f>=b.rebound){
  const u=clamp((f-b.rebound)/(b.land-b.rebound),0,1);
  p.x=safe(a.boostDropX205-dir*95*smoothStep(u));
  p.grappleZ=u===1?0:17*(1-u)+Math.sin(Math.PI*u)*53;
 }
 p.jumpVx=p.jumpVy=0;
 if(f<b.release){
  const raise=smoothStep((f-(b.overhead-6))/9),socket=neckSocket(dir);
  const carry=smoothStep((f-b.takeoff)/13);
  const handX=mix(mix(dir*socket.x,36,carry),dir>0?7:9,raise);
  const handY=mix(mix(socket.y,-90,carry),-145,raise);
  hold(g,a,handX,handY,-1.36*raise,p.grappleZ/ps,[7,mix(-109,-80,raise)]);
  return;
 }
 once(a,'boost-release',b.release,()=>{
  a.boostDropX205=p.x;
  const pv=v.pairVisual;
  const z=pv?Math.max(0,p.y-pv.cy+(pv.anchor205?.[1]??-80)*F.scale(v)):p.grappleZ;
  const zBeforeRelease=p.grappleZ;
  if(p.hold?.victim===v)g.release(p);
  p.grappleZ=zBeforeRelease;
  a.released205=true;
  setupBoostFlight(g,v,a.boostDropX205,z,(b.slam-b.release)/60);
  g.event('orionBoostSlam205',{phase:'release',victim:v.id});
 });
 if(f<b.slam&&v.flight){
  const u=clamp((f-b.release)/(b.slam-b.release),0,1);
  v.x=mix(v.flight.from,v.flight.to,smoothStep(u));v.flight.t=v.flight.total*u*u;v.flight.bornAt=g.time;
 }
 once(a,'boost-slam',b.slam,()=>{
  v.x=v.prevX=a.boostDropX205;
  v.flight=null;
  hit(g,a,v,a.def228.hits[0][1],'boost-slam',{paired:true});
  g.knockDown(v,dir,1.8,true);
  setupBoostFlight(g,v,a.boostDropX205,0,(b.stomp-b.slam)/60,b.bounce);
  v.flight.from=v.flight.to=a.boostDropX205;
  O.effect(g,'boostSlam205',v.x,v.y,{radius:55,life:.28});
  g.event('powerSlam');
  g.event('orionBoostSlam205',{phase:'bounce',victim:v.id});
 });
 if(f>=b.slam&&f<b.stomp&&v.flight){
  const u=clamp((f-b.slam)/(b.stomp-b.slam),0,1);
  v.flight.t=v.flight.total*u;v.flight.bornAt=g.time;
 }
 once(a,'boost-stomp',b.stomp,()=>{
  v.flight=null;v.x=v.prevX=a.boostDropX205;
  hit(g,a,v,a.def228.hits[1][1],'boost-stomp',{paired:true});
  F.settle(g,v,dir);
  ground(g,a,a.boostDropX205);
  O.effect(g,'boostSlam205',v.x,v.y,{radius:91,life:.38});
  g.shake=Math.max(g.shake||0,10);
  g.event('powerSlam');
  g.event('orionBoostSlam205',{phase:'stomp',victim:v.id});
 });
 once(a,'boost-land',b.land,()=>g.event('orionBoostSlam205',{phase:'land',victim:v.id}));
}
function blastGrab(g,p,a){
 const d=C.moves.blast,v=a.victim,f=a.t*60,dir=a.dir205;
 if(a.released205){
  p.orionPose205=['grapple',f<d.recover?3:f<d.recover+8?1:15];
  return;
 }
 if(!valid(g,v)){clean(g,a,true);return;}
 const rise=clamp((f-d.liftAt)/(d.shockAt-d.liftAt),0,1),lift=rise*rise*(3-2*rise);
 const heat=clamp((f-d.shockAt)/(d.release-d.shockAt),0,1);
 const shear=(dir>0?.38:.19)+.06*heat;
 const raisedX=(dir>0?-14:-12)+dir*144*shear;
 const angle=.33*lift+.025*heat*Math.sin(f*1.65);
 a.blastShear205=dir*shear;
 p.orionPose205=['grapple',f<d.liftAt?0:2];
 const handX=(dir>0?57:55)*(1-lift)+dir*raisedX*lift,handY=(dir>0?-103:-95)*(1-lift)-144*lift;
 hold(g,a,handX,handY,angle);
 once(a,'blast0',d.release,()=>{
  const {x,y}=a.grip228;
  if(!hit(g,a,v,d.hits[0][1],'blast0',{paired:true,electric:true}))return;
  a.blastBurst205={kind:'grabBurst205',x,y,at:g.time,life:20/60,scale:F.scale(p)};
  (g.orionElectric205??=[]).push(a.blastBurst205);
  O.chain?.(g,a,v,9,130,2);
  launchTarget(g,a,v,190,4);
  if(v.flight)v.flight.orionElectric205=true;
  g.event('orionElectricBurst205',{victim:v.id,x,y});
  p.orionPose205=['grapple',3];
 });
}
function advancePair(g,p,a){if(a.kind205==='wallRush'){if(!a.cleaned205)advanceWallRush(g,p,a);return true;}const k=a.kind205,d=C.moves[k],v=a.victim;if(!d||!v||!['blast','robo','piston','inverted','counter'].includes(k))return false;if(k==='blast'){blastGrab(g,p,a);return true;}if(k==='piston'){advanceBoostSlam(g,p,a);return true;}if(!valid(g,v)){clean(g,a,true);return true;}const f=a.t*60,ratio=F.scale(v)/F.scale(p),groundHand=-55*ratio/O.verticalScale(p);
 if(k==='counter'){p.orionPose205=['grapple',f<18?2:5];if(!a.released205)hold(g,a,40,-100+65*clamp(f/18,0,1),Math.PI*clamp(f/18,0,1));}
 if(k==='robo'){p.orionPose205=['grapple',f<18?2:f<38?6:f<60?7:f<80?5:15];if(!a.released205){let x,y,angle;if(f<18){x=43;y=-95-20*f/18;angle=0;}else if(f<34){const u=(f-18)/16;x=43+22*u;y=-115+(groundHand+115)*u;angle=Math.PI*u;}else if(f<38){x=65;y=groundHand;angle=Math.PI;}else if(f<56){const u=(f-38)/18;x=65-130*u;y=groundHand-(115+groundHand)*Math.sin(Math.PI*u);angle=Math.PI*(1-2*u);}else if(f<60){x=-65;y=groundHand;angle=-Math.PI;}else{const u=clamp((f-60)/16,0,1);x=-65+108*u;y=groundHand+(-95-groundHand)*u;angle=-Math.PI*(1-u);}hold(g,a,x,y,angle);}}
 if(k==='inverted'){const ascent=clamp((f-16)/20,0,1),descent=clamp((f-54)/16,0,1),z=f<36?94*ascent:f<54?94:f<70?94*(1-descent):0;p.grappleZ=z;p.orionPose205=['grapple',f<16?8:f<36?10:f<54?11:f<70?12:f<75?13:f<95?14:15];if(!a.released205)hold(g,a,34,-105+(groundHand+105)*descent,Math.PI*clamp((f-36)/18,0,1),z/F.scale(p));if(f>=75&&f<95){p.x=clamp(a.fromX-a.dir205*44*clamp((f-75)/20,0,1),g.bounds.min,g.bounds.max);p.grappleZ=Math.sin(clamp((f-75)/20,0,1)*Math.PI)*24;}if(f>=95)p.dir=Math.sign(v.x-p.x)||a.dir205;}
 for(let i=0;i<d.hits.length;i++){const[at,n]=d.hits[i];once(a,k+i,at,()=>{hit(g,a,v,n,k+i,{paired:true});if(k==='robo'&&i<2){const x=p.x+a.dir205*(i?-65:65)*F.scale(p);for(const e of g.enemies.filter(e=>e!==v&&valid(g,e)&&!e.down&&Math.abs(e.x-x)<75&&Math.abs(e.y-a.groundY)<24).slice(0,2))hit(g,a,e,5,k+'secondary'+i);g.event('powerSlam');}if(i===d.hits.length-1){if(k==='robo')launchTarget(g,a,v,130,4);else{p.grappleZ=0;ground(g,a);g.event('powerSlam');}}});}return true;}
O.advance=function(g,p,a,dt){const f=a.t*60,d=a.def228;p.dir=a.dir205;p.y=a.groundY;p.walk=0;p.running=false;p.orionPose205=null;a.box228=null;
 if(a.kind205==='combo'){const n=a.stage205,at=C.combo.hit[n-1];p.orionPose205=['combat',f<at-3?(n===4?4:0):n===4?5:n];if(f+1e-7>=d.start&&f<d.start+d.active)melee(g,a,C.combo.damage[n-1],'combo',{launch:n===4,electric:n===4});return;}
 if(a.kind205==='dodge'){const u=clamp((f-5)/12,0,1);p.x=clamp(a.fromX+a.retreat205*82*(1-(1-u)*(1-u)),g.bounds.min,g.bounds.max);p.orionPose205=['combat',14];if(f>=5&&f<17)p.inv=Math.max(p.inv,Math.min(dt,1/30));return;}
 if(/^air/.test(a.kind205)){
  const kind=a.kind205,knee=kind==='airKnee',down=kind==='airDown';
  if(!p.jump){
   p.jumpVx=p.jumpVy=0;
   p.orionPose205=['grapple',13];
   if(!a.landed228){a.landed228=true;a.total=a.t+(down?24:8)/60;}
   return;
  }
  const fromX=a.airLastX228??a.fromX;
  p.orionPose205=['combat',kind==='airNeutral'?6:knee?7:f<15?8:9];
  p.jumpVy=0;p.jumpVx=a.airVelocity228;
  let x=a.fromX+a.airVelocity228*a.t;
  if(a.airStop228!=null)x=a.dir205>0?Math.min(x,a.airStop228):Math.max(x,a.airStop228);
  p.x=clamp(x,g.bounds.min,g.bounds.max);a.airLastX228=p.x;
  if(f+1e-7>=d.start&&f-dt*60<d.start+d.active){
   if(knee)kneeContact(g,p,a,fromX);
   else melee(g,a,down?13:10,'air',{down,launch:down});
  }
  return;
 }
 if(a.kind205==='grab'){const v=a.victim;if(!valid(g,v)){clean(g,a,true);return;}p.orionPose205=['grapple',f<18?1:f<54?(Math.floor((f-18)/6)%2?4:3):f<74?5:15];if(!a.released205)hold(g,a,43,f<18?-92-18*clamp(f/18,0,1):f<55?-110:-110+90*clamp((f-54)/20,0,1),f<55?0:Math.PI*clamp((f-54)/20,0,1));for(let i=0;i<d.hits.length;i++)once(a,'grab'+i,d.hits[i][0],()=>{hit(g,a,v,d.hits[i][1],'grab'+i,{paired:true});if(i===d.hits.length-1){ground(g,a);g.event('powerSlam');}});return;}
 if(a.kind205==='safeRecovery')return;if(O.advancePair?.(g,p,a,dt))return;O.advanceSpecial?.(g,p,a,dt);};
O.finish=function(g,p,a){if(a.victim)clean(g,a);if(a.kind205==='combo'){p.chain205=a.stage205<4?{n:a.stage205+1,until:g.time+.35}:null;if(a.queued205&&p.chain205)p.nextOrion228=p.chain205.n;}p.orionPose205=null;p.grappleZ=0;};
O.afterTick=function(g,p){const rush=p.act?.rush205;if(rush&&!p.act.cleaned205&&!O.locked(g))g.camera=clamp(rush.camera,g.cameraBounds.min,g.cameraBounds.max);liftNeck(g,p);O.advanceBeamHits?.(g);if(p.hold?.orionCounter228&&!p.act&&!p.down&&!p.stun){const v=p.hold.victim;p.hold.orionCounter228=false;O.begin(g,'counter',C.moves.counter,{victim:v});}if(p.nextOrion228&&g.isFree(p)&&!p.hold&&!p.jump&&!O.locked(g)){const n=p.nextOrion228;delete p.nextOrion228;combo(g,n);}if(p.down||p.stun||p.heldBy||O.locked(g)){delete p.nextOrion228;p.chain205=null;}for(const e of g.enemies)if(e.orionDebt205&&!e.flight){e.orionDebt205=false;F.settle(g,e,p.dir);}};
const catchPunch=P.catchPunch;P.catchPunch=function(e,a){const p=this.player;if(p.type==='orion'&&p.counterFacing&&this.time<=p.catchUntil)p.dir=p.counterFacing;const r=catchPunch.call(this,e,a);if(r&&p.type==='orion'&&p.hold?.counter)p.hold.orionCounter228=true;if(r&&p.type==='orion'&&p.hold?.counter&&C.moves.counter&&!p.act&&!p.down&&!p.stun){const v=p.hold.victim;this.cancelCharge();O.begin(this,'counter',C.moves.counter,{victim:v});}return r;};
Object.assign(O,{advancePair,boostSlam,boostPose,wallRush,rushPose,neckSocket,frontGripArt,frontGripAngle,markElectricHit,flightElectricContact,def,valid,height,box,once,hit,melee,launch:launchTarget,hold,ground,clean,protect,pair,combo,phase:'physical228'});
})(typeof window!=='undefined'?window:globalThis);
