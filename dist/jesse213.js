
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,F=1/60,clamp=N.clamp,C={close:110,range:310,minFire:210,maxFire:690,run:135,alignment:1.25,draw:24,raise:8,aim:18,bulletSpeed:900,shotRecovery:20,reload:108,reloadEvent:96,stab:[16,4,26],roll:[4,20,18],rollDistance:95,gunGap:.60};
const is=e=>e?.type==='robber'&&!e.dirk182&&!e.colt204,gun=(n,o={})=>n==='gunFire'||n==='gun204'||o.kind204==='gun';
function state(e){return e.jesse213??={mode:'position',knifeSeen:e.weapon==='knife',lost:false,destination:null,nextPlan:0,lastShot:-99,moved:true,lastResult:null,rollAt:0,rollSerial:null,history:[]};}
function inventory(g,e){const s=state(e);e.maxAmmo??=6;e.ammo??=e.maxAmmo;if(e.hasKnife===undefined)e.hasKnife=!e.disarmed&&!e.disarmed122&&!e.brokenWeapons186?.has('knife');if(!s.lost&&(e.hasKnife===false||e.disarmed&&e.weapon!=='knife'||e.disarmed122&&e.weapon!=='knife'||e.brokenWeapons186?.has('knife')||s.knifeSeen&&e.weapon!=='knife'||e.hasKnife&&e.weapon===null)){s.lost=true;e.hasKnife=false;e.knifeDisarmed213=true;s.mode='unarmed retreat';s.nextPlan=0;if(e.act&&/knife|stab/i.test(e.act.name)){e.act=null;e.recovering=Math.max(e.recovering,C.stab[2]*F);}g.event('jesseKnifeLost213',{enemy:e.id});if(!e.heldBy&&!e.down&&!e.flight&&!e.grappleSession119?.active)e.stun=Math.max(e.stun,.20);}if(s.lost){e.hasKnife=false;e.knifeDisarmed213=true;if(e.weapon==='knife')e.weapon=null;}else if(e.weapon==='knife')s.knifeSeen=true;return e.hasKnife!==false;}
function knifeProtected(e){return is(e)&&!!state(e).gunTaken;}
function disarmGun(g,e){
 if(!is(e)||e.hp<=0||safeguarded(g,e))return false;
 const s=state(e);
 inventory(g,e);
 if(s.gunTaken||s.lost||!e.hasKnife)return false;
 s.gunTaken=true;s.drawn=false;s.laneSince=null;s.nextPlan=0;
 s.mode='backup knife';
 e.ammo=0;e.weapon='knife';
 if(['gunFire','reload'].includes(e.act?.name))e.act=null;
 g.fx(e.x,e.y-106,'GUN DISARMED','#e9d5a6');
 g.event('jesseGunDisarmed',{enemy:e.id});
 return true;
}
function heldDisarm(g,e){
 if(!is(e)||safeguarded(g,e))return false;
 const s=state(e);
 if(s.gunTaken||s.lost||g.player.act||e.heldBy!==g.player)return false;
 if(s.mode==='close knife'||s.mode==='knife stab'){
  const item=N.Weapons248.steal(g,e);
  if(!item)return false;
  item.landedAt248=g.time+.22;
  N.Weapons248.placeDisarmed(g,item,e.x,e.y);
  return true;
 }
 return disarmGun(g,e);
}
function safeguarded(g,e){return e.weaponProtected||e.protectedWeapon||g.bossProtected(e);}
function free(g,e){return e.hp>0&&!e.dormant&&!e.fleeing&&!e.down&&!e.flight&&!e.heldBy&&!e.hold&&!e.stun&&!e.shock&&!e.entry&&!e.entering&&!e.liftEntry&&!e.entranceApproach&&!e.forestLock125&&!e.grappleSession119?.active&&e.activeAt<=g.time;}
function ready(g,e){return free(g,e)&&!e.act&&e.cd<=0&&e.recovering<=0&&e.standingLock<=0;}
function solid(q){return q.solid&&(q.hp>0||q.routeCar197);}
function shotLane(g,e,p=g.player){
 const d=Math.abs(p.x-e.x);
 if(!ready(g,e)||p.hp<=0||p.down||p.flight||p.heldBy||p.grappleSession119?.active||
    e.ammo<=0||d<=C.minFire||d>=C.maxFire||Math.abs(p.y-e.y)>=20||
    e.x<g.camera+10||e.x>g.camera+950||N.Director148.shotBlocked(g,e))return false;
 const m=muzzle(g,e,{aimDir213:Math.sign(p.x-e.x),plane213:e.y}),end={x:p.x,y:m.y};
 return !(g.props||[]).some(q=>solid(q)&&Math.abs(q.y-p.y)<25&&N.DragonTail121.contact(m,end,coverBox(q)));
}
function aligned(g,e){
 const s=state(e);
 if(!shotLane(g,e)){s.laneSince=null;return false;}
 if(s.laneSince==null||s.laneSince>g.time)s.laneSince=g.time;
 return g.time-s.laneSince+1e-8>=C.alignment;
}
function coverBox(q){
 const w=q.width205||(q.routeCar197?375:q.kind==='table'?80:44),h=q.height205||(q.routeCar197?160:q.kind==='table'?60:70);
 return {left:q.x-w/2,right:q.x+w/2,top:q.y-h,bottom:q.y};
}
function bounds(q){return{left:q.x-(q.width205|| (q.routeCar197?375:q.kind==='table'?80:44))/2-18,right:q.x+(q.width205||(q.routeCar197?375:q.kind==='table'?80:44))/2+18,top:q.y-((q.depth205||32)/2+16),bottom:q.y+((q.depth205||32)/2+16)};}
function clear(g,e,to){const steps=Math.max(1,Math.ceil(Math.hypot(to.x-e.x,to.y-e.y)/8));for(let i=1;i<=steps;i++){const x=e.x+(to.x-e.x)*i/steps,y=e.y+(to.y-e.y)*i/steps;if((g.props||[]).some(q=>{if(!solid(q))return false;const b=bounds(q);return x>b.left&&x<b.right&&y>b.top&&y<b.bottom;}))return false;const p=g.player;if(Math.hypot(x-p.x,(y-p.y)*2)<34)return false;}return true;}
function move(g,e,to,speed,dt){if(!to)return false;const dx=to.x-e.x,dy=to.y-e.y,l=Math.hypot(dx,dy),step=Math.min(l,speed*dt);if(l<3){e.walk=0;return false;}const next={x:e.x+dx/l*step,y:e.y+dy/l*step};if(!clear(g,e,next)){e.walk=0;state(e).destination=null;return false;}e.x=clamp(next.x,g.bounds.min,g.bounds.max);e.y=clamp(next.y,g.groundBounds.min,g.groundBounds.max);e.dir=Math.abs(dx)>2?Math.sign(dx):e.dir;e.walk=1;e.running=speed>C.run*.9;e.walkPhase=((e.walkPhase||0)+step/102)%1;state(e).moved=true;return true;}
function escape(g,e){const p=g.player,away=Math.sign(e.x-p.x)||-p.dir,side=e.id%2?1:-1,candidates=[{x:e.x+away*180,y:e.y},{x:e.x+away*75,y:e.y+side*60},{x:e.x+away*75,y:e.y-side*60},{x:e.x,y:e.y+side*65},{x:e.x,y:e.y-side*65}].map(q=>({x:clamp(q.x,g.bounds.min+4,g.bounds.max-4),y:clamp(q.y,g.groundBounds.min+4,g.groundBounds.max-4)})).filter(q=>Math.hypot(q.x-e.x,q.y-e.y)>18&&clear(g,e,q));return candidates.sort((a,b)=>(Math.abs(b.x-p.x)+Math.abs(b.y-p.y)*.3)-(Math.abs(a.x-p.x)+Math.abs(a.y-p.y)*.3))[0]||null;}
function recovery(g,e){return Math.max(0,(state(e).recoveryUntil||0)-g.time,e.act?.jesse213&&e.act.t>=e.act.recoveryStart213?e.act.total-e.act.t:0);}
function ai(g,e,dt){inventory(g,e);const s=state(e),p=g.player,canFire=aligned(g,e);e.walk=0;e.running=false;if(!free(g,e)||e.act)return true;if(e.recovering>0||e.standingLock>0||recovery(g,e)>0||e.cd>0)return true;if(p.hp<=0||p.down||p.heldBy||p.grappleSession119?.active)return true;
 const d=Math.abs(p.x-e.x),depth=Math.abs(p.y-e.y);if(s.gunTaken){
  s.mode='backup knife';e.dir=Math.sign(p.x-e.x)||e.dir;
  if(d<92&&depth<25&&g.time>=(s.knifeAt??0)){g.enemyAct(e,'robberStab',1,.2);return true;}
  move(g,e,{x:p.x-e.dir*61,y:p.y},105,dt);return true;
 }
 if(s.rollPending&&g.time>=s.rollAt){s.rollPending=false;const away=Math.sign(e.x-p.x)||-p.dir,to={x:clamp(e.x+away*C.rollDistance,g.bounds.min,g.bounds.max),y:e.y};if(Math.abs(to.x-e.x)>45&&clear(g,e,to)){g.enemyAct(e,'jesseRoll213',42*F,999,{toX213:to.x});if(e.act)return true;}}
 if(d<C.close){s.mode=e.hasKnife?'close knife':'unarmed retreat';if(e.hasKnife&&depth<25&&g.time>=(s.knifeAt||0)&&Math.random()<.60){e.dir=Math.sign(p.x-e.x)||e.dir;g.enemyAct(e,'robberStab',1,.2);return true;}if(g.time>=s.nextPlan||!s.destination){s.destination=escape(g,e);s.nextPlan=g.time+.65;s.path=!!s.destination;s.planUntil=g.time+1.5;}if(!move(g,e,s.destination,C.run,dt)){s.mode='cornered vulnerable';s.nextPlan=g.time+.3;}return true;}
 if(e.ammo<=0){s.mode='reload';g.enemyAct(e,'reload',C.reload*F,C.reloadEvent*F);return true;}
 const allyBlocked=N.Director148.shotBlocked(g,e);if(allyBlocked){s.allySince??=g.time;if(!s.route&&g.time-s.allySince>1.1&&g.time>=(s.flankReady||0)){const side=Math.sign(e.x-p.x)||-p.dir,farX=clamp(p.x-side*C.range,g.bounds.min+12,g.bounds.max-12),lanes=[p.y+52,p.y-52].map(y=>clamp(y,g.groundBounds.min+4,g.groundBounds.max-4)).filter(y=>Math.abs(y-p.y)>25),lane=lanes.find(y=>clear(g,e,{x:e.x,y}));if(lane!==undefined){s.route=[{x:e.x,y:lane},{x:farX,y:lane},{x:farX,y:p.y}];s.routeUntil=g.time+8;}s.flankReady=g.time+6;}}else s.allySince=null;
 if(s.route){s.mode='seek clear firing side';const to=s.route[0];s.destination=to;s.path=clear(g,e,to);if(g.time>s.routeUntil||!s.path){s.route=null;}else if(Math.hypot(to.x-e.x,to.y-e.y)<4){s.route.shift();if(!s.route.length)s.route=null;}else move(g,e,to,110,dt);return true;}
 if(shotLane(g,e)){
  e.dir=Math.sign(p.x-e.x)||e.dir;
  s.mode=canFire?'aim':'align';
  if(canFire)g.enemyAct(e,'gunFire',1,.5);
  return true;
 }
 s.mode=d<C.minFire?'retreat':'seek firing lane';if(d<C.minFire){if(g.time>=s.nextPlan||!s.destination){s.destination=escape(g,e);s.path=!!s.destination;s.nextPlan=g.time+.65;}if(!move(g,e,s.destination,115,dt))s.mode='cornered vulnerable';}else{const side=Math.sign(e.x-p.x)||-p.dir,to={x:clamp(p.x+side*C.range,g.bounds.min,g.bounds.max),y:clamp(p.y,g.groundBounds.min,g.groundBounds.max)};s.destination=to;s.path=clear(g,e,to);if(!move(g,e,to,95,dt)){s.destination=escape(g,e);move(g,e,s.destination,95,dt);}}return true;}
