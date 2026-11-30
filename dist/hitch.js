/* Solo contract encounters. The same actor and combat rules run in developer practice. */
(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,K=N.ConquerCity,M=N.MasterItems319,C=N.clamp;
const id='hitch',name='Mara “Hitch” Voss',hp=220,holding='hitch-holding',fee=4500;
const moves={
 darts:{hits:[24,28,32],total:66,range:390,cd:4.3,damage:6},
 bolas:{hits:[30],total:55,range:315,cd:6.8,damage:3},
 cable:{hits:[37],total:82,range:325,cd:5.1,damage:19},
 baton:{hits:[16,31],total:62,range:103,cd:2.1,damage:9}
};
const scoreChance=score=>score<=65?0:Math.min(.55,.20+(score-66)*.012);
const contract=g=>g.campaignCity.hitch??={wait:0,serial:0};
const captive=g=>K.active(g)&&g.campaignCity.mission===holding;
const area=g=>K.field(g)&&!g.practice278&&!g.syndicateBase?.review
 &&!!N.SyndicateBase.fieldRooms[g.syndicateBase?.key]?.outdoor;
const hasLine=(g,a,b)=>N.Companion126.clearPath(g,a,b);
const bound=g=>g.player.hitchBind?.until>g.time?g.player.hitchBind:null;
const target=g=>g.enemies.find(e=>e.hitch&&e.hp>0);
function create(g,x,y){
 const e=N.actor(id,x,y);
 Object.assign(e,{name,hitch:true,boss185:true,grabClassificationOverride223:'HEAVY_BOSS',hp,maxHp:hp,
  hitchState:{ready:{},next:g.time+.65,follow:0,volley:0},activeAt:g.time+.45,cd:.45});
 return e;
}
function spawnPractice(g,x,y){
 if(!g.practice278)return null;
 return create(g,x,y);
}
function spawn(g){
 if(!area(g)||g.campaignCity.score<=65||contract(g).wait>0||g.pending.length||!g.zoneClear
  ||g.enemies.some(e=>e.hp>0||e.blackline)||g.syndicateBase.hitchEncounter
  ||g.transition||!g.isFree(g.player))return null;
 const p=g.player,b=g.bounds,dir=p.x<g.camera+480?1:-1;
 const x=C(p.x+dir*305,b.min+28,b.max-28);
 if(Math.abs(x-p.x)<160||!hasLine(g,{x,y:p.y},p))return null;
 const s=contract(g),e=create(g,x,p.y);
 s.wait=180;e.hitchSerial=++s.serial;e.dir=-dir;
 g.syndicateBase.hitchEncounter=true;
 g.enemies.push(e);g.zoneClear=false;g.focusEnemy(e);
 g.event('reinforcement',{enemy:name});
 g.fx(e.x,e.y-145,'BOUNTY HUNTER','#b8eee7');
 return e;
}
function idle(g,e){
 return e.hp>0&&e.activeAt<=g.time&&!e.act&&!e.down&&!e.stun&&!e.shock&&!e.heldBy&&!e.hold&&!e.flight;
}
function begin(g,e,key){
 const m=moves[key],p=g.player,s=e.hitchState;
 if(!e.hitch||!m||!idle(g,e)||g.transition||p.hp<=0||p.down||p.flight||p.heldBy
  ||(s.ready[key]??0)>g.time)return false;
 const dir=Math.sign(p.x-e.x)||e.dir||1;
 g.enemyAct(e,'hitch'+key,m.total/60,m.hits[0]/60,{hitchMove:key,hitchDir:dir,hitchY:e.y,
  hitchVolley:++s.volley,hitchHits:new Set(),damage:m.damage,reach:m.range,counterable:false,active:4/60});
 if(e.act?.hitchMove!==key)return false;
 e.dir=dir;s.ready[key]=g.time+m.cd;
 if(key==='cable')s.follow=0;
 return true;
}
function ai(g,e,dt){
 const p=g.player,s=e.hitchState;
 if(!idle(g,e)||p.hp<=0||g.transition)return;
 e.walk=0;
 const dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx),lane=Math.abs(dy),dir=Math.sign(dx)||e.dir||1;
 e.dir=dir;
 const ready=key=>(s.ready[key]??0)<=g.time;
 if(g.time>=s.next&&e.cd<=0){
  let key;
  if(s.follow>g.time&&ready('cable')&&d<320&&lane<19&&hasLine(g,e,p))key='cable';
  else if(d<92&&lane<22&&ready('baton'))key='baton';
  else if(d>=145&&d<302&&lane<19&&ready('bolas')&&ready('cable')&&hasLine(g,e,p))key='bolas';
  else if(d>=115&&d<385&&lane<25&&ready('darts')&&hasLine(g,e,p))key='darts';
  else if(d>=130&&d<310&&lane<16&&ready('cable')&&!ready('bolas')&&hasLine(g,e,p))key='cable';
  if(key&&begin(g,e,key))return;
 }
 const b=g.bounds,ground=g.groundBounds;
 const min=Math.max(b.min+16,g.camera+28),max=Math.min(b.max-16,g.camera+932);
 const preferred=C(p.x-dir*236,min,max);
 const x=Math.abs(preferred-p.x)<130?C(p.x+dir*236,min,max):preferred;
 const y=C(p.y,ground.min+4,ground.max-4);
 const q={x,y:hasLine(g,e,p)?y:C(y+(e.y<=p.y?-31:31),ground.min+4,ground.max-4)};
 if(hasLine(g,e,q))N.Street209.move(g,e,q.x,q.y,139,dt);
}
function apply(g,e,key,volley){
 const p=g.player,dir=Math.sign(p.x-e.x)||e.dir;
 const guarding=p.blocking&&(e.x-p.x)*p.dir>=0&&p.guardBreak<=0&&p.defense>=20;
 const before=p.hp,damage=moves[key].damage;
 if(!g.damage(p,damage,dir,false,{attacker:e})||p.hp>=before||p.hp<=0||guarding)return;
 if(key==='darts'&&p.hitchPoison?.volley!==volley){
  p.hitchPoison={owner:e,volley,until:g.time+5.05,next:g.time+1};
  g.fx(p.x,p.y-105,'POISONED','#b1ed8c');
 }
 if(key==='bolas'){
  p.hitchBind={owner:e,until:g.time+1.65,taps:0};
  e.hitchState.follow=g.time+2.0;e.hitchState.next=g.time;
  g.fx(p.x,p.y-108,'BOUND · TAP DODGE TWICE','#efd5a2');
 }
 if(key==='cable'){
  p.shock=Math.max(p.shock??0,.54);
  delete p.hitchBind;
  g.hitchArc={owner:e,until:g.time+.26};
 }
}
function advance(g,e,a){
 const p=g.player,key=a.hitchMove,m=moves[key],dir=a.hitchDir;
 m.hits.forEach((frame,i)=>{
  if(a.t*60+1e-6<frame||a.hitchHits.has(i))return;
  a.hitchHits.add(i);
  if(key==='baton'||key==='cable'){
   if(p.hp<=0||p.jump||p.down||p.flight||p.heldBy||(p.x-e.x)*dir<0||Math.abs(p.x-e.x)>m.range
    ||Math.abs(p.y-a.hitchY)>(key==='cable'?15:23)||!hasLine(g,e,p))return;
   apply(g,e,key,a.hitchVolley);
   return;
  }
  (g.hitchShots??=[]).push({owner:e,key,volley:a.hitchVolley,x:e.x+dir*44,
   y:a.hitchY+(key==='darts'?[-13,0,13][i]:0),dir,life:(m.range-44)/(key==='bolas'?490:730)});
 });
}
function projectiles(g,dt){
 const p=g.player;
 g.hitchShots=(g.hitchShots??[]).filter(q=>{
  const x=q.x+q.dir*(q.key==='bolas'?490:730)*Math.min(dt,q.life);
  if(!hasLine(g,q,{x,y:q.y}))return false;
  const crosses=(p.x-q.x)*q.dir>=-9&&(p.x-x)*q.dir<=9;
  if(crosses&&Math.abs(p.y-q.y)<(q.key==='bolas'?17:9)&&!p.down&&!p.jump&&!p.flight&&!p.heldBy&&p.hp>0){
   apply(g,q.owner,q.key,q.volley);
   return false;
  }
  q.x=x;q.life-=dt;
  return q.life>0;
 });
}
function clear(g){
 delete g.player.hitchPoison;delete g.player.hitchBind;
 g.hitchShots=[];g.hitchArc=null;
}
function capture(g){
 const p=g.player,s=g.campaignCity;
 clear(g);contract(g).wait=135;
 K.change(g,-3,{source:'hitch-capture'});
 Object.assign(p,{hp:Math.max(1,Math.ceil(p.maxHp*.5)),fade:1,down:0,downAge:0,downTotal:0,jump:0,
  shock:0,stun:0,flight:null,knocked:false,wakeInv:0,cd:0});
 g.defeatPending=0;
 s.mission=holding;s.location={level:holding,room:'brig'};
 N.SyndicateBase.start(g,'brig',{from:K.CONQUER,preserve:true,review:{hitchHolding:true,enemies:['guard','guard']}});
 g.fx(p.x,p.y-120,'CAPTURED · FIGHT OUT OR PAY TO LEAVE','#e0c9ee');
}
function pay(g){
 if(!captive(g))return false;
 const wallet=M.state(g);
 if(wallet.wallet<fee)return false;
 wallet.wallet-=fee;
 g.campaignCity.hitchPaid=true;
 if(K.returnHQ(g))return true;
 delete g.campaignCity.hitchPaid;
 wallet.wallet+=fee;
 return false;
}
const oldAI=P.ai;
P.ai=function(e,dt){return e.hitch?ai(this,e,dt):oldAI.call(this,e,dt);};
const oldAction=P.advanceHeroAction;
P.advanceHeroAction=function(e,a,dt){return a.hitchMove?advance(this,e,a):oldAction.call(this,e,a,dt);};
const oldHit=P.enemyHit;
P.enemyHit=function(e,a){if(!a.hitchMove)return oldHit.call(this,e,a);};
const oldFinish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 if(a.hitchMove){
  const s=e.hitchState;s.next=this.time+.22;
  // The normal end-of-action cooldown is longer than the intended bolas handoff.
  if(a.hitchMove==='bolas'&&s.follow>this.time)e.hitchFollowAt=this.time+.10;
 }
 return oldFinish.call(this,e,a);
};
const command=P.command;
P.command=function(key,...args){
 const bind=bound(this);
 if(bind&&key==='jump')return;
 if(bind&&key==='dodge'){
  if(++bind.taps>=2){
   delete this.player.hitchBind;
   bind.owner.hitchState.follow=0;
   this.fx(this.player.x,this.player.y-95,'BROKE FREE','#b8eee7');
  }
  return;
 }
 return command.call(this,key,...args);
};
const damage=P.damage;
P.damage=function(e,amount,dir,knock,o={}){
 const alive=e.hp>0,hunter=target(this)??(o.attacker?.hitch?o.attacker:null);
 const result=damage.call(this,e,amount,dir,knock,o);
 if(!alive||e.hp>0||!area(this))return result;
 if(e===this.player&&hunter&&this.syndicateBase.hitchEncounter){
  this.hitchCapturePending=true;
 }else if(e.hitch){
  contract(this).wait=270;
  K.change(this,8,{source:'hitch-defeated'});
  M.create(this,'hitchBounty',e.x,e.y,'hitch-'+e.hitchSerial);
 }
 return result;
};
const tick=P.tick;
P.tick=function(dt,input={}){
 if(this.hitchCapturePending){this.hitchCapturePending=false;if(area(this))capture(this);}
 const time=this.time,p=this.player,bind=bound(this),poison=p.hitchPoison,speeds=[p.walkSpeed,p.runSpeed,p.airSpeed];
 if(bind||poison?.until>time){
  p.walkSpeed=(p.walkSpeed||175)*.68;p.runSpeed=(p.runSpeed||250)*.68;p.airSpeed=(p.airSpeed||250)*.68;
 }
 for(const e of this.enemies)if(e.hitchFollowAt!=null&&time>=e.hitchFollowAt){
  delete e.hitchFollowAt;
  if(e.hitchState.follow>time)e.cd=0;
 }
 let out;
 try{out=tick.call(this,dt,bind?{...input,left:false,right:false,up:false,down:false,run:false}:input);}
 finally{if(bind||poison?.until>time)[p.walkSpeed,p.runSpeed,p.airSpeed]=speeds;}
 const step=this.time-time;
 if(step<=0)return out;
 if(this.hitchCapturePending){this.hitchCapturePending=false;capture(this);return out;}
 if(!bound(this))delete this.player.hitchBind;
 if(poison&&p.hitchPoison===poison){
  if(this.time>=poison.until)delete p.hitchPoison;
  else if(this.time>=poison.next&&p.hp>0){
   poison.next+=1;
   // A status tick feeds the native damage system without interrupting the player's actions.
   const left=p.hp;
   p.hp=Math.max(1,p.hp-2);
   if(p.hp<left)this.fx(p.x,p.y-105,'−2','#b1ed8c');
  }
 }
 if(this.practice278||area(this))projectiles(this,step);
 if(K.active(this))contract(this).wait=Math.max(0,contract(this).wait-step);
 if(!area(this)||!this.zoneClear||this.syndicateBase.hitchEncounter||!scoreChance(this.campaignCity.score)
  ||contract(this).wait>0||this.transition||this.enemies.some(e=>e.blackline))return out;
 const visit=this.syndicateBase;
 visit.hitchCheck??=this.time+.65;
 if(this.time>=visit.hitchCheck){
  visit.hitchCheck=Infinity;
  if(Math.random()<scoreChance(this.campaignCity.score))spawn(this);
 }
 return out;
};
N.Hitch={id,name,hp,moves,fee,scoreChance,captive,pay,clear,spawn,spawnPractice,begin};
})(globalThis);
