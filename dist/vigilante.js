/* Lockwarden pursues the Syndicate on outdoor Conquer the City outings. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,K=N.ConquerCity,M=N.MasterItems319;
const name='Lockwarden',hp=260;
const rules={threshold:60,victoryCooldown:300,arrestCooldown:150,withdrawCooldown:120,
 bail:3500,victoryNotoriety:10,arrestNotoriety:5,outingNotoriety:9};
const moves={
 baton:{hit:19,active:5,recovery:25,reach:116,damage:22,shock:.38,category:'weaponString'},
 runningKick:{hit:22,active:6,recovery:24,reach:92,travel:104,damage:20,category:'heavy'},
 slide:{hit:19,active:7,recovery:32,reach:84,travel:136,damage:17,category:'heavy'},
 stunShot:{hit:23,active:1,recovery:24,reach:440,damage:13,shock:.46,category:'firearm'},
 pellets:{hit:26,active:1,recovery:34,reach:245,damage:16,category:'bossSpecial'},
 backflip:{hit:20,active:0,recovery:23,reach:0,utility:true}
};
function state(g){
 const s=g.campaignCity.blackline??={wait:0,bailDue:0,serial:0};
 for(const k of ['wait','bailDue','serial'])if(!Number.isFinite(s[k])||s[k]<0)s[k]=0;
 return s;
}
const target=g=>g.enemies.find(e=>e.blackline&&e.hp>0);
function pursuitArea(g){
 return K.field(g)&&!g.syndicateBase?.review&&!!N.SyndicateBase.fieldRooms[g.syndicateBase?.key]?.outdoor;
}
const probability=score=>score<=rules.threshold?0:Math.min(.85,.28+(score-61)*.014);
function collectBail(g,amount){
 if(!K.active(g))return 0;
 const s=state(g),paid=Math.min(amount,s.bailDue);
 s.bailDue-=paid;
 return paid;
}
function spawn(g){
 if(!pursuitArea(g)||g.syndicateBase.hitchEncounter||!g.zoneClear||g.pending.length||g.enemies.some(e=>e.hp>0&&!e.fleeing)||g.transition||
    g.player.hp<=0||g.player.down||g.player.act||!g.isFree(g.player)||g.campaignCity.score<=rules.threshold||state(g).wait>0)return null;
 const p=g.player,b=g.bounds,dir=p.x>g.camera+480?-1:1;
 const x=N.clamp(p.x+dir*285,b.min+20,b.max-20);
 if(Math.abs(x-p.x)<145||!N.Companion126.clearPath(g,{x,y:p.y},p))return null;
 const s=state(g),e=create(g,x,p.y,-dir,++s.serial);
 g.enemies.push(e);g.zoneClear=false;g.focusEnemy(e);
 g.event('reinforcement',{enemy:name});
 g.fx(e.x,e.y-150,name.toUpperCase(),'#ffc784');
 return e;
}
function create(g,x,y,dir,serial){
 const e=N.actor('blackline',x,y);
 Object.assign(e,{blackline:true,boss185:true,weaponProtected:true,name,hp,maxHp:hp,dir,
  vigilanteSerial:serial,vigilante:{next:g.time+1,evadeAt:0,shockAt:0,cycle:0},cd:0});
 return e;
}
function begin(g,e,key,extra={}){
 const m=moves[key],p=g.player;
 if(!m||e.act||e.down||e.flight||e.heldBy||e.stun||p.hp<=0||g.transition)return false;
 const dir=Math.sign(p.x-e.x)||e.dir||1;
 g.enemyAct(e,m.utility?'enemyDodgeBlackline':'blackline-'+key,(m.hit+m.active+m.recovery)/60,m.utility?999:m.hit/60,{
  vigilanteMove:key,defectorCategory543:m.category,rivalDir:dir,originX:e.x,originY:e.y,
  aimX:p.x,aimY:p.y,recoveryStart210:(m.hit+m.active)/60,reach:m.reach,damage:m.damage??0,
  active:m.active/60,counterable:false,...extra});
 if(e.act?.vigilanteMove!==key)return false;
 e.dir=dir;
 if(!m.utility)e.vigilante.cycle++;
 return true;
}
function move(g,e,x,y,speed,dt){
 const p={x:N.clamp(x,Math.max(g.bounds.min,g.camera+20),Math.min(g.bounds.max,g.camera+940)),
  y:N.clamp(y,g.groundBounds.min+2,g.groundBounds.max-2)};
 const q=N.Companion126.clearPath(g,e,p)?p:{x:e.x,y:p.y};
 if(N.Companion126.clearPath(g,e,q))N.Street209.move(g,e,q.x,q.y,speed,dt);
}
function ai(g,e,dt){
 const p=g.player,s=e.vigilante;
 if(e.hp<=0||e.act||e.down||e.flight||e.stun||e.shock||e.heldBy||p.hp<=0||p.down||p.heldBy)return;
 e.walk=0;
 const dir=Math.sign(p.x-e.x)||e.dir||1,dx=Math.abs(p.x-e.x),lane=Math.abs(p.y-e.y)<23;
 e.dir=dir;
 if(g.time<s.next||e.cd>0)return;
 if(lane&&dx<100&&p.act&&p.act.t>.09&&p.act.t<p.act.hitAt&&g.time>=s.evadeAt){
  const toX=N.clamp(e.x-dir*85,g.bounds.min+15,g.bounds.max-15);
  if(Math.abs(toX-e.x)>30&&N.Companion126.clearPath(g,e,{x:toX,y:e.y})&&begin(g,e,'backflip',{toX})){
   s.evadeAt=g.time+5;return;
  }
 }
 let key;
 if(lane){
  if(dx<112)key='baton';
  else if(dx<200)key=s.cycle%2?'slide':'runningKick';
  else if(dx<245&&s.cycle%3===0)key='pellets';
  else if(dx<440)key='stunShot';
 }
 if(key){
  if(!begin(g,e,key))s.next=g.time+.2;
  return;
 }
 move(g,e,p.x-dir*125,p.y,178,dt);
}
function contact(g,e,x,y,reach,dir,m){
 const p=g.player;
 if(p.hp<=0||p.down||p.flight||p.jump||p.heldBy||Math.abs(p.y-y)>22||
    (p.x-x)*dir<0||Math.abs(p.x-x)>reach||!N.Companion126.clearPath(g,{x,y},p))return false;
 const prior=p.hp;
 g.damage(p,m.damage,dir,false,{attacker:e});
 if(m.shock&&p.hp<prior&&g.time>=e.vigilante.shockAt){
  p.shock=Math.max(p.shock,m.shock);e.vigilante.shockAt=g.time+3.2;
 }
 return true;
}
function launch(g,e,a,m){
 const list=g.vigilanteProjectiles??=[];
 if(a.vigilanteMove==='stunShot'){
  list.push({owner:e,kind:'shot',x:e.x+a.rivalDir*37,y:e.y,dir:a.rivalDir,life:.65});
  g.event('gunshot',{enemy:name});
 }else{
  for(const pad of [-48,0,48]){
   const x=N.clamp(a.aimX+pad,g.bounds.min+15,g.bounds.max-15);
   if(!N.Companion126.clearPath(g,e,{x,y:a.aimY}))continue;
   list.push({owner:e,kind:'pellet',x,y:a.aimY,age:0,life:.84,detonate:.52+Math.abs(pad)/500});
  }
 }
}
function advance(g,e,a,dt){
 const key=a.vigilanteMove,m=moves[key],f=a.t*60;
 e.walk=0;e.dir=a.rivalDir;
 if(key==='backflip'&&f<m.hit)move(g,e,a.toX,a.originY,320,dt);
 if(m.travel&&f<m.hit)move(g,e,a.originX+a.rivalDir*m.travel,a.originY,405,dt);
 if(m.utility||a.vigilanteContact||f+1e-6<m.hit||f>=m.hit+m.active+dt*60)return;
 if(key==='pellets'||key==='stunShot')launch(g,e,a,m);
 else if(!contact(g,e,e.x,e.y,m.reach,a.rivalDir,m))return;
 a.vigilanteContact=true;
}
function projectiles(g,dt){
 const p=g.player;
 g.vigilanteProjectiles=(g.vigilanteProjectiles??[]).filter(q=>{
  if(q.owner.hp<=0||!g.enemies.includes(q.owner))return false;
  q.life-=dt;
  if(q.kind==='shot'){
   const dx=dt*715,from=q.x;q.x+=q.dir*dx;
   if(!N.Companion126.clearPath(g,{x:from,y:q.y},q)||
      contact(g,q.owner,from,q.y,dx+9,q.dir,moves.stunShot))return false;
  }else{
   q.age+=dt;
   if(!q.exploded&&q.age>=q.detonate){
    q.exploded=true;
    const dir=Math.sign(p.x-q.x)||q.owner.dir;
    if(Math.abs(p.x-q.x)<=37&&!p.vigilanteBlastAt)
     if(contact(g,q.owner,q.x,q.y,37,dir,moves.pellets))p.vigilanteBlastAt=g.time+.42;
    g.event('powerHit');
   }
  }
  return q.life>0;
 });
 if(p.vigilanteBlastAt<=g.time)delete p.vigilanteBlastAt;
}
function arrest(g){
 if(g.vigilanteArrest)return;
 const s=state(g),wallet=M.state(g),paid=Math.min(wallet.wallet,rules.bail);
 wallet.wallet-=paid;s.bailDue+=rules.bail-paid;s.wait=rules.arrestCooldown;
 K.change(g,-rules.arrestNotoriety,{source:'blackline-arrest'});
 g.unlink(g.player);
 g.vigilanteArrest={time:4.2,paid,due:s.bailDue};
 g.vigilanteProjectiles=[];
}
const startAI=P.ai;
P.ai=function(e,dt){return e.blackline?ai(this,e,dt):startAI.call(this,e,dt);};
const startAdvance=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){
 return a.vigilanteMove?advance(this,e,a,dt):startAdvance.call(this,e,a,dt);
};
const enemyHit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.vigilanteMove)return enemyHit.call(this,e,a);};
const damage=P.damage;
P.damage=function(e,amount,dir,knock,o={}){
 const alive=e.hp>0,foe=K.active(this)&&e===this.player&&target(this);
 if(e.blackline&&!o.force&&!o.grab&&!o.ground&&!o.stageHazard){
  const a=e.act,k=a?.vigilanteMove,f=(a?.t??0)*60;
  if(k==='backflip'&&f>=5&&f<17)return false;
  amount*=.84;
  if(k==='baton'&&f>=14&&f<24)o={...o,hypeArmor:true};
 }
 const hit=damage.call(this,e,amount,dir,knock,o);
 if(!K.active(this)||!alive||e.hp>0)return hit;
 if(foe){arrest(this);return hit;}
 if(e.blackline){
  state(this).wait=rules.victoryCooldown;
  K.change(this,rules.victoryNotoriety,{source:'blackline-defeat'});
  M.create(this,'blacklineBounty',e.x,e.y,'blackline-'+e.vigilanteSerial);
 }
 return hit;
};
const tick=P.tick;
P.tick=function(dt,input){
 if(this.vigilanteArrest){
  if(this.playing)this.vigilanteArrest.time-=Math.min(dt,.04);
  if(this.vigilanteArrest.time<=0){
   this.vigilanteArrest=null;
   K.returnHQ(this);
  }
  return;
 }
 const before=this.time,out=tick.call(this,dt,input),elapsed=this.time-before;
 if(elapsed<=0||this.vigilanteArrest)return out;
 if(this.practice278){projectiles(this,elapsed);return out;}
 if(!K.active(this))return out;
 const s=state(this);
 s.wait=Math.max(0,s.wait-elapsed);
 if(!pursuitArea(this)||this.transition){this.vigilanteProjectiles=[];return out;}
 projectiles(this,elapsed);
 if(this.vigilanteArrest)return out;
 const visit=this.syndicateBase;
 if(!visit.blacklineClear&&this.zoneClear&&!this.enemiesRemaining&&this.enemies.some(e=>!e.blackline&&e.hp<=0)){
  visit.blacklineClear=true;
  K.change(this,rules.outingNotoriety,{source:'district-clear'});
 }
 if(!visit.hitchEncounter&&visit.blacklineClear&&this.zoneClear&&this.campaignCity.score>rules.threshold&&s.wait===0){
  visit.blacklineCheck??=this.time+1.4;
  if(this.time>=visit.blacklineCheck){
   visit.blacklineCheck=this.time+20;
   if(Math.random()<probability(this.campaignCity.score))spawn(this);
  }
 }
 return out;
};
N.Vigilante={name,hp,rules,moves,state,target,probability,collectBail,spawn,create,begin};
})(globalThis);