const aiBase=P.financialAI;P.financialAI=function(e,dt){if(!is(e)||e.fleeing||e.entry||e.entering||e.liftEntry||e.entranceApproach)return aiBase.call(this,e,dt);return ai(this,e,dt);};
const act=P.enemyAct;P.enemyAct=function(e,n,total,at,o={}){if(!is(e))return act.call(this,e,n,total,at,o);inventory(this,e);if(!e.hasKnife&&/knife|stab|hook|punch|kick|clinch|grab|slam|rearm|draw/i.test(n)){state(e).lastRejected='knife lost; no melee fallback';return false;}if(e.act||recovery(this,e)>0||e.recovering>0||e.standingLock>0)return false;const s=state(e);if(s.gunTaken&&['gunFire','reload'].includes(n))return false;if(!['gunFire','reload','robberStab','jesseRoll213'].includes(n))return act.call(this,e,n,total,at,o);if(!ready(this,e))return false;let hit,frames,active=0,rec;const drawFrames=n==='gunFire'&&!s.drawn?C.draw+C.raise:0;
 if(n==='gunFire'){
  if(!aligned(this,e))return false;
  hit=(drawFrames+C.aim)*F;frames=hit+C.shotRecovery*F;rec=hit+F;
 }
 else if(n==='reload'){hit=C.reloadEvent*F;frames=C.reload*F;rec=0;}else if(n==='robberStab'){hit=C.stab[0]*F;active=C.stab[1]*F;frames=(C.stab.reduce((a,b)=>a+b))*F;rec=hit+active;}else{hit=999;frames=C.roll.reduce((a,b)=>a+b)*F;rec=(C.roll[0]+C.roll[1])*F;}
 const before=e.act,r=act.call(this,e,n,frames,hit,{...o,jesse213:true,shots:0,maxShots:1,aimY:this.player.y,aimDir213:n==='gunFire'?Math.sign(this.player.x-e.x)||e.dir:e.dir,drawFrames213:drawFrames,locked213:n==='gunFire',fromX213:e.x,fromY213:e.y,plane213:e.y,damage:n==='robberStab'?18:n==='gunFire'?24:0,reach:n==='robberStab'?100:690,active,recoveryStart213:rec,contacts213:new Set(),events213:new Set(),times213:hit<90?[hit]:[],shieldMelee181:n==='gunFire',counterable:n==='robberStab'});if(e.act&&e.act!==before){s.action=e.act;if(n==='gunFire')s.laneSince=null;s.history.push({at:this.time,action:n});if(s.history.length>40)s.history.shift();s.lastRejected=null;if(n==='robberStab')s.knifeAt=this.time+frames+.75;}return r;};
