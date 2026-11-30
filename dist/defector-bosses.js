/* Hostile defector profiles. Hero backup has its own combat and actor lifecycle. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,K=N.ConquerCity,D=N.Director148;
const F=1/60,C=N.clamp;
const move=(category,hits,active,recovery,reach,damage,extra={})=>({category,hits,active,recovery,reach,damage,...extra});
const profiles={
 byron:{name:'Byron Bastion',role:'bruiser',hp:300,speed:132,threshold:75,moves:{
  body:move('light',[12],4,19,79,[11]),
  punches:move('heavy',[20,35,51],5,33,106,[14,15,20],{armor:true,knock:true}),
  slam:move('grab',[25],5,39,69,[31],{capture:true})
 }},
 michelle:{name:'Michelle Roxx',role:'gunner',hp:140,speed:230,threshold:70,magazine:6,moves:{
  single:move('firearm',[21],2,28,635,[15]),
  burst:move('firearm',[24,35,46],2,32,635,[12,12,12]),
  flash:move('bossSpecial',[24],1,46,550,[0]),
  kick:move('heavy',[16],5,29,88,[14],{push:52}),
  reload:move('light',[34],1,12,0,[0],{utility:true})
 }},
 kmarr:{name:"K'Marr",role:'hammer',hp:150,speed:295,moves:{
  check:move('weaponString',[10],4,24,89,[13]),
  string:move('weaponString',[13,30],5,29,103,[11,16]),
  heavy:move('heavy',[27],6,36,112,[22],{stun:.44}),
  evade:move('light',[19],0,27,0,[],{utility:true,travel:76})
 }},
 ty:{name:'Ty Sly',role:'enforcer',hp:200,speed:151,threshold:100,moves:{
  swing:move('weaponString',[19],6,32,142,[18]),
  sweep:move('weaponString',[23],6,39,151,[20],{low:true,knock:true}),
  advance:move('weaponString',[25],6,37,133,[23],{travel:66}),
  guard:move('light',[19],0,10,0,[],{utility:true})
 }},
 colton:{name:'Colton Sharpe',role:'cutter',hp:210,speed:210,moves:{
  chop:move('weaponString',[23],6,39,119,[26],{knock:true}),
  double:move('weaponString',[17,32],5,35,127,[16,20]),
  step:move('weaponString',[21],6,36,111,[22],{travel:55})
 }}
};
const tuning={bountyMultiplier:1.5,byronArmor:.25,michellePhaseSpeed:1.10,flashRadius:105,flashSight:250,flashStun:1.15};
const reviewMission='defector-practice';
const review=g=>K.active(g)&&g.campaignCity.mission===reviewMission&&!!g.syndicateBase?.review?.defector;
const get=e=>profiles[e?.defector543];
const state=e=>e.defectorState543;
const cleanPlayer=g=>Object.assign(g.player,{hp:g.player.maxHp,fade:1,down:0,stun:0,shock:0,flight:null,wakeInv:0,standingLock:0,recovering:0,cd:0});
function startReview(g,id,room='bunker'){
 if(!Object.hasOwn(profiles,id)||!K.safe(g)&&!review(g)||!['bunker','brig'].includes(room))return false;
 if(!review(g))g.campaignCity.defectorReviewReturn={hp:g.player.hp,defense:g.player.defense};
 g.unlink(g.player);cleanPlayer(g);g.player.defense=g.player.maxDefense;
 g.defeatPending=0;
 g.campaignCity.mission=reviewMission;
 g.campaignCity.location={level:reviewMission,room};
 return N.SyndicateBase.start(g,room,{from:K.CONQUER,preserve:true,review:{enemy:id,defector:true}});
}
function armBounty(g,e,contract){
 if(!K.active(g)||!K.field(g)||review(g)||g.practice278||!g.enemies.includes(e)||!get(e)||e.hp<=0||state(e).contract||
    typeof contract?.id!=='string'||!/^[a-z0-9_-]{1,80}$/i.test(contract.id)||
    !Number.isSafeInteger(contract.base)||contract.base<=0||
    !Number.isSafeInteger(Math.round(contract.base*tuning.bountyMultiplier)))return false;
 const key='items319:defector:'+contract.id;
 if(N.MasterItems319.state(g).claimed[key])return false;
 state(e).contract={key,mission:g.campaignCity.mission,amount:Math.round(contract.base*tuning.bountyMultiplier)};
 return true;
}
function confirmBounty(g,e){
 const job=state(e)?.contract;
 if(!job||!state(e).defeated||e.hp>0||!K.active(g)||!g.enemies.includes(e)||review(g)||g.practice278||job.mission!==g.campaignCity.mission)return false;
 return N.MasterItems319.awardWallet(g,job.key,job.amount);
}
function spawn(g,id,x,y){
 if((!g.practice278&&(!K.active(g)||!K.field(g)))||!Object.hasOwn(profiles,id))return null;
 const d=profiles[id],e=N.actor('defector543',x,y);
 Object.assign(e,{name:d.name,hp:d.hp,maxHp:d.hp,defector543:id,boss185:true,weaponProtected:true,
  defectorState543:{phase:false,next:0,lock:0,flashAt:0,repositionCue:0,evadeAt:0,stunAt:0,number:0,decision:0,mode:'press',modeUntil:0},
  weapon:({hammer:'club',enforcer:'metalRod',cutter:'machete',gunner:'pistol'})[d.role]??null,
  ammo:d.magazine,maxAmmo:d.magazine});
 g.enemies.push(e);g.event('reinforcement',{enemy:e.name});g.focusEnemy(e);
 return e;
}
function fieldBounds(g){
 return {min:Math.max(g.bounds.min,g.camera+26),max:Math.min(g.bounds.max,g.camera+934)};
}
function path(g,e,x,y,speed,dt){
 const b=fieldBounds(g),lanes=g.groundBounds;
 x=C(x,b.min,b.max);y=C(y,lanes.min,lanes.max);
 const clear=(a,b)=>N.Companion126.clearPath(g,a,b);
 let dest={x,y};
 if(!clear(e,dest)){
  const options=[lanes.min+3,lanes.max-3].map(y=>({x:e.x,y}))
   .filter(q=>Math.abs(q.y-e.y)>4&&clear(e,q)&&clear(q,{x,y:q.y}))
   .sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));
  if(!options.length){e.walk=0;return;}
  dest=options[0];
 }
 N.Street209.move(g,e,dest.x,dest.y,speed,dt);
 e.running=!!e.walk&&speed>=180;
}
function updatePhase(g,e){
 const d=get(e),s=state(e);
 if(d.threshold&&e.hp>0&&e.hp<d.threshold&&!s.phase){
  s.phase=true;
  const a=e.act;
  if(e.defector543==='byron'&&a?.defectorMove543){
   const factor=1/(1-tuning.byronArmor);
   a.rate543/=factor;
   for(const key of ['t','hitAt','total','recoveryStart210','active'])a[key]*=factor;
   a.times543=a.times543.map(t=>t*factor);
  }
  const label={byron:'IRON ARMOR',michelle:'BURST FIRE',ty:'DEFENSIVE STANCE'}[e.defector543];
  g.fx(e.x,e.y-155,label,'#ffd587');g.event('defectorPhase543',{enemy:e.name,label});
 }
 return s.phase;
}
function tempo(e){return e.defector543==='byron'&&state(e).phase?1-tuning.byronArmor:1;}
function opening(g,e){
 const s=state(e),a=e?.act;
 return e?.defector543==='kmarr'&&!e.entry&&e.hp>0&&!e.down&&!e.flight&&
  (g.time<(s.entered??-9)+.72||!!a?.defectorMove543&&a.t>=a.recoveryStart210);
}
function begin(g,e,key,extra={}){
 const d=get(e),s=state(e),m=d?.moves[key],p=g.player;
 if(!m||e.act||e.entry||e.down||e.flight||e.stun||e.shock||e.heldBy||e.hp<=0||p.hp<=0||g.transition||g.time<s.lock)return false;
 const rate=tempo(e),at=m.hits[0]??0,hits=key==='burst'?m.hits.slice(0,e.ammo):m.hits;
 if((key==='burst'||key==='single')&&!e.ammo)return false;
 const end=(hits.at(-1)??0)+m.active,total=end+m.recovery;
 const dir=Math.sign(p.x-e.x)||e.dir;
 g.enemyAct(e,m.utility?'enemyDodgeDefector543':'defector'+key+'543',total*F/rate,m.utility?999:at*F/rate,{
  defectorMove543:key,defectorCategory543:m.category,move543:m,rate543:rate,dir543:dir,
  plane543:e.y,aimY:p.y,aimX:p.x,times543:hits.map(f=>f*F/rate),recoveryStart210:end*F/rate,
  active:m.active*F/rate,reach:m.reach,damage:m.damage[0]||0,armor:!!m.armor,
  from543:{x:e.x,y:e.y},contacts543:new Set(),counterable:!m.capture&&!m.utility,...extra
 });
 if(e.act?.defectorMove543!==key){D.reposition(g,e,F);return false;}
 e.dir=dir;s.number++;
 return true;
}
function flash(g,b){
 const p=g.player,e=b.owner;
 if(!e||e.hp<=0||!g.enemies.includes(e))return false;
 const dx=b.x-p.x,dy=b.y-p.y,range=Math.hypot(dx,dy*1.6),toward=dx*p.dir>=0;
 const near=range<=tuning.flashRadius,told=toward&&range<=tuning.flashSight;
 if((!near&&!told)||N.Director148.shotBlocked(g,{...e,x:b.x,y:b.y},p.y)||
   !N.Companion126.clearPath(g,p,b)||p.hp<=0||p.inv>0||p.wakeInv>0||p.heldBy||p.down||p.flight||
   N.GrappleRecovery119.active(p)||g.time<(p.flashGuard543||0))return false;
 g.cancelCharge();p.act=null;p.stun=Math.max(p.stun,tuning.flashStun);p.shock=Math.max(p.shock,tuning.flashStun);
 p.flashGuard543=g.time+5;p.flashUntil543=g.time+tuning.flashStun;
 state(e).flashFollow=p.flashUntil543+1.1;
 g.event('flashGrenade');return true;
}
function fire(g,e,a,i){
 const p=g.player;
 if(!e.ammo||p.hp<=0||p.heldBy||p.down||D.shotBlocked(g,e,a.aimY))return;
 const d=a.dir543,scale=N.Forest125.scale(e),x=e.x+d*66*scale;
 e.ammo--;e.muzzleUntil=g.time+.09;
 g.projectiles.push({jesseBullet:true,owner:e,x,prevX:x,y:a.aimY,screenY:e.y-94*scale,life:.82,
  dir:d,speed:1020,damage:a.move543.damage[i],zone:g.zone,bornAt:g.time,flashFollow543:!!a.flashFollow543});
 g.event('gunshot',{enemy:e.name});
}
function melee(g,e,a,i){
 const p=g.player,m=a.move543,dx=(p.x-e.x)*a.dir543;
 if(p.hp<=0||p.down||p.flight||p.jump||p.heldBy||p.pairVisual||Math.abs(p.y-a.plane543)>(m.low?19:23)||
   dx<0||dx>m.reach||!N.Companion126.clearPath(g,e,p))return false;
 if(m.capture)return !p.blocking&&N.Security216.capture(g,e,{def216:{capture:'slam'},dir216:a.dir543,rate543:a.rate543});
 if(g.catchPunch(e,a))return true;
 if(e.act!==a)return false;
 const hp=p.hp,hit=g.damage(p,m.damage[i],a.dir543,!!m.knock&&i===m.hits.length-1,{attacker:e,action169:a});
 if(p.hp<hp){
  if(m.push)p.x=C(p.x+a.dir543*m.push,g.bounds.min,g.bounds.max);
  const s=state(e);
  if(m.stun&&g.time>=s.stunAt){p.stun=Math.max(p.stun,m.stun);s.stunAt=g.time+5;}
 }
 return hit||p.blocking;
}
function advance(g,e,a,dt){
 const m=a.move543,k=a.defectorMove543,s=state(e),clock=a.t*60*a.rate543;
 e.dir=a.dir543;e.walk=0;e.running=false;
 if(k==='guard'){
  if(clock>=6&&clock<19)e.guarding=.05;
  return;
 }
 if(k==='evade'||m.travel&&a.t<a.times543[0]){
  const target=k==='evade'?a.destination543:{x:a.from543.x+a.dir543*m.travel,y:a.from543.y};
  if(target&&clock>=6&&clock<(k==='evade'?19:25)){
   path(g,e,target.x,target.y,k==='evade'?370:270,dt);
   if(k==='evade')e.afterimage543={...a.from543,until:g.time+.09};
  }
 }
 if(k==='evade')return;
 for(const [i,t] of a.times543.entries()){
  if(a.contacts543.has(i)||a.t+1e-8<t||a.t-dt>=t+a.active)continue;
  if(k==='reload')e.ammo=e.maxAmmo;
  else if(k==='flash'){
   N.Slums204.toss(g,e,'flash',{...a,aimVx204:0});
   const b=N.Slums204.ord(g).shots.at(-1);
   if(b){b.defector543=true;b.total=.63;b.toX=a.aimX;}
  }else if(k==='burst'||k==='single')fire(g,e,a,i);
  else if(!melee(g,e,a,i))continue;
  a.contacts543.add(i);
  if(e.act!==a)return;
 }
 if(clock>=(m.hits.at(-1)??0)+m.active)e.guarding=0;
}
function firingPoint(g,e){
 const p=g.player,b=fieldBounds(g),y=g.groundBounds;
 return [b.min+25,b.max-25,C(p.x-320,b.min,b.max),C(p.x+320,b.min,b.max)]
  .flatMap(x=>[p.y,y.min+5,y.max-5].map(y=>({x,y})))
  .filter(q=>Math.abs(q.x-p.x)>=185&&N.Companion126.clearPath(g,e,q))
  .sort((a,b)=>score(b)-score(a))[0];
 function score(q){return Math.min(430,Math.abs(q.x-p.x))-Math.abs(q.y-p.y)*2-Math.abs(e.x-q.x)*.14;}
}
function ai(g,e,dt){
 const s=state(e),p=g.player,d=get(e);
 if(e.entry){if(g.advanceEntry(e,dt)&&!e.entry){s.entered=g.time;s.lock=g.time+(e.defector543==='kmarr'?.72:.28);}return;}
 s.entered??=g.time;
 if(e.hp<=0||e.act||e.down||e.flight||e.stun||e.shock||e.heldBy||e.hold||p.hp<=0||p.down||p.heldBy)return;
 const phase=updatePhase(g,e),dx=Math.abs(p.x-e.x),dy=Math.abs(p.y-e.y),dir=Math.sign(p.x-e.x)||e.dir;
 e.dir=dir;e.walk=0;e.running=false;
 if(g.time<s.lock||e.cd>0)return;
 const ready=g.time>=s.next,speed=d.speed*tempo(e),face=dy<24;
 let key=null,target={x:p.x-dir*70,y:p.y},extra={};
 switch(e.defector543){
 case 'byron':
  if(face&&dx<105&&ready)key=dx<66&&s.number%4===2?'slam':s.number%3===0?'body':'punches';
  break;
 case 'michelle':{
  const follow=g.time<(s.flashFollow??0);
  if(ready&&!e.ammo)key='reload';
  else if(follow){
   target={x:e.x,y:p.y};
   if(ready&&dy<14&&dx>=90&&dx<=635&&!D.shotBlocked(g,e,p.y)){key='single';extra={flashFollow543:true};}
  }else if(dx<165){
   const point=firingPoint(g,e);
   if(point){target=point;if(g.time>=s.repositionCue){g.fx(e.x,e.y-115,'REPOSITION','#aeecff');s.repositionCue=g.time+1;}}
   else if(ready&&face&&dx<87)key='kick';
   else target={x:e.x-dir*160,y:p.y};
  }else if(ready&&g.time>=s.flashAt&&dx<525&&dy<45&&s.number%4===0)key='flash';
  else if(ready&&dy<15&&dx<630&&!D.shotBlocked(g,e,p.y))
   key=e.ammo>=3&&Math.random()<(phase?.68:.34)?'burst':'single';
  else target={x:dx>630?p.x-dir*475:e.x,y:p.y};
  if(key&&begin(g,e,key,extra)){
   if(key==='flash')s.flashAt=g.time+7.5;
   if(extra.flashFollow543)s.flashFollow=0;
   return;
  }
  if(!key)path(g,e,target.x,target.y,speed*(phase?tuning.michellePhaseSpeed:1),dt);
  return;
 }
 case 'kmarr':
  if(ready&&g.time>=s.evadeAt&&p.act&&p.act!==s.bait&&p.act.t>=.11&&p.act.t<p.act.hitAt&&dx<122&&face){
   s.bait=p.act;
   const lanes=g.groundBounds,y=e.y<(lanes.min+lanes.max)/2?lanes.max-3:lanes.min+3;
   const destination={x:C(e.x-dir*48,fieldBounds(g).min,fieldBounds(g).max),y};
   if(N.Companion126.clearPath(g,e,destination)&&begin(g,e,'evade',{destination543:destination})){s.evadeAt=g.time+5;return;}
  }
  if(face&&dx<103&&ready)key=['check','string','heavy'][s.number%3];
  target.x=p.x-dir*55;
  break;
 case 'ty':
  if(g.time>=s.modeUntil){
   const obs=D.observations(g);
   s.mode=(phase?(s.mode!=='guard'||dx<155):(dx<150||obs.blitz>=2)&&s.mode!=='guard')?'guard':'press';
   s.modeUntil=g.time+(phase&&s.mode==='guard'?2.4:1.4);
   s.lock=g.time+.16;g.fx(e.x,e.y-130,s.mode==='guard'?'HOLD THE LINE':'PRESSING IN','#ecc49c');return;
  }
  if(ready&&face&&s.mode==='guard'&&p.act&&dx<120&&p.act.t<p.act.hitAt&&s.number%4===0)key='guard';
  else if(ready&&face&&(s.mode==='guard'?dx<143:dx<193))
   key=s.mode==='guard'?(s.number%2?'sweep':'swing'):(dx>120?'advance':'swing');
  target.x=p.x-dir*(s.mode==='guard'?139:92);
  break;
 case 'colton':
  if(ready&&face&&dx<161)key=dx>113?'step':s.number%2?'double':'chop';
  target.x=p.x-dir*66;
  break;
 }
 if(key){
  if(!begin(g,e,key,extra))s.next=g.time+.18;
  return;
 }
 path(g,e,target.x,target.y,speed,dt);
}

const bounds=Object.getOwnPropertyDescriptor(P,'bounds');
Object.defineProperty(P,'bounds',{...bounds,get(){
 const b=bounds.get.call(this);
 return review(this)&&this.syndicateBase.key==='brig'?{min:Math.max(105,b.min),max:Math.min(670,b.max)}:b;
}});
const baseAI=P.ai;
P.ai=function(e,dt){return get(e)?ai(this,e,dt):baseAI.call(this,e,dt);};
const baseAdvance=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){
 if(get(e)&&a.capture216){
  if(!N.Security216.pair(this,e,a,dt)){N.Security216.cleanup(this,e,a,true);e.act=null;}
  return;
 }
 return a.defectorMove543?advance(this,e,a,dt):baseAdvance.call(this,e,a,dt);
};
const hit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.defectorMove543&&!(get(e)&&a.capture216))return hit.call(this,e,a);};
const damage=P.damage;
P.damage=function(e,amount,dir,kd,o={}){
 const d=get(e);
 if(!d)return damage.call(this,e,amount,dir,kd,o);
 const s=state(e),a=e.act,p=e.hp,ordinary=!o.force&&!o.grab&&!o.flight&&!o.ground&&!o.stageHazard;
 const armored=(e.defector543==='byron'&&(s.phase||a?.move543?.armor&&a.t>=8*F/a.rate543&&a.t<a.recoveryStart210));
 if(armored&&ordinary){amount*=1-tuning.byronArmor;o={...o,hypeArmor:true};}
 if(a?.defectorMove543==='evade'&&a.t>=7*F&&a.t<18*F&&ordinary)return false;
 if(e.defector543==='ty'&&a?.defectorMove543==='guard'&&e.guarding>0&&ordinary&&dir===-e.dir){
  amount=Math.max(1,Math.ceil(amount*.28));o={...o,hypeArmor:true};
 }
 const result=damage.call(this,e,amount,dir,kd,o);
 if(p>0&&e.hp<=0){if(a?.capture216)N.Security216.cleanup(this,e,a,true);s.defeated=true;confirmBounty(this,e);}
 else if(e.hp<p){
  updatePhase(this,e);
  if(a&&a!==e.act){
   if(a.capture216)N.Security216.cleanup(this,e,a,true);
   if(a.defectorMove543)s.lock=this.time+Math.max(.25,a.total-Math.max(a.t,a.recoveryStart210));
  }
 }
 return result;
};
const finish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 if(get(e)&&(a.defectorMove543||a.capture216)){
  const s=state(e);
  e.guarding=0;s.next=this.time+.18;
  if(a.capture216)N.Security216.cleanup(this,e,a);
 }
 return finish.call(this,e,a);
};
const enemyDrop=P.enemyDrop;
P.enemyDrop=function(e,...args){if(!get(e)||!review(this))return enemyDrop.call(this,e,...args);};
const tick=P.tick;
P.tick=function(dt,input={}){
 const before=this.time,r=tick.call(this,dt,input);
 if(this.time>before&&this.enemies.some(get)&&!this.transition&&!this.slums202&&!N.Aidan221?.hasOrdnance(this))
  N.Slums204.hazards(this,this.time-before);
 return r;
};
N.Defectors543={profiles,tuning,get,state,review,startReview,spawn,armBounty,confirmBounty,begin,ai,opening,flash,tempo,updatePhase};
})(globalThis);
