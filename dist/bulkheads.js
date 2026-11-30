/* Exclusive Bulkheads outings for Conquer the City. Action timings are in 60 Hz frames. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,K=N.ConquerCity;
const mission='bulkheads', room='warehouse', clamp=N.clamp;
const encounters=Object.freeze({
 'big-lou':['big-lou'],grizzly:['grizzly'],leona:['leona'],
 'lou-grizzly':['big-lou','grizzly'],'lou-leona':['big-lou','leona'],
 'grizzly-leona':['grizzly','leona'],trio:['big-lou','grizzly','leona']
});
const profiles={
 'big-lou':{name:'Big Lou',hp:130,speed:105,height:168,gap:126,moves:{
  sweep:{hit:31,active:6,recovery:43,whiff:14,reach:178,lane:56,damage:24,knock:true},
  choke:{hit:24,active:4,recovery:42,whiff:16,reach:63,lane:20,damage:32,pair:'chainBash',cooldown:6},
  snare:{hit:33,active:6,recovery:48,whiff:15,reach:258,lane:22,damage:34,pair:'chainStomp',cooldown:5.2},
  knuckle:{hit:17,active:4,recovery:31,whiff:13,reach:73,lane:20,damage:16}
 }},
 grizzly:{name:'Grizzly',hp:140,speed:88,height:165,gap:89,moves:{
  splash:{hit:43,active:5,recovery:55,whiff:17,reach:67,lane:33,damage:37,travel:150,tracking:11,knock:true},
  sit:{hit:24,active:4,recovery:48,whiff:20,reach:62,lane:20,damage:39,pair:'sitDrop',cooldown:6},
  crash:{hit:30,active:6,recovery:47,whiff:16,reach:68,lane:24,damage:29,travel:113,knock:true}
 }},
 leona:{name:'Leona',hp:120,speed:123,height:153,gap:83,moves:{
  dropkick:{hit:22,active:5,recovery:34,whiff:22,reach:77,lane:20,damage:25,travel:106,knock:true},
  suplex:{hit:22,active:4,recovery:41,whiff:16,reach:61,lane:19,damage:31,pair:'suplex',cooldown:5.8},
  legLock:{hit:32,active:4,recovery:45,whiff:17,reach:65,lane:19,damage:26,travel:103,pair:'legLock',injury:'leg',cooldown:6.2},
  guard:{hit:32,active:0,recovery:34,whiff:9,cooldown:7},
  punch:{hit:23,active:4,recovery:33,whiff:12,reach:70,lane:20,damage:17}
 }}
};
const pairFrames={chainBash:50,chainStomp:62,sitDrop:65,suplex:48,legLock:55,arm:45,head:47};
const pairAction='bulkheadFollowThrough';
N.GrappleRecovery119.moves.add(pairAction);
const get=e=>profiles[e?.bulkhead];
const state=e=>e.bulkheadState;
const outing=g=>K.active(g)&&g.campaignCity.mission===mission&&!!g.syndicateBase?.review?.bulkheads;
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const clear=(g,a,b)=>N.Companion126.clearPath(g,a,b);
const available=(g,p)=>p.hp>0&&!p.jump&&!p.down&&!p.flight&&!p.heldBy&&!p.wakeInv&&!p.grappleSession119?.active;
const free=e=>e.hp>0&&!e.act&&!e.down&&!e.flight&&!e.entry&&!e.stun&&!e.shock&&!e.heldBy&&!e.hold;
function bounded(g,x,y){
 return {x:clamp(x,Math.max(g.bounds.min+18,g.camera+22),Math.min(g.bounds.max-18,g.camera+938)),
  y:clamp(y,g.groundBounds.min+3,g.groundBounds.max-3)};
}
function start(g,id){
 const roster=encounters[id];
 if(!Object.hasOwn(encounters,id)||!K.safe(g)&&!outing(g))return false;
 const s=g.campaignCity,p=g.player;
 if(!outing(g))s.bulkheadReturn={hp:p.hp,defense:p.defense};
 g.unlink(p);
 if(p.grappleSession119?.active)N.GrappleRecovery119.end(g,p.grappleSession119,true);
 for(const key of ['leg','arm','concussion'])delete p.injuries185?.[key];
 Object.assign(p,{hp:p.maxHp,defense:p.maxDefense,fade:1,down:0,stun:0,shock:0,flight:null,
  pairVisual:null,wakeInv:0,standingLock:0,recovering:0,cd:0,grabImmune:0});
 g.defeatPending=0;
 g.bulkheadNext=g.time+1.45;
 s.mission=mission;
 s.location={level:mission,room};
 return N.SyndicateBase.start(g,room,{from:K.CONQUER,preserve:true,review:{bulkheads:id,enemies:roster}});
}
function spawn(g,id,x,y){
 const profile=profiles[id];
 if(!profile||(!g.practice278&&(!outing(g)||!g.syndicateBase.review.enemies.includes(id)||
    g.enemies.some(e=>!get(e)||e.bulkhead===id))))return null;
 const e=N.actor('bulkhead',x,y);
 Object.assign(e,{name:profile.name,hp:profile.hp,maxHp:profile.hp,bulkhead:id,
  grabClassificationOverride223:'HEAVY_BOSS',bulkheadState:{next:0,recovery:0,attacks:0,cooldowns:{}},weaponProtected:true});
 g.enemies.push(e);
 g.event('reinforcement',{enemy:e.name});
 return e;
}
function begin(g,e,key){
 const m=get(e)?.moves[key],p=g.player,s=state(e);
 if((!outing(g)&&!g.practice278)||!m||!free(e)||!available(g,p)||g.transition||g.time<s.recovery||g.time<(s.cooldowns[key]??0))return false;
 if(g.enemies.some(other=>other!==e&&get(other)&&other.act?.bulkheadMove&&
    other.act.t*60<other.act.bulkheadData.hit+other.act.bulkheadData.active))return false;
 const direction=Math.sign(p.x-e.x)||e.dir||1;
 const x=e.x+direction*Math.min(m.travel??0,Math.max(0,Math.abs(p.x-e.x)-(key==='splash'?10:39)));
 const y=m.tracking?e.y+clamp(p.y-e.y,-m.tracking,m.tracking):e.y;
 const target=bounded(g,x,y);
 g.enemyAct(e,'bulkhead'+key,(m.hit+m.active+m.recovery+m.whiff)/60,m.hit/60,{
  bulkheadMove:key,bulkheadData:m,bulkheadDir:direction,bulkheadFrom:{x:e.x,y:e.y},bulkheadTarget:target,
  active:m.active/60,reach:m.reach??0,damage:m.damage??0,counterable:false
 });
 if(e.act?.bulkheadMove!==key)return false;
 e.dir=direction;
 s.cooldowns[key]=g.time+(m.cooldown??1);
 s.attacks++;
 g.bulkheadNext=g.time+(m.pair?1.22:.86);
 return true;
}
function ai(g,e,dt){
 if(e.entry){g.advanceEntry(e,dt);return;}
 if(!free(e)||g.transition)return;
 const p=g.player,s=state(e),d=get(e);
 e.walk=0;e.running=false;
 if(!available(g,p)||g.time<s.recovery||g.time<s.next)return;
 const dx=p.x-e.x,distance=Math.abs(dx),lane=Math.abs(p.y-e.y);
 e.dir=Math.sign(dx)||e.dir||1;
 const ready=k=>g.time>=(s.cooldowns[k]??0);
 let move;
 if(e.cd<=0&&g.time>=g.bulkheadNext){
  if(e.bulkhead==='big-lou'){
   if(distance<65&&lane<=20)move=s.attacks%3===1&&ready('choke')?'choke':'knuckle';
   else if(distance>=128&&distance<=258&&lane<=22&&ready('snare')&&(distance>176||s.attacks%3===2))move='snare';
   else if(distance<=178&&lane<=56)move='sweep';
  }else if(e.bulkhead==='grizzly'){
   if(distance<=62&&lane<=20&&ready('sit')&&s.attacks%3===1)move='sit';
   else if(distance<=170&&lane<=22&&s.attacks%3!==2)move='crash';
   else if(distance<=190&&lane<=42)move='splash';
  }else{
   if(distance<=95&&lane<=22&&ready('guard')&&s.attacks%4===2)move='guard';
   else if(distance<=61&&lane<=19)move=ready('suplex')&&s.attacks%3===1?'suplex':'punch';
   else if(distance>=76&&distance<=162&&lane<=19&&ready('legLock')&&s.attacks%3===0)move='legLock';
   else if(distance<=172&&lane<=20)move='dropkick';
  }
  if(move&&ready(move)&&begin(g,e,move))return;
 }
 const ally=g.enemies.find(other=>other!==e&&get(other)&&other.hp>0&&Math.abs(other.y-e.y)<18&&Math.abs(other.x-e.x)<65);
 const offset=ally?(e.y<=p.y?-23:23):0;
 const target=bounded(g,p.x-e.dir*d.gap,p.y+offset);
 if(clear(g,e,target))N.Street209.move(g,e,target.x,target.y,d.speed,dt);
}
function cleanup(g,e,a,interrupted=false){
 if(!a?.bulkheadPair)return;
 const p=a.victim;
 if(e.hold?.victim===p)g.release(e);
 if(p.pairVisual?.action===a)p.pairVisual=null;
 if(interrupted&&a.grappleSession119?.active)N.GrappleRecovery119.end(g,a.grappleSession119,true);
}
function capture(g,e,a,kind,damage,injury){
 const p=g.player;
 if(!available(g,p)||p.inv||p.hold||N.Broxton179.armor(g))return false;
 const duration=pairFrames[kind];
 const rear=kind==='chainBash'||kind==='suplex';
 const dir=(rear?p.dir:Math.sign(p.x-e.x))||e.dir||1;
 const origin={x:p.x,y:p.y,dir:p.dir};
 // Reserve the victim before requesting the director's existing continuation admission.
 g.unlink(p);
 p.heldBy=e;
 e.hold={victim:p,age:0,strikes:0,instant:true};
 g.start(e,pairAction,(duration+36)/60,duration/60,{
  bulkheadPair:kind,victim:p,bulkheadDir:dir,bulkheadOrigin:origin,bulkheadAttacker:{x:e.x,y:e.y},
  bulkheadImpact:duration,damage,injury,counterable:false
 });
 if(e.act?.bulkheadPair!==kind){p.heldBy=null;e.hold=null;return false;}
 g.cancelCharge();
 Object.assign(p,{act:null,attackGesture:null,attackCanceled:true,blocking:false,catchUntil:-1,counterPaid:0,
  counterReady186:null,escape:0});
 g.event('captured',{enemy:e.bulkhead,move:kind});
 return true;
}
function pair(g,e,a){
 const p=a.victim,f=a.t*60,kind=a.bulkheadPair,dir=a.bulkheadDir,origin=a.bulkheadOrigin;
 if(a.bulkheadLanded)return;
 if(p.hp<=0||p.heldBy!==e||e.hp<=0){cleanup(g,e,a,true);return;}
 const rear=kind==='chainBash'||kind==='suplex';
 const from=a.bulkheadAttacker,t=ease(f/12);
 const attacker=rear?bounded(g,origin.x-dir*42,origin.y):bounded(g,from.x,origin.y);
 e.x=from.x+(attacker.x-from.x)*t;e.y=from.y+(attacker.y-from.y)*t;
 e.dir=dir;
 const planted=kind==='chainStomp'||kind==='sitDrop'||kind==='legLock';
 const release=ease((f-12)/(a.bulkheadImpact-12));
 const target=kind==='chainStomp'?e.x+dir*55:rear?origin.x-dir*56:e.x+dir*52;
 const x=origin.x+(clamp(target,g.bounds.min+14,g.bounds.max-14)-origin.x)*ease(f/Math.min(28,a.bulkheadImpact));
 const z=planted?0:Math.sin(Math.PI*release)*(kind==='suplex'?65:28);
 const angle=planted?dir*Math.PI*.48*ease((f-12)/19):dir*Math.PI*.48*release;
 p.x=clamp(x,g.bounds.min,g.bounds.max);p.y=e.y;p.walk=0;p.jump=0;
 const scale=N.Forest125.scale(p);
 p.pairVisual={owner:e,action:a,cx:p.x,cy:p.y-76*scale-z,pivot:76,angle,sourceDir:origin.dir,groundY:p.y};
 if(f+1e-6<a.bulkheadImpact)return;
 a.bulkheadLanded=true;
 cleanup(g,e,a);
 p.inv=0;
 const hit=g.damage(p,a.damage,dir,true,{attacker:e,force:true,grab:true});
 if(hit&&p.hp>0&&a.injury)N.Niko185.apply(g,p,[{key:a.injury,seconds:N.Niko185.config.injury[a.injury].seconds,
  label:{arm:'ARM BREAK',leg:'LEG BREAK',concussion:'CONCUSSION'}[a.injury]}]);
 g.event('bulkheadImpact',{enemy:e.bulkhead,move:kind});
}
function activeMove(g,e,a,dt){
 const m=a.bulkheadData,key=a.bulkheadMove,p=g.player,dir=a.bulkheadDir;
 const f=a.t*60;
 e.dir=dir;e.walk=0;e.running=false;
 if(m.travel&&f<m.hit){
  const u=ease((f-(key==='splash'?11:8))/(m.hit-(key==='splash'?11:8)));
  const q={x:a.bulkheadFrom.x+(a.bulkheadTarget.x-a.bulkheadFrom.x)*u,y:a.bulkheadFrom.y+(a.bulkheadTarget.y-a.bulkheadFrom.y)*u};
  if(clear(g,e,q)){e.x=q.x;e.y=q.y;}
 }
 if(!m.active||a.bulkheadContact||f+1e-6<m.hit||f>=m.hit+m.active+dt*60)return;
 const dx=(p.x-e.x)*dir;
 if(!available(g,p)||Math.abs(p.y-e.y)>m.lane||dx<(key==='splash'?-m.reach:-8)||dx>m.reach||!clear(g,e,p))return;
 const blocking=p.blocking&&(e.x-p.x)*p.dir>=0;
 if(m.pair){
  if(blocking||!capture(g,e,a,m.pair,m.damage,m.injury))return;
 }else if(!g.damage(p,m.damage,dir,!!m.knock,{attacker:e,action169:a}))return;
 a.bulkheadContact=true;
 if(!blocking)a.total=(m.hit+m.active+m.recovery)/60;
}
function repelled(g,e){
 const p=g.player;
 if(!get(e)||e.hp<=0||e.entry||e.bulkheadBreakAt>g.time)return false;
 e.bulkheadBreakAt=g.time+.7;
 if(p.hold?.victim===e)g.release(p);
 const dir=Math.sign(p.x-e.x)||e.dir||1;
 p.x=clamp(p.x+dir*28,g.bounds.min,g.bounds.max);
 p.stun=Math.max(p.stun,.24);p.cd=Math.max(p.cd,.38);
 g.fx(e.x,e.y-112,'GRAB BROKEN','#ffbd83');g.event('grabBreak',{enemy:e.bulkhead});
 return false;
}
function caughtStrike(g,o){
 const p=g.player,a=o.action169||p.act;
 if(!a||p.jump||a.weaponInfo248||a.weaponCounter||o.force||o.grab||o.airborne||o.bullet255||o.statusTick257)return null;
 if(/weapon|special|blitz|charge|sword|knife|slash|shot|beam|throw|counter|ground/i.test(a.name))return null;
 if(/kick|heel|knee|sweep/i.test(a.name))return 'head';
 if(/punch|hook|palm|jab|upper|oneTwo/i.test(a.name))return 'arm';
 if(a.name==='combo')return /kick|heel|sweep/i.test(a.attackType??a.strikeType??a.move?.kind??'')?'head':'arm';
 return null;
}
const oldAI=P.ai;
P.ai=function(e,dt){return get(e)?ai(this,e,dt):oldAI.call(this,e,dt);};
const advance=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){
 if(a.bulkheadPair)return pair(this,e,a);
 if(a.bulkheadMove)return activeMove(this,e,a,dt);
 return advance.call(this,e,a,dt);
};
const hit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.bulkheadMove&&!a.bulkheadPair)return hit.call(this,e,a);};
const finish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 if(a.bulkheadPair)cleanup(this,e,a);
 if(get(e)&&(a.bulkheadMove||a.bulkheadPair))state(e).next=this.time+.14;
 return finish.call(this,e,a);
};
const acquire=P.acquireGrab;
P.acquireGrab=function(e,...args){return get(e)?repelled(this,e):acquire.call(this,e,...args);};
const tryGrab=P.tryGrab;
P.tryGrab=function(automatic,...args){
 const p=this.player;
 if((outing(this)||this.practice278)&&!automatic&&!p.hold&&this.isFree(p)&&!p.jump&&p.cd<=0){
  const e=this.enemies.find(e=>get(e)&&free(e)&&Math.abs(e.y-p.y)<23&&(e.x-p.x)*p.dir>=-4&&(e.x-p.x)*p.dir<48);
  if(e)return repelled(this,e);
 }
 return tryGrab.call(this,automatic,...args);
};
const launch=P.launch;
P.launch=function(e,...args){if(!get(e))return launch.call(this,e,...args);return repelled(this,e);};
const actionStart=P.start;
P.start=function(e,name,total,at,o={}){
 if(e===this.player&&(outing(this)||this.practice278)){
  const v=o.victim||o.pair?.victim||e.hold?.victim;
  if(get(v)&&(N.GrappleRecovery119.moves.has(name)||o.grab||o.pair||
    /grab|grapple|throw|suplex|clinch|takedown|reap/i.test(name))){
   repelled(this,v);return;
  }
 }
 return actionStart.call(this,e,name,total,at,o);
};
const knock=P.knockDown;
P.knockDown=function(e,dir,duration,...args){
 if(get(e)&&e.hp>0){
  const a=this.player.act;
  if(this.player.hold?.victim===e||a?.victim===e&&N.GrappleRecovery119.moves.has(a.name))return false;
  const result=knock.call(this,e,dir,duration,...args);
  if(e.down)e.fallTo=e.fallFrom+(e.fallTo-e.fallFrom)*.32;
  return result;
 }
 return knock.call(this,e,dir,duration,...args);
};
const damage=P.damage;
P.damage=function(e,n,dir,kd,o={}){
 const p=this.player;
 if(e===p&&p.heldBy?.act?.bulkheadPair&&o.attacker!==p.heldBy&&get(o.attacker))return false;
 const live=N.Niko185.liveStatus;
 if(outing(this)&&o.attacker===p&&e!==p){
  const kind=caughtStrike(this,o);
  if(kind&&live(this,p,kind==='arm'?'arm':'leg'))n=Math.max(1,Math.round(n*.72));
 }
 if(!get(e))return damage.call(this,e,n,dir,kd,o);
 const a=e.act,f=(a?.t??0)*60,s=state(e),x=e.x;
 if(o.grab&&(o.attacker===p||!o.attacker))return repelled(this,e);
 if(a?.bulkheadMove==='guard'&&f>=8&&f<29&&o.attacker===p&&(p.x-e.x)*e.dir>=0&&
    Math.abs(p.y-e.y)<=22&&Math.abs(p.x-e.x)<=112){
  const kind=caughtStrike(this,o);
  if(kind&&capture(this,e,a,kind,kind==='arm'?24:29,kind==='arm'?'arm':'concussion'))return true;
 }
 const recovery=a?.bulkheadMove&&f>=a.bulkheadData.hit+a.bulkheadData.active;
 const pairRecovery=a?.bulkheadPair&&a.bulkheadLanded;
 if(recovery||pairRecovery)s.recovery=Math.max(s.recovery,this.time+a.total-a.t);
 const result=damage.call(this,e,n,dir,kd&&n>=(recovery||pairRecovery?18:27),o);
 if(result&&e.hp>0&&!e.down&&!e.flight)e.x=x+(e.x-x)*.30;
 if(a?.bulkheadPair&&e.act!==a)cleanup(this,e,a,true);
 return result;
};
const tick=P.tick;
P.tick=function(dt,input){
 if(!outing(this)&&!(this.practice278&&this.enemies.some(get)))return tick.call(this,dt,input);
 const p=this.player,live=N.Niko185.liveStatus;
 const leg=live(this,p,'leg'),walk=p.walkSpeed,run=p.runSpeed;
 if(leg){p.walkSpeed=(walk||175)*.72;p.runSpeed=(run||250)*.72;}
 if(live(this,p,'concussion'))p.defenseDelay=Math.max(p.defenseDelay,.15);
 try{return tick.call(this,dt,input);}
 finally{
  if(leg){p.walkSpeed=walk;p.runSpeed=run;}
  const e=p.hold?.victim;
  if(get(e)){repelled(this,e);if(p.hold?.victim===e)this.release(p);}
  for(const rival of this.enemies){
   if(!get(rival)||rival.hp<=0||!rival.flight)continue;
   rival.flight=null;
   rival.grappleZ=rival.grappleAngle=rival.grapplePivot=0;
  }
 }
};
N.Bulkheads={profiles,encounters,outing,start,spawn,get,begin};
})(globalThis);
