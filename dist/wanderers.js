/* Conquer the City street crews and isolated practice share these actors and actions. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,C=N.clamp;
const profiles={
 nails:{name:'Nails',hp:85,speed:158,gap:68,height:180,weapon:null},
 brenna:{name:'Brenna',hp:70,speed:130,gap:118,height:177,weapon:'bat'},
 tommy:{name:'Tommy',hp:75,speed:146,gap:295,height:179,weapon:'pistol'},
 sledge:{name:'Sledge',hp:100,speed:105,gap:145,height:191,weapon:'club'}
};
const moves={
 combo:{hits:[11,19,29],damage:[4,5,8],reach:82,lane:20,end:50},
 charge:{hits:[32],damage:[18],reach:100,lane:22,end:62,travel:56,knock:true},
 grab:{hits:[20],damage:[0],reach:65,lane:18,end:43},
 sweep:{hits:[23],damage:[18],reach:151,lane:36,end:57,knock:true},
 batDrop:{hits:[33],damage:[24],reach:128,lane:22,end:76,knock:true},
 shot:{hits:[23],damage:[12],reach:465,lane:14,end:50},
 reload:{hits:[52],damage:[0],reach:0,lane:0,end:62},
 pistolCheck:{hits:[12],damage:[7],reach:72,lane:19,end:39},
 crush:{hits:[40],damage:[27],reach:155,lane:30,end:88,knock:true},
 hammerSweep:{hits:[31],damage:[19],reach:137,lane:44,end:72,knock:true}
};
const get=e=>Object.hasOwn(profiles,e?.wanderer)?profiles[e.wanderer]:null;
const held='wandererClinchFollowThrough';
N.GrappleRecovery119.moves.add(held);
const clear=(g,a,b)=>N.Companion126.clearPath(g,a,b);
const bounds=(g,x,y)=>({x:C(x,Math.max(g.bounds.min+12,g.camera+24),Math.min(g.bounds.max-12,g.camera+936)),
 y:C(y,g.groundBounds.min+3,g.groundBounds.max-3)});
function spawn(g,id,x,y){
 const d=Object.hasOwn(profiles,id)?profiles[id]:null;
 if(!d||(!g.practice278&&!N.ConquerCity.field(g)))return null;
 const e=N.actor('wanderer',x,y);
 Object.assign(e,{wanderer:id,name:d.name,hp:d.hp,maxHp:d.hp,weapon:d.weapon,weaponProtected:true,
  ammo:id==='tommy'?4:0,maxAmmo:id==='tommy'?4:0,wandererAI:{count:0,opened:-1,next:g.time+.65}});
 g.enemies.push(e);
 return e;
}
const beats={
 civicRetail:[['nails','brenna'],['nails','tommy','brenna']],
 civicKitchen:[['nails','brenna'],['brenna','sledge']],
 civicOffice:[['nails','tommy'],['brenna','tommy','sledge']],
 civicPark:[['nails','nails'],['nails','brenna','sledge']],
 civicWork:[['nails','brenna'],['nails','tommy','sledge']]
};
function waves(key,civilian,rng=Math.random){
 const [first,second]=beats[key];
 return [{wandererWave:first},rng()<.22?civilian[1]:{wandererWave:second}];
}
function spawnWave(g,roster){
 g.wandererTurnAt=g.time+.55;
 const p=g.player,l=g.groundBounds,right=p.x<(g.bounds.min+g.bounds.max)/2;
 roster.forEach((id,i)=>{
  const dir=(i===2?!right:right)?-1:1;
  const range=id==='tommy'?340:185+i*35;
  const q=bounds(g,p.x-dir*range,C(p.y+[-5,21,-20][i],l.min+4,l.max-4));
  const fromX=g.camera+(dir<0?980:-20);
  const e=spawn(g,id,fromX,q.y);
  Object.assign(e,{dir,cd:.4+i*.18,activeAt:g.time+.3,
   entry:{fromX,fromY:q.y,toX:q.x,toY:q.y,t:0,speed239:200}});
  g.event('reinforcement',{enemy:e.name,wanderer:id});
 });
}
function usable(g,e){
 return e.hp>0&&!e.entry&&!e.act&&!e.stun&&!e.shock&&!e.down&&!e.flight&&!e.heldBy&&!e.hold&&e.activeAt<=g.time;
}
function lineClear(g,e){
 const p=g.player,lo=Math.min(e.x,p.x),hi=Math.max(e.x,p.x);
 return clear(g,e,p)&&!g.enemies.some(o=>o!==e&&o.hp>0&&!o.down&&!o.flight&&!o.entry
  &&o.x>lo&&o.x<hi&&Math.abs(o.y-e.y)<17);
}
function begin(g,e,key){
 const m=moves[key],p=g.player,s=e.wandererAI;
 if(!get(e)||!m||!usable(g,e)||g.transition||p.hp<=0||p.down||p.heldBy)return false;
 if(key!=='reload'&&(g.time<(g.wandererTurnAt??0)||g.enemies.some(o=>get(o)&&o.act?.wandererMove&&o.act.wandererMove!=='reload')
  ||g.projectiles.some(q=>q.wandererShot)))return false;
 if(key==='shot'&&(!e.ammo||!lineClear(g,e)))return false;
 const dir=Math.sign(p.x-e.x)||e.dir||1;
 g.enemyAct(e,'wanderer'+key,m.end/60,m.hits[0]/60,{wandererMove:key,wandererData:m,
  wandererDir:dir,wandererFrom:e.x,wandererAimY:e.y,wandererContacts:new Set(),reach:m.reach,
  damage:m.damage[0],counterable:false,active:.085});
 if(e.act?.wandererMove!==key)return false;
 e.dir=dir;
 if(key!=='reload'){
  s.count++;s.opened=g.time;
  g.wandererTurnAt=g.time+(m.hits.at(-1)+9)/60;
 }
 return true;
}
function choose(g,e,distance,lane){
 const p=g.player,s=e.wandererAI,n=s.count;
 if(e.wanderer==='tommy'){
  if(distance<68&&lane<20)return 'pistolCheck';
  if(!e.ammo&&distance>150)return 'reload';
  if(e.ammo&&distance>=165&&distance<=460&&lane<=14&&lineClear(g,e))return 'shot';
  return null;
 }
 if(e.wanderer==='nails'&&lane<=20){
  if(distance<60&&n%4===2&&!p.blocking)return 'grab';
  if(distance<=80&&!(p.blocking&&n%2===1))return 'combo';
  if(distance<=148)return 'charge';
 }
 if(e.wanderer==='brenna'){
  if(distance<=125&&lane<=22&&(p.blocking||n%3===2))return 'batDrop';
  if(distance<=148&&lane<=34)return 'sweep';
 }
 if(e.wanderer==='sledge'){
  if(distance<=155&&lane<=29)return 'crush';
  if(distance<=130&&lane<=42)return 'hammerSweep';
 }
 return null;
}
function ai(g,e,dt){
 if(e.entry){g.advanceEntry(e,dt);return;}
 const p=g.player,d=get(e),s=e.wandererAI;
 if(!usable(g,e)||g.transition)return;
 e.walk=0;e.running=false;
 if(p.hp<=0)return;
 const dx=p.x-e.x,dy=p.y-e.y,dir=Math.sign(dx)||e.dir||1,distance=Math.abs(dx);
 const crew=g.enemies.filter(o=>get(o)&&o.hp>0&&!o.entry);
 const actor=crew.find(o=>o.act?.wandererMove&&o.act.wandererMove!=='reload');
 const group=crew.length>1,key=choose(g,e,distance,Math.abs(dy));
 e.dir=dir;
 if(key&&e.cd<=0&&g.time>=s.next){
  const waiting=crew.some(o=>o!==e&&usable(g,o)&&o.cd<=0&&o.wandererAI.next<=g.time
   &&o.wandererAI.opened<s.opened&&choose(g,o,Math.abs(p.x-o.x),Math.abs(p.y-o.y)));
  if((key==='reload'||!waiting)&&begin(g,e,key))return;
 }
 const side=crew.indexOf(e)%2===0?-1:1;
 let lane=0,gap=e.wanderer==='nails'&&s.count%4===2?52:d.gap;
 if(group&&actor&&actor!==e){lane=side*(e.wanderer==='tommy'?32:25);gap+=e.wanderer==='tommy'?0:29;}
 else if(group&&e.wanderer==='tommy'&&!lineClear(g,e))lane=side*29;
 else if(e.wanderer==='sledge'&&distance>160)lane=side*16;
 if(e.wanderer==='brenna'&&actor&&actor!==e)gap+=17;
 const target=bounds(g,p.x-dir*gap,p.y+lane);
 if(clear(g,e,target))N.Street209.move(g,e,target.x,target.y,d.speed,dt);
}
function release(g,e,a){
 const p=a.victim;
 if(e.hold?.victim===p)g.release(e);
 if(p?.heldBy===e)p.heldBy=null;
}
function capture(g,e,a){
 const p=g.player;
 if(p.inv||p.hold||p.heldBy||p.jump||p.down||p.flight||N.GrappleRecovery119.active(p))return;
 const dir=a.wandererDir;
 g.unlink(p);p.heldBy=e;e.hold={victim:p,age:0,strikes:0,instant:true};
 g.start(e,held,1,.7,{wandererMove:'grab',wandererPair:true,wandererDir:dir,victim:p,wandererContacts:new Set()});
 if(!e.act?.wandererPair){release(g,e,{victim:p});return;}
 g.cancelCharge();
 Object.assign(p,{act:null,blocking:false,attackGesture:null,attackCanceled:true,escape:0});
 g.wandererTurnAt=g.time+1;
 g.event('captured',{enemy:e.name,move:'wandererGrab'});
}
function paired(g,e,a,f){
 const p=a.victim,dir=a.wandererDir;
 if(p.heldBy!==e||p.hp<=0||e.hp<=0){release(g,e,a);return;}
 p.x=C(e.x+dir*43,g.bounds.min,g.bounds.max);p.y=e.y;p.dir=-dir;p.walk=0;
 for(const hit of [14,26,40]){
  if(f<hit||a.wandererContacts.has(hit))continue;
  a.wandererContacts.add(hit);
  if(hit===40)release(g,e,a);
  p.inv=0;
  g.damage(p,hit===40?8:4,dir,hit===40,{attacker:e,grab:true,force:true});
 }
}
function advance(g,e,a){
 const f=a.t*60;
 if(a.wandererPair){paired(g,e,a,f);return;}
 const p=g.player,key=a.wandererMove,m=a.wandererData,dir=a.wandererDir;
 if(m.travel&&f>=21&&f<=m.hits[0]+1){
  const q=bounds(g,a.wandererFrom+dir*m.travel*C((f-21)/11,0,1),e.y);
  if(clear(g,e,q))e.x=q.x;
 }
 m.hits.forEach((hit,i)=>{
  if(f<hit||a.wandererContacts.has(i)||e.act!==a)return;
  a.wandererContacts.add(i);
  if(key==='reload'){e.ammo=e.maxAmmo;return;}
  if(key==='shot'){
   if(!e.ammo||!lineClear(g,e))return;
   e.ammo--;
   g.projectiles.push({kind:'wandererShot',wandererShot:true,owner:e,x:e.x+dir*57,y:a.wandererAimY,
    speed:620,dir,life:.68,damage:m.damage[i],hits:new Set()});
   g.event('gunshot',{enemy:e.name});
   return;
  }
  const dx=(p.x-e.x)*dir;
  if(p.hp<=0||p.down||p.jump||p.heldBy||dx< -8||dx>m.reach||Math.abs(p.y-e.y)>m.lane)return;
  if(key==='grab'){capture(g,e,a);return;}
  g.damage(p,m.damage[i],dir,m.knock===true,{attacker:e});
 });
}
const oldAI=P.ai;
P.ai=function(e,dt){return get(e)?ai(this,e,dt):oldAI.call(this,e,dt);};
const oldAdvance=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){return a.wandererMove?advance(this,e,a):oldAdvance.call(this,e,a,dt);};
const oldHit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.wandererMove)return oldHit.call(this,e,a);};
const oldFinish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 if(a.wandererMove){if(a.wandererPair)release(this,e,a);e.wandererAI.next=this.time+.22;}
 return oldFinish.call(this,e,a);
};
const oldDamage=P.damage;
P.damage=function(e,...args){
 const a=e.act,result=oldDamage.call(this,e,...args);
 if(a?.wandererPair&&(e.act!==a||e.hp<=0||e.stun||e.down||e.flight))release(this,e,a);
 return result;
};
const oldReset=P.reset;
P.reset=function(...args){this.wandererTurnAt=0;return oldReset.apply(this,args);};
N.Wanderers={profiles,moves,spawn,begin,get,waves,spawnWave};
})(globalThis);
