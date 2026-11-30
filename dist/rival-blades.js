/* Conquer the City rival blade operatives. Frames are authored at 60 Hz. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,D=N.Director148,K=N.ConquerCity;
const mission='rival-blades';
const encounters={harrow:['harrow'],wraith:['wraith'],pair:['harrow','wraith']};
const profiles={
 harrow:{name:'Harrow',hp:110,speed:132,weapon:'sword',moves:{
  slash:{hit:16,active:5,recovery:20,reach:104,damage:17},
  cross:{hit:22,active:6,recovery:24,reach:114,damage:22,travel:68},
  leap:{hit:29,active:5,recovery:31,reach:101,damage:25,travel:148},
  dash:{hit:17,active:0,recovery:19,utility:true},
  guard:{hit:22,active:0,recovery:14,utility:true}
 }},
 wraith:{name:'Wraith',hp:95,speed:219,weapon:'knife',moves:{
  slash:{hit:11,active:4,recovery:18,reach:83,damage:11},
  rush:{hit:16,active:4,recovery:21,reach:83,damage:13,travel:72},
  throw:{hit:17,active:1,recovery:24,reach:430,damage:10},
  dash:{hit:14,active:0,recovery:19,utility:true},
  stance:{hit:29,active:0,recovery:20,utility:true},
  retaliation:{hit:19,active:4,recovery:28,reach:96,damage:18}
 }}
};
const get=e=>profiles[e?.rivalBlade];
const state=e=>e.rivalState;
const review=g=>K.active(g)&&g.campaignCity.mission===mission&&!!g.syndicateBase?.review?.rival;
function start(g,id){
 if(!Object.hasOwn(encounters,id)||(!K.safe(g)&&!review(g)))return false;
 const s=g.campaignCity,p=g.player;
 if(!review(g))s.rivalReturn={hp:p.hp,defense:p.defense};
 g.unlink(p);
 Object.assign(p,{hp:p.maxHp,defense:p.maxDefense,fade:1,down:0,stun:0,shock:0,flight:null,wakeInv:0,standingLock:0,recovering:0,cd:0});
 g.defeatPending=0;
 s.mission=mission;
 s.location={level:mission,room:'bunker'};
 return N.SyndicateBase.start(g,'bunker',{from:K.CONQUER,preserve:true,review:{rival:id,enemies:encounters[id]}});
}
function spawn(g,id,x,y){
 const d=profiles[id];
 if(!d||(!g.practice278&&(!review(g)||!g.syndicateBase.review.enemies.includes(id)||g.enemies.some(e=>e.rivalBlade===id))))return null;
 const e=N.actor('rivalBlade',x,y);
 Object.assign(e,{name:d.name,hp:d.hp,maxHp:d.hp,weapon:d.weapon,weaponProtected:true,
  rivalBlade:id,rivalState:{dashAt:0,guardAt:0,stanceAt:0,lock:0,next:0,attacks:0}});
 g.enemies.push(e);
 g.event('reinforcement',{enemy:e.name});
 return e;
}
function point(g,x,y){
 const b=g.bounds,l=g.groundBounds;
 return {x:N.clamp(x,Math.max(b.min+12,g.camera+24),Math.min(b.max-12,g.camera+936)),
  y:N.clamp(y,l.min+3,l.max-3)};
}
const clear=(g,a,b)=>N.Companion126.clearPath(g,a,b);
function walk(g,e,q,speed,dt){
 const lane=point(g,e.x,q.y);
 const dest=clear(g,e,q)?q:lane;
 if(clear(g,e,dest))N.Street209.move(g,e,dest.x,dest.y,speed,dt);
 e.running=!!e.walk&&speed>=175;
}
const free=e=>e.hp>0&&!e.act&&!e.down&&!e.flight&&!e.entry&&!e.stun&&!e.shock&&!e.heldBy&&!e.hold;
const front=(e,p)=>(p.x-e.x)*e.dir>=0;
const observed=p=>p.act&&p.act.t>=.08&&p.act.t<p.act.hitAt;
function begin(g,e,key,extra={}){
 const m=get(e)?.moves[key],p=g.player;
 if(!m||!free(e)||p.hp<=0||p.down||p.heldBy||g.transition)return false;
 const dir=Math.sign(p.x-e.x)||e.dir||1;
 const total=(m.hit+m.active+m.recovery)/60;
 g.enemyAct(e,'rival'+key,total,m.utility?999:m.hit/60,{
  rivalMove:key,rivalData:m,rivalDir:dir,rivalFrom:{x:e.x,y:e.y},
  defectorCategory543:m.utility?'light':key==='retaliation'?'heavy':'weaponString',
  recoveryStart210:(m.hit+m.active)/60,active:m.active/60,reach:m.reach??0,damage:m.damage??0,
  protectedWeapon:true,counterable:false,...extra
 });
 if(e.act?.rivalMove!==key)return false;
 e.dir=dir;
 if(!m.utility)state(e).attacks++;
 return true;
}
function dash(g,e,dir){
 const b=g.groundBounds,w=e.rivalBlade==='wraith';
 const y=e.y<(b.min+b.max)/2?b.max-7:b.min+7;
 const q=point(g,e.x-dir*(w?106:63),y);
 if(Math.hypot(q.x-e.x,q.y-e.y)<22||!clear(g,e,q)||!begin(g,e,'dash',{rivalDestination:q}))return false;
 state(e).dashAt=g.time+(w?2.8:4.5);
 return true;
}
function ai(g,e,dt){
 if(e.entry){g.advanceEntry(e,dt);return;}
 if(!free(e)||g.transition)return;
 const p=g.player,s=state(e),d=get(e);
 e.walk=0;e.running=false;
 if(p.hp<=0||p.down||p.heldBy||g.time<s.lock)return;
 const dir=Math.sign(p.x-e.x)||e.dir||1,dx=Math.abs(p.x-e.x),dy=Math.abs(p.y-e.y);
 e.dir=dir;
 const ready=g.time>=s.next&&e.cd<=0;
 let key;
 if(ready&&s.retaliation){
  const q=point(g,p.x-p.dir*54,p.y);
  s.retaliation=false;
  if((q.x-p.x)*p.dir<-25&&clear(g,e,q)&&begin(g,e,'retaliation',{rivalDestination:q})){
   e.rivalSmoke={x:e.x,y:e.y,until:g.time+.24};
   return;
  }
 }
 if(ready&&dy<24){
  if(e.rivalBlade==='harrow'){
   if(dx<126&&observed(p)&&g.time>=s.guardAt&&s.lastRead!==p.act){
    s.lastRead=p.act;
    if(s.attacks%3===1&&begin(g,e,'guard')){s.guardAt=g.time+3;return;}
    if(s.attacks%3===2&&g.time>=s.dashAt&&dash(g,e,dir))return;
   }
   if(dx<=102)key='slash';
   else if(dx<=174)key='cross';
   else if(dx<=245)key='leap';
  }else{
   if(dx<111&&observed(p)&&s.lastRead!==p.act){
    s.lastRead=p.act;
    if(g.time>=s.stanceAt&&s.attacks%3===1&&begin(g,e,'stance')){s.stanceAt=g.time+6;return;}
    if(g.time>=s.dashAt&&dash(g,e,dir))return;
   }
   if(dx<=82&&s.attacks%2===0)key='slash';
   else if(dx>=145&&dx<=430&&s.attacks%2===1)key='throw';
   else if(dx>=85&&dx<=147)key='rush';
  }
 }
 if(key){
  if(!begin(g,e,key))s.next=g.time+.16;
  return;
 }
 const gap=e.rivalBlade==='harrow'?74:s.attacks%2?178:64;
 walk(g,e,point(g,p.x-dir*gap,p.y),d.speed,dt);
}
function strike(g,e,a){
 const p=g.player,m=a.rivalData,dx=(p.x-e.x)*a.rivalDir;
 if(p.hp<=0||p.down||p.flight||p.jump||p.heldBy||Math.abs(p.y-e.y)>24||dx<0||dx>m.reach||!clear(g,e,p))return false;
 g.damage(p,m.damage,a.rivalDir,false,{attacker:e,action169:a,unblockable102:a.rivalMove==='retaliation'});
 return true;
}
function projectile(g,e,a){
 const x=e.x+a.rivalDir*24;
 (g.rivalProjectiles??=[]).push({owner:e,x,y:e.y,dir:a.rivalDir,remaining:a.rivalData.reach,damage:a.rivalData.damage});
 g.event('swing');
}
function advance(g,e,a,dt){
 const f=a.t*60,m=a.rivalData,k=a.rivalMove;
 e.dir=a.rivalDir;e.walk=0;e.running=false;
 e.guarding=k==='guard'&&f>=5&&f<m.hit?.05:0;
 if(k==='retaliation'&&f>=9&&!a.rivalMoved){
  a.rivalMoved=true;
  const q=a.rivalDestination,p=g.player;
  if(clear(g,e,q)){e.x=q.x;e.y=q.y;}
  e.dir=a.rivalDir=Math.sign(p.x-e.x)||e.dir;
 }else if(k==='dash'&&!a.rivalDashEnded){
  const q=a.rivalDestination,u=Math.min(1,f/m.hit),from=a.rivalFrom;
  const next={x:from.x+(q.x-from.x)*u,y:from.y+(q.y-from.y)*u};
  if(clear(g,e,next)){e.x=next.x;e.y=next.y;}
  else{a.rivalDestination={x:e.x,y:e.y};a.rivalDashEnded=true;}
  if(u>=1)a.rivalDashEnded=true;
 }else if(m.travel&&f<m.hit){
  walk(g,e,point(g,a.rivalFrom.x+a.rivalDir*m.travel,a.rivalFrom.y),420,dt);
 }
 if(m.utility||a.rivalContact||f+1e-6<m.hit||f>=m.hit+m.active+dt*60)return;
 if(k==='throw')projectile(g,e,a);
 else if(!strike(g,e,a))return;
 a.rivalContact=true;
}
function advanceProjectiles(g,dt){
 const p=g.player;
 g.rivalProjectiles=(g.rivalProjectiles??[]).filter(q=>{
  if(q.owner.hp<=0||!g.enemies.includes(q.owner)||q.remaining<=0)return false;
  const step=Math.min(q.remaining,dt*660),x=q.x+step*q.dir;
  if(!clear(g,q,{x,y:q.y}))return false;
  const closest=N.clamp(p.x,Math.min(x,q.x),Math.max(x,q.x));
  if(p.hp>0&&!p.jump&&!p.down&&!p.flight&&!p.heldBy&&Math.abs(p.y-q.y)<=19&&Math.abs(p.x-closest)<=16){
   g.damage(p,q.damage,q.dir,false,{attacker:q.owner});
   return false;
  }
  q.x=x;q.remaining-=step;return true;
 });
}
const oldAI=P.ai;
P.ai=function(e,dt){return get(e)?ai(this,e,dt):oldAI.call(this,e,dt);};
const oldAdvance=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){
 return a.rivalMove?advance(this,e,a,dt):oldAdvance.call(this,e,a,dt);
};
const oldHit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.rivalMove)return oldHit.call(this,e,a);};
const damage=P.damage;
P.damage=function(e,amount,dir,knock,o={}){
 if(!get(e))return damage.call(this,e,amount,dir,knock,o);
 const a=e.act,k=a?.rivalMove,f=(a?.t??0)*60,s=state(e);
 const ordinary=!o.force&&!o.grab&&!o.flight&&!o.ground&&!o.stageHazard&&!o.unblockable102;
 if(ordinary&&k==='dash'&&!a.rivalDashEnded&&f>=3&&f<a.rivalData.hit-2)return false;
 if(ordinary&&k==='stance'&&f>=6&&f<29&&o.attacker===this.player&&front(e,o.attacker)){
  e.act=null;s.retaliation=true;e.cd=0;
  return true;
 }
 if(ordinary&&k==='guard'&&f>=5&&f<22&&dir===-e.dir){
  this.fx(e.x,e.y-92,'CLANG','#d9e5f0');
  return damage.call(this,e,Math.max(1,Math.round(amount*.25)),dir,false,{...o,hypeArmor:true});
 }
 return damage.call(this,e,amount,dir,knock,o);
};
const finish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 if(get(e)&&a.rivalMove){
  e.guarding=0;
  state(e).next=this.time+(e.rivalBlade==='harrow'?.18:.10);
 }
 return finish.call(this,e,a);
};
const tick=P.tick;
P.tick=function(dt,input){
 const before=this.time,result=tick.call(this,dt,input);
 if(!review(this)||this.transition)this.rivalProjectiles=[];
 else if(this.time>before)advanceProjectiles(this,this.time-before);
 return result;
};
N.RivalBlades={profiles,encounters,review,start,spawn,get,begin};
})(globalThis);