function elevation(p,g){return N.Plane304.height(g,p);}
function muzzle(g,e,a){
 const scale=N.Forest125.scale(e)*(g.zone===11?1.12:1);
 return {x:e.x+a.aimDir213*83*scale,y:a.plane213-107*scale};
}
function shot(g,e,a){
 if(e.act!==a||a.events213.has('shot')||e.ammo<=0)return;
 a.events213.add('shot');
 const p=g.player,s=state(e),other=g.gunCoordinator213;
 if(g.transition||p.hp<=0||p.stun>0||p.shock>0||p.heldBy||p.down||p.grappleSession119?.active||
    N.Director148.shotBlocked(g,e,a.aimY)||other&&other.owner!==e&&g.time<other.readyAt){
  s.lastResult={at:g.time,reason:'shot withheld'};
  return;
 }
 const m=muzzle(g,e,a);
 e.ammo--;a.shots=1;e.dir=a.aimDir213;e.muzzleUntil=g.time+.10;e.recoilUntil102=g.time+.14;
 g.projectiles.push({jesseBullet:true,owner:e,x:m.x,prevX:m.x,y:a.aimY,screenY:m.y,dir:a.aimDir213,speed:C.bulletSpeed,life:.85,damage:a.damage,zone:g.zone,bornAt:g.time});
 s.lastResult={at:g.time,reason:'projectile released',muzzle:m,lane:a.aimY,dir:a.aimDir213};
 s.lastShot=g.time;s.moved=false;
 g.gunCoordinator213={owner:e,readyAt:g.time+C.gunGap,lastShot:g.time};
 g.event('gunshot',{enemy:e.type,jesse213:true});
}
function advanceBullet(g,k,dt){
 if(k.zone!==g.zone||g.transition){k.life=0;return;}
 if(k.bornAt===g.time)return;
 const from={x:k.x,y:k.screenY},to={x:k.x+k.dir*k.speed*Math.min(dt,k.life),y:k.screenY};
 k.prevX=k.x;k.x=to.x;k.life-=dt;
 const p=g.player,z=elevation(p,g),box=N.Combat134.box(p,g);
 box.top-=z;box.bottom-=z;
 let first=Infinity,target=null;
 const consider=(b,hit)=>{
  if(!N.DragonTail121.contact(from,to,b))return;
  const d=Math.max(0,k.dir*((k.dir>0?b.left:b.right)-from.x));
  if(d<first){first=d;target=hit;}
 };
 for(const q of g.props||[])if(solid(q)&&Math.abs(q.y-k.y)<25)consider(coverBox(q),'cover');
 if(p.hp>0&&!p.down&&!p.flight&&!p.heldBy&&(!p.stun&&!p.shock||k.flashFollow543&&g.time<=p.flashUntil543)&&!p.grappleSession119?.active&&Math.abs(p.y-k.y)<16)consider(box,'hero');
 if(target){
  k.life=0;
  const hp=p.hp;
  if(target==='hero')g.damage(p,k.damage,k.dir,false,{attacker:k.owner,unblockable102:true,projectile102:'bullet'});
  state(k.owner).lastResult={at:g.time,reason:target==='cover'?'solid cover':p.hp<hp?'hit':'protected target',elevation:z,lane:k.y};
 }else if(k.life<=0)state(k.owner).lastResult={at:g.time,reason:'miss / expired',elevation:z,lane:k.y};
}
function drawBullet(c,g,k){
 if(!k.jesseBullet)return false;
 c.save();c.strokeStyle='#ffd88b';c.lineWidth=2;c.beginPath();
 c.moveTo(k.x-g.camera-k.dir*16,k.screenY);c.lineTo(k.x-g.camera,k.screenY);c.stroke();
 c.fillStyle='#fff0c0';c.fillRect(k.x-g.camera-2,k.screenY-1,4,2);c.restore();
 return true;
}
const financialHit=P.financialHit;P.financialHit=function(e,a){if(!a.jesse213)return financialHit.call(this,e,a);if(a.name==='gunFire'){shot(this,e,a);return true;}if(a.name==='reload'){if(a.t>=a.hitAt&&!a.events213.has('magazine')){a.events213.add('magazine');e.ammo=e.maxAmmo;}return true;}if(a.name==='robberStab'||a.name==='jesseRoll213')return true;return financialHit.call(this,e,a);};
const enemyHit=P.enemyHit;P.enemyHit=function(e,a){if(a.jesse213&&['robberStab','jesseRoll213'].includes(a.name))return;return enemyHit.call(this,e,a);};
const advance=P.advanceHeroAction;P.advanceHeroAction=function(e,a,dt){if(!a.jesse213)return advance.call(this,e,a,dt);inventory(this,e);e.walk=0;e.running=false;e.y=a.plane213;if(a.name==='gunFire'){state(e).mode=a.shots?'firing recovery':'aim';if(a.t+1e-8>=a.drawFrames213*F)state(e).drawn=true;a.locked213=true;e.dir=a.aimDir213;return;}
 if(a.name==='reload'){state(e).mode='reload';return;}if(a.name==='robberStab'){state(e).mode='knife stab';if(!e.hasKnife)return;if(a.t<a.hitAt){const step=Math.min(8,Math.max(0,a.t/a.hitAt*8));const next={x:a.fromX213+a.aimDir213*step,y:a.plane213};if(clear(this,e,next))e.x=next.x;}const from=Math.max(0,a.t-dt),to=a.t;if(to>=a.hitAt&&from<a.hitAt+a.active&&!a.contacts213.has(0)){const p=this.player;if(p.hp>0&&!p.down&&!p.heldBy&&!p.jump&&Math.abs(p.y-e.y)<25&&(p.x-e.x)*a.aimDir213>0&&Math.abs(p.x-e.x)<100){if(this.catchPunch(e,{...a,name:'knife'}))return;if(e.act!==a)return;if(this.damage(p,18,a.aimDir213,false,{attacker:e})){a.contacts213.add(0);this.event('swing');}}}return;}
 if(a.name==='jesseRoll213'){state(e).mode='recovery roll';if(a.t>=C.roll[0]*F&&a.t<a.recoveryStart213){const u=clamp((a.t-C.roll[0]*F)/(C.roll[1]*F),0,1),to={x:a.fromX213+(a.toX213-a.fromX213)*u,y:a.plane213};if(clear(this,e,to)){e.x=to.x;e.walkPhase=u;}else state(e).lastRejected='roll path obstructed';}return;}};
