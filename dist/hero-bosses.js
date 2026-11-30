/* Conquer the City solo hero challenges. Times are authored at 60 Hz. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,K=N.ConquerCity;
const room='bunker',mission='hero-challenge';
const attack=(hit,recovery,reach,damage,pose,extra={})=>({hit,recovery,reach,damage,pose,...extra});
const profiles={
 reina:{name:'Reina',hp:195,speed:147,gap:98,trim:'#a92f54',costume:'royal-uniform',defense:'blade',moves:{
  kick:attack(17,24,103,15,'runKick'),
  sword:attack(27,36,133,24,'sword',{travel:63,knock:true,arc:true}),
  blitz:attack(25,40,103,25,'dashSword',{travel:137,knock:true,arc:true}),
  guard:attack(31,29,0,0,'block',{utility:'guard'})
 }},
 broxton:{name:'Broxton',hp:245,speed:105,gap:67,trim:'#c6a46d',costume:'burgundy-hood',defense:'iron',moves:{
  body:attack(18,27,78,17,'broxBody'),
  lariat:attack(28,45,92,29,'broxClothesline',{travel:122,knock:true}),
  slam:attack(23,43,66,34,'broxPowerSlam',{pair:true}),
  guard:attack(32,28,0,0,'block',{utility:'armor'})
 }},
 nova:{name:'Skylar Nova',hp:210,speed:155,gap:86,trim:'#d186eb',costume:'tracksuit',defense:'hype',moves:{
  knee:attack(18,27,81,16,'airKnee'),
  dropkick:attack(22,43,94,24,'runKick',{travel:117,knock:true,lift:29}),
  suplex:attack(24,40,63,30,'novaBelly',{pair:true}),
  guard:attack(26,31,0,0,'block',{utility:'armor'})
 }},
 forest:{name:'Forest & Gunner',hp:205,speed:137,gap:169,trim:'#a5b574',defense:'cover',moves:{
  slash:attack(16,28,87,15,'knife',{arc:true}),
  bolts:attack(28,31,286,22,'crossbow',{volley:true}),
  gunner:attack(33,42,170,24,'block',{dog:true,knock:true}),
  guard:attack(24,25,0,0,'block',{utility:'dodge',travel:53})
 }},
 niko:{name:'Niko',hp:190,speed:130,gap:92,trim:'#b34849',defense:'read',moves:{
  palm:attack(23,33,86,18,'palmStrike'),
  heel:attack(28,39,103,24,'runKick',{travel:36,knock:true}),
  counter:attack(20,40,95,28,'palmStrike',{knock:true}),
  guard:attack(36,34,0,0,'block',{utility:'guard'})
 }},
 orion:{name:'Orion',hp:250,speed:121,gap:139,trim:'#5ddaf1',defense:'capacitor',moves:{
  strike:attack(20,29,90,18,'combo'),
  beam:attack(40,52,311,29,'orionBeam',{beam:true}),
  rush:attack(31,41,90,26,'dashSword',{travel:134,knock:true,lift:18}),
  slam:attack(25,44,61,32,'orionChoke',{pair:true}),
  guard:attack(27,35,0,0,'block',{utility:'armor'})
 }},
 nightshade:{name:'Nightshade',hp:195,speed:161,gap:153,trim:'#ec5baa',defense:'cover',moves:{
  baton:attack(17,29,101,18,'combo',{arc:true}),
  shot:attack(28,34,272,19,'pistol',{volley:true}),
  kick:attack(22,35,90,23,'runKick',{travel:112,knock:true}),
  guard:attack(24,30,0,0,'block',{utility:'dodge',travel:69})
 }},
 jack:{name:'Jack Taylor',hp:215,speed:140,gap:103,trim:'#e5b66a',defense:'read',moves:{
  hook:attack(19,27,87,18,'combo'),
  rush:attack(29,39,101,24,'runKick',{travel:104,knock:true}),
  counter:attack(24,34,98,24,'combo',{knock:true}),
  guard:attack(33,31,0,0,'block',{utility:'guard'})
 }}
};
const get=e=>e&&Object.hasOwn(profiles,e.heroBoss)?profiles[e.heroBoss]:null;
const active=g=>K.active(g)&&g.campaignCity.mission===mission&&!!g.syndicateBase?.review?.heroBoss;
const practicePrefix='hero-boss-';
const practiceId=id=>typeof id==='string'&&id.startsWith(practicePrefix)&&Object.hasOwn(profiles,id.slice(practicePrefix.length))
 ?id.slice(practicePrefix.length):null;
const practiceOptions=()=>Object.entries(profiles).map(([id,d])=>({
 id:practicePrefix+id,name:d.name+' (Hero Boss)',kind:'Boss',available:true
}));
const enabled=(g,e)=>active(g)||(!!g.practice278&&e.heroChallenge?.practice===true);
const pairName='heroChallengeFollowThrough';
N.GrappleRecovery119.moves.add(pairName);
const C=N.clamp;
const clear=(g,a,b)=>N.Companion126.clearPath(g,a,b);
const targetReady=(g,p)=>p.hp>0&&!p.jump&&!p.down&&!p.flight&&!p.heldBy&&!p.wakeInv&&!N.GrappleRecovery119.active(p);
const idle=e=>e.hp>0&&!e.entry&&!e.act&&!e.stun&&!e.shock&&!e.down&&!e.flight&&!e.hold&&!e.heldBy;
function start(g,id){
 if(!Object.hasOwn(profiles,id)||(!K.safe(g)&&!active(g)))return false;
 const p=g.player,s=g.campaignCity;
 if(!active(g))s.heroChallengeReturn={hp:p.hp,defense:p.defense};
 g.unlink(p);
 Object.assign(p,{hp:p.maxHp,defense:p.maxDefense,down:0,stun:0,shock:0,jump:0,flight:null,
  fade:1,inv:0,wakeInv:0,cd:0,standingLock:0,recovering:0,pairVisual:null});
 g.defeatPending=0;
 s.mission=mission;s.location={level:mission,room};
 return N.SyndicateBase.start(g,room,{from:K.CONQUER,preserve:true,review:{heroBoss:id,enemies:[id]}});
}
function spawn(g,id,x,y){
 if(!active(g)||g.syndicateBase.review.heroBoss!==id||!Object.hasOwn(profiles,id)||g.enemies.length)return null;
 return create(g,id,x,y,false);
}
function create(g,id,x,y,practice){
 const d=profiles[id],e=N.actor('heroChallenge',x,y);
 Object.assign(e,{heroBoss:id,name:d.name,hp:d.hp,maxHp:d.hp,grabClassificationOverride223:'HEAVY_BOSS',
  heroChallenge:{next:g.time+.7,count:0,phase:false,guardAt:0,lastMove:null,counter:false,practice}});
 if(!practice){g.enemies.push(e);g.event('reinforcement',{enemy:d.name});}
 return e;
}
function spawnPractice(g,key,x,y){
 const id=practiceId(key);
 if(!g.practice278||!id)return null;
 const e=create(g,id,x,y,true);
 e.id=key;
 return e;
}
function point(g,x,y){
 return {x:C(x,Math.max(g.bounds.min+16,g.camera+25),Math.min(g.bounds.max-16,g.camera+935)),
  y:C(y,g.groundBounds.min+3,g.groundBounds.max-3)};
}
function begin(g,e,key){
 const m=get(e)?.moves[key],p=g.player;
 if(!enabled(g,e)||!m||!idle(e)||!targetReady(g,p)||g.transition)return false;
 const d=Math.sign(p.x-e.x)||e.dir||1;
 const travel=m.utility==='dodge'?-m.travel:m.travel??0;
 const distance=m.utility?travel:Math.min(travel,Math.max(0,Math.abs(p.x-e.x)-44));
 const x=e.x+d*distance;
 const y=m.utility==='dodge'?e.y+(p.y>=e.y?-24:24):e.y;
 const total=(m.hit+5+m.recovery)/60;
 g.enemyAct(e,'challenge'+key,total,m.utility?999:m.hit/60,{
  heroBossMove:key,heroBossData:m,heroBossDir:d,heroBossFrom:{x:e.x,y:e.y},heroBossTo:point(g,x,y),
  active:5/60,reach:m.reach,damage:m.damage,counterable:false
 });
 if(e.act?.heroBossMove!==key)return false;
 e.dir=d;
 if(key==='guard')e.heroChallenge.guardAt=g.time+5.2;
 else e.heroChallenge.count++;
 e.heroChallenge.lastMove=key;
 return true;
}
function ai(g,e,dt){
 if(e.entry){g.advanceEntry(e,dt);return;}
 if(!idle(e)||g.transition)return;
 const p=g.player,s=e.heroChallenge,d=get(e);
 e.walk=0;e.running=false;
 if(!targetReady(g,p)||g.time<s.next)return;
 const dx=Math.abs(p.x-e.x),dy=Math.abs(p.y-e.y);
 e.dir=Math.sign(p.x-e.x)||e.dir;
 if(!s.phase&&e.hp<=e.maxHp*.5){s.phase=true;g.event('heroBossPhase',{hero:e.heroBoss});}
 if(e.cd<=0){
  if(s.counter){
   s.counter=false;
   if(dx<=100&&dy<=23&&begin(g,e,'counter'))return;
  }
  if(dx<135&&dy<25&&s.guardAt<=g.time&&s.count>0&&s.count%(s.phase?2:3)===0&&s.lastMove!=='guard'&&begin(g,e,'guard'))return;
  const open=Object.entries(d.moves).filter(([id,m])=>!m.utility&&id!=='counter'&&
   (m.pair||m.beam||m.volley?dy<=20:dy<=26)&&dx<=m.reach+(m.travel??0)&&
   (!m.pair||dx>22)&&(!(m.beam||m.volley||m.dog)||dx>=82));
  const options=open.filter(([id])=>id!==s.lastMove);
  const choices=options.length?options:open;
  const preferred=choices.find(([,m])=>
   dx>=155&&(m.beam||m.volley||m.travel>100)||
   dx<=64&&m.pair&&s.count%3===1||
   s.phase&&e.heroBoss==='forest'&&m.dog);
  const pick=preferred??choices[s.count%Math.max(1,choices.length)];
  if(pick&&begin(g,e,pick[0]))return;
 }
 const target=point(g,p.x-e.dir*d.gap,p.y);
 if(clear(g,e,target))N.Street209.move(g,e,target.x,target.y,d.speed*(s.phase?1.08:1),dt);
 else{
  const exit=point(g,e.x,p.y+(e.y<=p.y?-32:32));
  if(clear(g,e,exit))N.Street209.move(g,e,exit.x,exit.y,d.speed,dt);
 }
}
function release(g,e,a,interrupted=false){
 if(!a?.heroBossPair)return;
 const p=a.victim;
 if(p.pairVisual?.action===a)p.pairVisual=null;
 if(e.hold?.victim===p)g.release(e);
 if(interrupted&&a.grappleSession119?.active)N.GrappleRecovery119.end(g,a.grappleSession119,true);
}
function capture(g,e,m,d){
 const p=g.player;
 if(!targetReady(g,p)||p.inv||p.hold||N.Broxton179.armor(g)||p.blocking&&(e.x-p.x)*p.dir>=0)return false;
 g.unlink(p);
 p.heldBy=e;e.hold={victim:p,age:0,strikes:0,instant:true};
 g.start(e,pairName,1.18,.70,{victim:p,heroBossPair:true,heroBossData:m,heroBossDir:d,
  heroBossFrom:{x:p.x,y:p.y,dir:p.dir},counterable:false});
 if(!e.act?.heroBossPair){p.heldBy=null;e.hold=null;return false;}
 g.cancelCharge();
 Object.assign(p,{act:null,attackGesture:null,attackCanceled:true,blocking:false,catchUntil:-1,counterReady186:null,escape:0});
 g.event('captured',{enemy:e.heroBoss});
 return true;
}
function pair(g,e,a){
 const p=a.victim;
 if(a.heroBossImpact)return;
 if(e.hp<=0||p.hp<=0||p.heldBy!==e){release(g,e,a,true);return;}
 const d=a.heroBossDir,u=C(a.t/a.hitAt,0,1),q=a.heroBossFrom;
 const split=e.heroBoss==='nova'?-1:1;
 p.x=C(q.x+(e.x+d*split*52-q.x)*u,g.bounds.min,g.bounds.max);
 p.y=e.y;p.jump=0;p.walk=0;
 const scale=N.Forest125.scale(p);
 p.pairVisual={owner:e,action:a,cx:p.x,cy:p.y-76*scale-Math.sin(Math.PI*u)*58,
  angle:d*split*u*1.53,pivot:76,sourceDir:q.dir,groundY:e.y};
 if(u<.999999)return;
 a.heroBossImpact=true;
 release(g,e,a);
 p.inv=0;
 g.damage(p,a.heroBossData.damage,d,true,{attacker:e,force:true,grab:true});
}
function advance(g,e,a,dt){
 const p=g.player,m=a.heroBossData,f=a.t*60,d=a.heroBossDir;
 e.dir=d;e.walk=0;e.running=false;
 if(m.travel&&f>=7&&f<m.hit){
  const u=C((f-7)/(m.hit-7),0,1),from=a.heroBossFrom,to=a.heroBossTo;
  const q={x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u};
  if(clear(g,e,q)){e.x=q.x;e.y=q.y;}
 }
 if(m.utility||a.heroBossContact||f+1e-6<m.hit||f>=m.hit+5+dt*60)return;
 const dx=(p.x-e.x)*d;
 if(!targetReady(g,p)||dx<-6||dx>m.reach||Math.abs(p.y-e.y)>(m.beam?22:25)||!clear(g,e,p))return;
 if(m.pair){capture(g,e,m,d);return;}
 a.heroBossContact=!!g.damage(p,m.damage,d,!!m.knock,{attacker:e,action169:a});
}
const aiOld=P.ai;
P.ai=function(e,dt){return get(e)&&enabled(this,e)?ai(this,e,dt):aiOld.call(this,e,dt);};
const action=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){
 if(a.heroBossPair)return pair(this,e,a);
 if(a.heroBossMove)return advance(this,e,a,dt);
 return action.call(this,e,a,dt);
};
const hit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.heroBossMove&&!a.heroBossPair)return hit.call(this,e,a);};
const finish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 if(get(e)&&(a.heroBossMove||a.heroBossPair)){
  e.heroChallenge.next=this.time+.15;
  release(this,e,a);
 }
 return finish.call(this,e,a);
};
const damage=P.damage;
P.damage=function(e,amount,dir,knock,o={}){
 const d=get(e),a=e.act;
 if(!d)return damage.call(this,e,amount,dir,knock,o);
 const p=this.player,m=a?.heroBossData,f=(a?.t??0)*60;
 if(m?.utility&&f>=8&&f<m.hit-3&&e.hp>0&&o.attacker===p&&
    (p.x-e.x)*e.dir>=0&&!o.force&&!o.grab&&!o.airborne){
  if(m.utility==='guard'&&!p.heldWeapon248&&!o.bullet255&&!o.unblockable102){
   this.fx(e.x,e.y-103,d.defense==='blade'?'SWORD GUARD':'GUARDED',d.trim);
   if(d.defense==='read'&&Math.abs(p.x-e.x)<=105&&Math.abs(p.y-e.y)<24)e.heroChallenge.counter=true;
   return damage.call(this,e,Math.max(1,Math.round(amount*.25)),dir,false,{...o,hypeArmor:true});
  }
  if(m.utility==='armor')return damage.call(this,e,Math.max(1,Math.round(amount*.54)),dir,false,{...o,hypeArmor:true});
 }
 const result=damage.call(this,e,amount,dir,knock,o);
 if(a?.heroBossPair&&a!==e.act)release(this,e,a,true);
 return result;
};
N.HeroBosses={profiles,get,active,start,spawn,begin,practiceId,practiceOptions,spawnPractice};
})(globalThis);