const finish=P.finishHeroAction;P.finishHeroAction=function(e,a){const r=finish.call(this,e,a);if(a.jesse213){e.finished213=true;state(e).action=null;if(a.name==='reload')state(e).mode='position';if(a.name==='jesseRoll213'){state(e).rollAt=this.time+6;state(e).moved=true;}}return r;};
const down=P.advanceDown;P.advanceDown=function(e,dt){const was=e.down>0,r=down.call(this,e,dt);if(is(e)&&was&&!e.down&&e.hp>0&&!e.grappleSession119?.active){const s=state(e);if(s.rollSerial!==e.knockSerial){s.rollSerial=e.knockSerial;const hp=e.hp/e.maxHp;s.rollChance=hp>.5?.15:hp>=.25?.25:.40;s.rollPending=this.time>=s.rollAt&&Math.random()<s.rollChance;}}return r;};
const tick=P.tick;P.tick=function(dt,input={}){for(const e of this.enemies)if(is(e))inventory(this,e);const r=tick.call(this,dt,input);for(const e of this.enemies){if(!is(e))continue;inventory(this,e);const s=state(e);if(e.finished213){e.finished213=false;e.cd=0;e.recovering=Math.max(e.recovering,0);}if(!e.hasKnife&&e.act&&!e.act.jesse213&&/knife|stab|hook|punch|kick|clinch|grab|slam|rearm|draw/i.test(e.act.name)&&!e.heldBy){e.act=null;e.recovering=Math.max(e.recovering,.20);}if(s.laneSince!=null&&!shotLane(this,e))s.laneSince=null;if(s.action&&e.act!==s.action){s.action=null;s.mode='interrupted';}}return r;};
const beforeAI=N.Director148.beforeAI;N.Director148.beforeAI=function(g,e,dt){if(is(e)&&(!e.hasKnife||e.act?.jesse213||recovery(g,e)>0))return false;return beforeAI(g,e,dt);};
const reposition=N.Director148.reposition;N.Director148.reposition=function(g,e,dt){if(is(e)&&!e.hasKnife){const spacing=N.Video207.spacingTarget(g,e);if(ready(g,e)){if(spacing)move(g,e,spacing,65,dt);else ai(g,e,dt);}return true;}return reposition(g,e,dt);};
const request=N.Director148.request;N.Director148.request=function(g,e,n,total,at,o={}){if(gun(n,o)&&N.Audit135.enabled(g)){const other=g.enemies.find(v=>v!==e&&v.hp>0&&v.act&&gun(v.act.name,v.act)&&v.act.t<v.act.total),q=g.gunCoordinator213;if(other||q&&q.owner!==e&&g.time+at<q.readyAt){e.denied135={at:g.time,reason:other?'one firearm commitment':'gunfire response gap'};return false;}}return request(g,e,n,total,at,o);};
const event=P.event;P.event=function(n,d={}){if(n==='gunshot'&&!d.jesse213){const e=this.enemies.find(v=>v.muzzleUntil>=this.time&&v.act&&gun(v.act.name,v.act));if(e)this.gunCoordinator213={owner:e,readyAt:this.time+C.gunGap,lastShot:this.time};}return event.call(this,n,d);};
function debug(g){const p=g.player;return{gunCoordinator:g.gunCoordinator213?{owner:g.gunCoordinator213.owner.id,nextOtherShot:g.gunCoordinator213.readyAt}:null,hero:{jump:p.jump,phase:p.jump?(p.jump>.62?'startup':p.jump<.06?'landing':'airborne'):'grounded',elevation:elevation(p,g),hurtbox:(()=>{const b=N.Combat134.box(p,g),z=elevation(p,g);return{...b,top:b.top-z,bottom:b.bottom-z}})(),dodge:p.act?.name,inv:p.inv},enemies:g.enemies.filter(is).map(e=>{const s=state(e),a=e.act;return{id:e.id,hp:e.hp,hasKnife:e.hasKnife,knifeDisarmed:!!e.knifeDisarmed213,ammo:e.ammo,maxAmmo:e.maxAmmo,state:s.mode,action:a?.name,frame:(a?.t||0)*60,recovery:recovery(g,e),destination:s.destination,path:s.path,distance:Math.abs(p.x-e.x),firingEligible:shotLane(g,e)&&s.laneSince!=null&&g.time-s.laneSince+1e-8>=C.alignment,alignedSeconds:s.laneSince==null?0:g.time-s.laneSince,handgunDrawn:!!s.drawn,aimLane:a?.aimY,aimDir:a?.aimDir213,locked:a?.locked213,reload:a?.name==='reload'?a.total-a.t:null,rollPending:s.rollPending,rollChance:s.rollChance,rollReady:s.rollAt,lastResult:s.lastResult,lastRejected:s.lastRejected,history:s.history};})};}
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),jesse213:debug(g)};};N.Jesse213={config:C,is,state,inventory,disarmGun,heldDisarm,knifeProtected,ready,free,clear,move,escape,recovery,ai,elevation,muzzle,shot,advanceBullet,drawBullet,debug};
})(typeof window!=='undefined'?window:globalThis);
