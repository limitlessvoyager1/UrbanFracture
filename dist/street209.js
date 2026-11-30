
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,C={guard:{thug:0,knifeThug:0},guardSeconds:.5,backstep:6,feint:10,throwCooldown:6,morale:false};
const armorless=e=>!!e&&['thug','knifeThug'].includes(e.type)&&!e.aidan204&&!e.colt204&&!e.boss185&&!e.strong185&&!e.miniBoss185;
const is=e=>['thug','knifeThug'].includes(e.type)&&e.maxHp===60&&!e.aidan204&&!e.colt204&&!e.boss185,clamp=N.clamp;
function state(e){if(!e.street209){if(e.type==='thug'&&!e.mood){const r=Math.random();e.mood=r<.32?'aggressive':r<.7?'patient':'opportunist';}e.street209={decided:!!e.knifeRollDone||!!e.weapon,drawWon:!!e.weapon,pendingDraw:false,hadWeapon:!!e.weapon,awaitRearm:false,disarmLock:!!e.disarmed,stepAt:0,feintAt:0,defendAt:0,decisionAt:0,engageAt:0,throwThinkAt:0,failed:null};}return e.street209;}
function free(g,e){return e.hp>0&&!e.dormant&&!e.fleeing&&!e.alleyWaiting&&!e.entry&&!e.entering&&!e.liftEntry&&!e.down&&!e.flight&&!e.stun&&!e.shock&&!e.heldBy&&!e.hold&&!e.grappleSession119?.active&&!e.forestLock125&&!e.act&&(e.activeAt<=g.time||!g.enemies.some(v=>v!==e&&v.hp>0));}
function ready(g,e){return free(g,e)&&e.cd<=0&&e.recovering<=0&&e.standingLock<=0;}
function move(g,e,tx,ty,speed,dt){const car=(g.props||[]).find(q=>q.routeCar197&&q.solid&&q.y+17>=g.groundBounds.min&&(tx-q.x)*(e.x-q.x)<0&&Math.abs(e.y-q.y)<21&&Math.abs(e.x-q.x)<205);if(car){const ys=[car.y-22,car.y+22].filter(y=>y>=g.groundBounds.min&&y<=g.groundBounds.max).sort((a,b)=>Math.abs(a-e.y)-Math.abs(b-e.y));if(ys.length)ty=ys[0];}const dx=tx-e.x,dy=ty-e.y,len=Math.hypot(dx,dy),step=Math.min(len,speed*dt);if(len<3){e.walk=0;return;}e.x=clamp(e.x+dx/len*step,g.bounds.min,g.bounds.max);e.y=clamp(e.y+dy/len*step,g.groundBounds.min,g.groundBounds.max);e.walk=1;e.walkPhase=((e.walkPhase||0)+step/(e.type==='enforcer'?64:102))%1;g.resolveFurniture?.(e,dt);}
function step(g,e,lateral=false){const s=state(e);if(!ready(g,e)||g.time<s.stepAt)return false;const dir=Math.sign(g.player.x-e.x)||e.dir,dy=lateral?(e.y>g.player.y?1:-1)*28:0;g.enemyAct(e,'streetStep209',.36,99,{street209:true,step209:true,dx209:-dir*(lateral?24:34),dy209:dy,fromX209:e.x,fromY209:e.y});if(e.act?.step209){s.stepAt=g.time+C.backstep;return true;}return false;}
function feint(g,e){const s=state(e);if(!ready(g,e)||g.time<s.feintAt)return false;g.enemyAct(e,'streetFeint209',.48,99,{street209:true,feint209:true});if(e.act?.feint209){s.feintAt=g.time+C.feint;return true;}return false;}
function counters(g){return N.Audit135.init(g).events.filter(x=>x.type==='counterSuccess'&&g.time-x.time>=.45&&g.time-x.time<8).length;}
function defensive(g,e){const s=state(e),p=g.player,a=p.act;if(!ready(g,e)||g.time<s.defendAt||!a||a.hitAt>=a.total||a===s.seenAttack)return false;if(a.t<.12)return false;s.seenAttack=a;s.defendAt=g.time+1.2;const dx=(p.x-e.x)*e.dir,d=Math.abs(dx);if(dx<0||d>145||Math.abs(p.y-e.y)>28)return false;const seen=N.Director148.observations(g),repeat=(seen.opener||0)>=3||(seen.airAttack||0)>=2,guard=C.guard[e.type]*(e.mood==='aggressive'?.6:1);if(Math.random()<guard){e.guarding=C.guardSeconds;s.guard='observable frontal attack';e.walk=0;return true;}if((repeat||p.jump>0)&&Math.random()<(e.type==='knifeThug'?.25:.18))return step(g,e,e.type==='knifeThug');return false;}
function select(g,e,name,total,hit,o={}){const before=e.act;g.enemyAct(e,name,total,hit,o);const ok=!!e.act&&e.act!==before;state(e).failed=ok?null:e.denied135?.reason||'action unavailable';return ok;}
const marcusProfile={
 combo:{range:75,times:[17/60,.50,.75],damage:[5,6,9],active:5/60,recovery:.50},
 hook:{min:82,max:138,travel:82,chance:.30,driveAt:20/60,at:34/60,active:5/60,damage:12,cooldown:5.5,
   hitRecovery:35/60,missRecovery:54/60,stumbleChance:.20,stumbleSeconds:.18},
 wakeApproach:{speed:184,spacing:66},
 backstep:{range:85,window:1.5,cooldown:6,distance:65,seconds:.34,
   chance:{aggressive:.25,patient:.50,opportunist:.40}},
};
function isMarcus(e) {
 return e?.type==='thug'&&is(e)&&armorless(e)&&!e.prisonGuard224&&!e.worker233&&
   !e.labWorker166&&!e.sterlingGuard152&&!e.yachtBodyguard195&&!e.team370;
}
function horizontalClear(g,e,x,ignore=null) {
 const lo=Math.min(e.x,x),hi=Math.max(e.x,x);
 const fixtures=(g.props||[]).some(q=>{
  if(!q.solid||q.hp<=0&&!q.routeCar197)return false;
  const half=Math.max(q.width205||q.w||0,q.routeCar197?375:q.kind==='table'?80:36)/2+13;
  return Math.abs(q.y-e.y)<(q.depth||38)/2+4&&lo<q.x+half&&hi>q.x-half;
 });
 const floor=N.IndustrialPlants428?.room(g);
 const hazards=floor&&[...(floor.pits||[]),...(floor.spills||[]),...(floor.presses||[])].some(q=>
  Math.abs(q.y-e.y)<q.h/2+6&&lo<q.x+q.w/2+8&&hi>q.x-q.w/2-8);
 const allies=g.enemies.some(v=>v!==e&&v!==ignore&&v.hp>0&&!v.down&&!v.dormant&&!v.flight&&
  Math.abs(v.y-e.y)<16&&Math.abs(x-v.x)<24&&Math.abs(x-v.x)<Math.abs(e.x-v.x));
 return !fixtures&&!hazards&&!allies;
}
function horizontalStep(g,e,target,ignore=null) {
 const x=clamp(target,g.combatBounds.min,g.combatBounds.max);
 if(!horizontalClear(g,e,x,ignore))return false;
 const distance=Math.abs(x-e.x);
 e.x=x;
 e.walk=distance>0?1:0;
 e.walkPhase=((e.walkPhase||0)+distance/102)%1;
 return true;
}
function backstepAfterThrow(g,e,p,s) {
 const stood=e.grab223?.stoodAt;
 if(stood==null)return false;
 const d=marcusProfile.backstep;
 if(s.marcusStood!==stood){
  s.marcusStood=stood;
  s.marcusBackstep={until:(e.grab223.marcusReadyAt??stood)+d.window,rolled:false};
 }
 const q=s.marcusBackstep;
 const dx=p.x-e.x,dy=p.y-e.y;
 if(!q||q.rolled||g.time>q.until||g.time<(s.marcusStepAt??0)||!ready(g,e)||
    p.hp<=0||p.down||p.heldBy||Math.abs(dx)>d.range||Math.abs(dy)>=24||!heroApproaches(e,p))return false;
 q.rolled=true;
 q.roll=seededThrowRoll(g,e,s,'marcusRandom');
 const chance=d.chance[e.mood]??d.chance.aggressive;
 g.event('marcusBackstepRoll',{enemy:e.id,mood:e.mood,roll:q.roll,chance});
 if(q.roll>=chance)return false;
 e.dir=Math.sign(dx)||e.dir;
 const away=-e.dir;
 const destination=clamp(e.x+away*d.distance,g.combatBounds.min,g.combatBounds.max);
 if(Math.abs(destination-e.x)<9)return false;
 if(!select(g,e,'streetStep209',d.seconds,99,{street209:true,step209:true,
    marcusBackstep:true,dx209:destination-e.x,dy209:0}))return false;
 s.marcusStepAt=g.time+d.cooldown;
 return true;
}

function tryMarcusBackstep(g,e) {
 if(!isMarcus(e)||!ready(g,e)||e.grab223?.stoodAt==null)return false;
 return backstepAfterThrow(g,e,g.player,state(e));
}

function pressKnockdown(g,e,dt) {
 const p=g.player;
 if(!isMarcus(e))return false;
 if(!p.down||p.hp<=0||p.heldBy||p.flight||!free(g,e)||e.recovering>0||e.standingLock>0){
  if(e.marcusWakeRush){e.running=false;e.marcusWakeRush=false;}
  return false;
 }
 const side=Math.sign(e.x-p.x)||-p.dir;
 const rank=g.enemies.filter(v=>v!==e&&isMarcus(v)&&free(g,v)&&
    (v.x-p.x)*side>0&&Math.abs(v.x-p.x)<Math.abs(e.x-p.x)&&Math.abs(v.y-p.y)<28).length;
 const {speed,spacing}=marcusProfile.wakeApproach;
 const gap=spacing+Math.min(2,rank)*34;
 e.dir=-side;
 if(Math.abs(p.x-e.x)>gap||Math.abs(p.y-e.y)>14){
  move(g,e,p.x+side*Math.min(gap,Math.abs(e.x-p.x)),p.y,speed,dt);
  e.running=e.marcusWakeRush=!!e.walk;
 }else{e.walk=0;e.running=e.marcusWakeRush=false;}
 return true;
}

function chooseMarcusAttack(g,e,p,s,distance,dy,dt) {
 if(!ready(g,e)||p.jump||p.flight||Math.abs(dy)>=22||g.time<(s.marcusDecisionAt??0))return false;
 const {combo,hook}=marcusProfile;
 const close=distance<=combo.range;
 if(close||distance>hook.max)s.marcusApproaching=false;
 const middle=!s.marcusApproaching&&distance>=hook.min&&distance<=hook.max&&g.time>=(s.marcusHookAt??0);
 if(!close&&!middle)return false;
 const choice=close?'marcusCombo':'hook';
 if(middle&&Math.random()>=hook.chance){
  s.marcusApproaching=true;
  s.marcusDecisionAt=g.time+.40;
  s.marcusDecision={at:g.time,choice:'approach',range:'mid'};
  return false;
 }
 const started=startMarcusAttack(g,e,close?'combo':'hook');
 if(middle&&!started)s.marcusApproaching=true;
 s.marcusDecision={at:g.time,choice,range:close?'close':'mid',started,denial:started?null:s.failed};
 s.marcusDecisionAt=g.time+(started?.08:.22);
 if(!started)N.Director148.reposition(g,e,dt);
 return true;
}

function startMarcusAttack(g,e,kind) {
 const p=g.player,s=state(e),{combo,hook}=marcusProfile;
 if(!isMarcus(e)||!ready(g,e)||!['combo','hook'].includes(kind))return false;
 const close=kind==='combo';
 const times=close?combo.times:[hook.at],active=close?combo.active:hook.active;
 const maxTail=close?combo.recovery:hook.missRecovery+hook.stumbleSeconds;
 const started=select(g,e,close?'marcusCombo':'hook',times.at(-1)+active+maxTail,times[0],{
  street209:true,marcusAttack:kind,times209:times.slice(),active,
  damage:close?combo.damage[0]:hook.damage,reach:close?combo.range:hook.max,
  marcusToX:p.x-e.dir*44,counterable:true,
 });
 if(started){
  if(!close)s.marcusHookAt=g.time+hook.cooldown;
  e.attackCycle++;
  s.lastEngaged=g.time;
 }
 return started;
}

function marcusHit(g,e,a,index) {
 const p=g.player,dir=a.dir209;
 if(p.hp<=0||p.down||p.jump>0||p.flight||p.heldBy||Math.abs(p.y-e.y)>=22||
    (p.x-e.x)*dir< -5)return false;
 const S=scale(g,e),length=a.marcusAttack==='hook'?60:[46,49,54][index];
 const y=e.y-(a.marcusAttack==='hook'?79:85)*S;
 const A={x:e.x+dir*15*S,y},B={x:e.x+dir*length*S,y:y-8*S};
 a.hitbox209={A,B,plane:e.y};
 if(!N.DragonTail121.contact(A,B,N.Combat134.box(p,g)))return false;
 if(p===g.player&&g.catchPunch(e,a))return true;
 if(p===g.player&&index>0&&a.linked209&&p.stun>0&&!p.blocking&&!p.act&&!p.wakeInv&&N.Audit135.canLink(g,e,a))p.inv=0;
 const before=p.hp;
 const damage=a.marcusAttack==='hook'?marcusProfile.hook.damage:marcusProfile.combo.damage[index];
 const result=g.damage(p,damage,dir,a.marcusAttack==='hook'||index===2,{attacker:e});
 a.linked209=!!(result&&p.hp<before&&!p.blocking&&!p.down);
 return !!result;
}

function advanceMarcus(g,e,a,dt) {
 const hook=marcusProfile.hook;
 if(a.marcusBackstep){
  const t=clamp(a.t/a.total,0,1),ease=t*t*(3-2*t);
  if(!a.marcusStepStopped)a.marcusStepStopped=!horizontalStep(g,e,a.fromX209+a.dx209*ease);
  return;
 }
 const previous=a.t-dt;
 if(a.marcusAttack==='hook'&&a.t<hook.at+hook.active&&!a.marcusDashStopped){
  const progress=clamp((a.t-hook.driveAt)/(hook.at-hook.driveAt),0,1);
  const travel=clamp((a.marcusToX-a.fromX209)*a.dir209,0,hook.travel);
  a.marcusDashStopped=!horizontalStep(g,e,a.fromX209+a.dir209*travel*progress);
 }
 for(const [i,at] of a.times209.entries()){
  if(a.t<at||previous>=at+a.active||a.contacts209.has(i))continue;
  a.hitAt=at;
  a.strike=i;
  a.damage=a.marcusAttack==='hook'?hook.damage:marcusProfile.combo.damage[i];
  a.knock=a.marcusAttack==='hook'||i===2;
  if(marcusHit(g,e,a,i)){
   a.contacts209.add(i);
   a.connected209=true;
  }
  if(e.act!==a)return;
 }
 if(a.marcusAttack==='hook'&&!a.marcusResolved&&a.t>=hook.at+hook.active){
  a.marcusResolved=true;
  a.marcusStumble=!a.connected209&&(a.marcusForceStumble||Math.random()<hook.stumbleChance);
  a.total=a.recovery209+(a.connected209?hook.hitRecovery:hook.missRecovery)+(a.marcusStumble?hook.stumbleSeconds:0);
  a.marcusRecoverX=e.x;
  g.event('marcusHookResolved',{enemy:e.id,connected:!!a.connected209,stumble:a.marcusStumble});
 }
 if(a.marcusStumble&&a.t>=a.total-hook.stumbleSeconds){
  const u=clamp((a.t-a.total+hook.stumbleSeconds)/hook.stumbleSeconds,0,1);
  horizontalStep(g,e,a.marcusRecoverX-a.dir209*12*u);
 }
}

const kevinReengageDelay=.50;
const kevinProfile={
 knife:{hits:[[10,4]],hit:20,miss:27,range:75,damage:[17],tip:83},
 knifeSlash:{hits:[[13,5]],hit:23,miss:31,range:90,damage:[18],tip:94,travel:20},
 knifeThrow:{release:24,hit:29,miss:29,min:220,range:600},
 hyperSlash:{hits:[[20,3],[28,3],[36,4]],hit:35,miss:48,range:110,damage:[8,8,8],tip:94,travel:24},
 hook:{hits:[[14,4]],hit:24,miss:34,range:70,damage:[10],tip:60},
 marcusCombo:{hits:[[12,3],[22,3],[33,4]],hit:29,miss:37,range:60,damage:[5,6,9],tip:56},
 defensive:{hits:[[10,4]],hit:24,miss:32,range:75,damage:[8],tip:81,retreat:32,cooldown:7,chance:.40,window:1.5},
};

function isKevin(e){
 return e?.type==='knifeThug'&&is(e)&&armorless(e)&&!e.prisonGuard224&&!e.worker233&&
   !e.labWorker166&&!e.sterlingGuard152&&!e.yachtBodyguard195&&!e.team370&&
   e.grabRules223?.protectionSeconds==null;
}
function naturalThrowDefense(e){
 return isMarcus(e)||isKevin(e)||!!N.FrankieAI?.postThrowDefense(e);
}
function seededThrowRoll(g,e,s,key){
 if(g.grabRandom198?.next)return N.Grab198.random(g);
 const seed=s[key]??N.EnemyIdentity233.hash(
   String(g.environment156?.seed??(key==='marcusRandom'?'Marcus':'Kevin'))+':'+g.zone+':'+e.id);
 s[key]=(Math.imul(seed,1664525)+1013904223)>>>0;
 return s[key]/4294967296;
}
function heroApproaches(e,p){
 return Math.hypot((p.prevX??p.x)-e.x,(p.prevY??p.y)-e.y)>Math.hypot(p.x-e.x,p.y-e.y)+.02;
}
function kevinArmed(e,s){
 return e.weapon==='knife'&&!e.disarmed&&!s.disarmLock;
}
function startKevinAttack(g,e,kind){
 if(!isKevin(e)||!ready(g,e))return false;
 const d=kevinProfile[kind],s=state(e),p=g.player;
 if(!d)return false;
 const needsKnife=!['hook','marcusCombo'].includes(kind);
 if(needsKnife!==kevinArmed(e,s))return false;
 if(kind==='knifeThrow'&&(e.throwCd>0||N.Director148.shotBlocked(g,e,e.y,p)))return false;
 if(kind==='hyperSlash'&&(e.hyperUsed||e.hp>e.maxHp*.35))return false;
 if(kind==='defensive'&&g.time<(s.kevinStabAt??0))return false;
 const windows=d.hits?.map(([first,length])=>({at:first/60,end:(first+length)/60}));
 const startup=windows?.[0].at??d.release/60;
 const recovery=windows?.at(-1).end??startup;
 e.dir=Math.sign(p.x-e.x)||e.dir;
 const started=select(g,e,kind==='defensive'?'knife':kind,recovery+d.miss/60,startup,{
  street209:true,kevinAttack:kind,kevinWindows:windows,
  times209:windows?.map(w=>w.at),active:windows?windows.at(-1).end-windows.at(-1).at:0,
  damage:d.damage?.[0],reach:d.range,weapon:needsKnife?'knife':null,
 });
 if(!started)return false;
 e.act.recovery209=recovery;
 e.act.active=windows?windows.at(-1).end-windows.at(-1).at:0;
 e.act.kevinOutcome=windows?'miss':'projectile';
 e.walk=0;
 if(kind==='defensive')s.kevinStabAt=g.time+d.cooldown;
 else e.attackCycle++;
 s.lastEngaged=g.time;
 return true;
}

function tryKevinDefensiveStab(g,e){
 if(!isKevin(e))return false;
 const q=e.grab223,s=state(e),d=kevinProfile.defensive;
 if(q?.stoodAt==null||q.throwDefenseReadyAt==null||!kevinArmed(e,s))return false;
 if(s.kevinStoodAt!==q.stoodAt){
  s.kevinStoodAt=q.stoodAt;
  s.kevinOpportunity={until:q.throwDefenseReadyAt+d.window};
 }
 const chance=s.kevinOpportunity,p=g.player;
 if(chance.roll!==undefined||g.time>chance.until||g.time<(s.kevinStabAt??0)||
    !ready(g,e)||q.needResponse||q.pendingThrow||q.waitingGetUp223||e.wakeInv>0||
    p.hp<=0||p.down||p.flight||p.jump||p.heldBy||
    Math.abs(p.x-e.x)>d.range||Math.abs(p.y-e.y)>=22||!heroApproaches(e,p))return false;
 chance.roll=seededThrowRoll(g,e,s,'kevinRandom');
 chance.started=chance.roll<d.chance&&startKevinAttack(g,e,'defensive');
 g.event('kevinDefensiveStabRoll',{enemy:e.id,roll:chance.roll,started:chance.started});
 return chance.started;
}

function chooseKevinAttack(g,e,p,s,distance,dy,dt){
 if(!ready(g,e)||p.jump||p.flight||Math.abs(dy)>=22||g.time<(s.kevinDecisionAt??0))return false;
 const armed=kevinArmed(e,s);
 if(armed&&distance>kevinProfile.knifeThrow.min&&distance<kevinProfile.knifeThrow.range&&
    e.throwCd<=0&&g.time>=s.throwThinkAt){
  s.throwThinkAt=g.time+2.5;
  if(Math.random()>=.30)return false;
  const blocked=N.Director148.shotBlocked(g,e,e.y,p);
  const started=!blocked&&startKevinAttack(g,e,'knifeThrow');
  s.kevinDecision={choice:'knifeThrow',started,denial:blocked?'ally in firing lane':started?null:s.failed};
  if(!started)N.Director148.reposition(g,e,dt);
  return true;
 }
 const low=armed&&!e.hyperUsed&&e.hp<=e.maxHp*.35;
 const weights=armed?[
  ['knife',low?40:55],['knifeSlash',low?30:35],['hyperSlash',low?20:0],['hesitate',10],
 ]:[['marcusCombo',distance<=52?70:35],['hook',distance<=52?20:55],['hesitate',10]];
 const eligible=weights.filter(([kind,w])=>w>0&&(kind==='hesitate'||distance<=kevinProfile[kind].range));
 if(eligible.length<2)return false;
 let roll=Math.random()*eligible.reduce((sum,[,w])=>sum+w,0);
 const [choice]=eligible.find(([,w])=>(roll-=w)<0);
 s.kevinDecisionAt=g.time+.22;
 if(choice==='hesitate'){
  s.kevinDecision={choice,weights:eligible,started:false};
  return false;
 }
 const started=startKevinAttack(g,e,choice);
 s.kevinDecision={choice,weights:eligible,started,denial:started?null:s.failed};
 if(!started)N.Director148.reposition(g,e,dt);
 return true;
}

function kevinContact(g,e,a,index,d){
 const p=g.player,dir=a.dir209,dx=(p.x-e.x)*dir;
 if(p.hp<=0||p.down||p.heldBy||p.jump||p.flight||Math.abs(p.y-e.y)>=22||dx<0||dx>d.range+5)return null;
 const unarmed=!a.weapon,slash=['knifeSlash','hyperSlash'].includes(a.kevinAttack);
 const S=scale(g,e),height=(unarmed?85:slash?65:99)*S;
 const A={x:e.x+dir*(unarmed?15:25)*S,y:e.y-height};
 const B={x:e.x+dir*d.tip*S,y:A.y+(slash?9:0)*S};
 a.hitbox209={A,B,plane:e.y};
 if(!N.DragonTail121.contact(A,B,N.Combat134.box(p,g)))return null;
 if(p===g.player&&g.catchPunch(e,a))return 'counter';
 if(p===g.player&&index>0&&a.linked209&&p.stun>0&&!p.blocking&&!p.act&&!p.wakeInv&&
    N.Audit135.canLink(g,e,a))p.inv=0;
 const hp=p.hp,x=p.x,events=g.events.length;
 const knock=a.kevinAttack==='hook'||index===2;
 if(!g.damage(p,d.damage[index],dir,knock,{attacker:e}))return null;
 const blocked=p===g.player&&g.events.slice(events).some(event=>event.type==='block');
 const damaging=!blocked&&p.hp<hp;
 a.linked209=damaging&&!p.down;
 if(a.kevinAttack==='defensive'&&damaging&&p.hp>0&&p.stun>0){
  horizontalStep(g,p,x+dir*35,e);
  p.walk=0;
 }
 return blocked?'block':damaging?'hit':'miss';
}

function advanceKevin(g,e,a){
 const kind=a.kevinAttack,d=kevinProfile[kind];
 if(kind==='knifeThrow'||!a.kevinWindows)return;
 if(a.weapon&&!kevinArmed(e,state(e)))return;
 if(d.travel&&a.t<d.hits[0][0]/60&&!a.kevinMovementStopped){
  const progress=clamp((a.t-5/60)/(d.hits[0][0]/60-5/60),0,1);
  a.kevinMovementStopped=!horizontalStep(g,e,a.fromX209+a.dir209*d.travel*progress);
 }
 for(const [i,w] of a.kevinWindows.entries()){
  if(a.t+1e-9<w.at||a.t+1e-9>=w.end||a.contacts209.has(i))continue;
  a.hitAt=w.at;
  a.strike=i;
  a.damage=d.damage[i];
  a.knock=kind==='hook'||i===2;
  const outcome=kevinContact(g,e,a,i,d);
  if(e.act!==a)return;
  if(!outcome)continue;
  a.contacts209.add(i);
  if(outcome==='hit'||outcome==='block'&&a.kevinOutcome==='miss')a.kevinOutcome=outcome;
  a.connected209=a.kevinOutcome!=='miss';
 }
 if(a.t+1e-9>=a.recovery209&&!a.kevinResolved){
  a.kevinResolved=true;
  a.total=a.recovery209+d[a.kevinOutcome==='hit'?'hit':'miss']/60;
  a.kevinRecoverX=e.x;
  g.event('kevinAttackResolved',{enemy:e.id,attack:kind,outcome:a.kevinOutcome,contacts:a.contacts209.size});
 }
 if(d.retreat&&a.t>=a.recovery209+7/60&&!a.kevinMovementStopped){
  const u=clamp((a.t-a.recovery209-7/60)/(11/60),0,1);
  const ease=u*u*(3-2*u);
  a.kevinRetreatProgress=u;
  a.kevinMovementStopped=!horizontalStep(g,e,a.kevinRecoverX-a.dir209*d.retreat*ease);
 }
}

function ai(g,e,dt){const s=state(e),p=g.player;if(!free(g,e))return false;if(e.recovering>0||e.standingLock>0){e.walk=0;return true;}
 if(isMarcus(e)){
  e.running=false;
  e.weapon=null;
  e.knifeRollDone=true;
  s.decided=true;
  s.drawWon=s.pendingDraw=s.hadWeapon=s.awaitRearm=false;
 }
 if(e.weapon)s.hadWeapon=true;if(e.disarmed||s.hadWeapon&&!e.weapon&&!s.awaitRearm){s.disarmLock=true;s.pendingDraw=false;e.disarmed=true;}
 if(s.disarmLock&&!e.weapon&&!s.disarmReacted&&e.cd<=0){s.disarmReacted=true;select(g,e,'streetDisarm209',.34,99,{street209:true,disarm209:true});return true;}
 if(!isMarcus(e)&&e.type==='thug'&&!s.decided&&e.hp<e.maxHp*.5){s.decided=true;e.knifeRollDone=true;s.drawWon=!s.disarmLock&&Math.random()<.25;s.pendingDraw=s.drawWon;}
 if(pressKnockdown(g,e,dt))return true;
 if(N.Video207?.spacingTarget(g,e)&&N.Director148.reposition(g,e,dt))return true;
 if(g.directorCaller148?.enemy!==e&&N.Director148.beforeAI(g,e,dt))return true;
 if(!isMarcus(e)&&s.pendingDraw&&ready(g,e)){if(select(g,e,'draw',.60,.30,{street209:true})){s.pendingDraw=false;}return true;}
 if(e.type==='knifeThug'&&s.awaitRearm&&!e.weapon&&!s.disarmLock&&ready(g,e)){select(g,e,'rearm',.65,.40,{street209:true});return true;}
 if(e.guarding>0){e.walk=0;return true;}if(tryMarcusBackstep(g,e)||tryKevinDefensiveStab(g,e))return true;if(defensive(g,e))return true;
 const dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx);e.dir=Math.sign(dx)||e.dir;const engaged=g.enemies.some(v=>v!==e&&v.hp>0&&v.act&&Math.abs(v.x-p.x)<160),seen=N.Director148.observations(g),adapt=counters(g)>=3;
 if(ready(g,e)&&d<130&&g.time>=s.decisionAt){s.decisionAt=g.time+.65;if(adapt&&e.mood!=='aggressive'&&Math.random()<.25&&feint(g,e)){s.adaptation='observed successful counters';return true;}if(e.type==='knifeThug'&&s.retreatPending&&Math.random()<.3&&step(g,e,true)){s.retreatPending=false;return true;}if(e.type==='thug'&&e.mood==='patient'&&d<100&&Math.random()<.10&&feint(g,e))return true;}
 if(p.down||p.heldBy||p.hp<=0){e.walk=0;s.failed='invalid target';return true;}
 if(isKevin(e)&&chooseKevinAttack(g,e,p,s,d,dy,dt))return true;
 if(!isKevin(e)&&e.type==='knifeThug'&&e.weapon==='knife'&&ready(g,e)&&d>220&&d<600&&Math.abs(dy)<22&&e.throwCd<=0&&g.time>=s.throwThinkAt){s.throwThinkAt=g.time+2.5;if(Math.random()<.30){if(N.Director148.shotBlocked(g,e,e.y,p)){s.failed='ally in firing lane';N.Director148.reposition(g,e,dt);return true;}if(select(g,e,'knifeThrow',36/60,17/60,{street209:true})){e.throwCd=C.throwCooldown;}else N.Director148.reposition(g,e,dt);return true;}}
 const armed=e.weapon==='knife',reach=armed?(e.type==='knifeThug'?110:90):e.type==='thug'?112:70;
 if(isMarcus(e)&&chooseMarcusAttack(g,e,p,s,d,dy,dt))return true;
 if(!isMarcus(e)&&!naturalThrowDefense(e)&&d<reach&&Math.abs(dy)<22&&ready(g,e)){let name,total,hit,o={};if(armed){if(e.type==='knifeThug'&&!e.hyperUsed&&e.hp<=e.maxHp*.35){name='hyperSlash';total=1.5;hit=.32;o={damage:8,reach:110,strike:0,weapon:'knife',times209:[.32,.55,.78],active:5/60};}else{const slash=d>75||e.attackCycle%3===2;name=slash?'knifeSlash':'knife';total=e.type==='thug'?(slash?54:41)/60:(slash?56:40)/60;hit=e.type==='thug'?(slash?20:14)/60:(slash?20:14)/60;o={damage:e.type==='thug'?16:slash?18:17,reach:slash?(e.type==='thug'?98:112):e.type==='thug'?78:82,weapon:'knife',active:(slash?6:e.type==='thug'?5:4)/60};}}else if(d>52||e.attackCycle%3===2){name='hook';total=1.15;hit=.46;o={damage:10,reach:102,knock:true,stepHook:true};if(e.mood!=='aggressive'&&Math.random()<(adapt?.45:.20)){const delay=8/60;hit+=delay;total+=delay;o.delay209=delay;}}else{name='marcusCombo';total=1.1;hit=.28;o={damage:5,reach:66,strike:0};}
 if(select(g,e,name,total,hit,{...o,street209:true})){e.attackCycle++;if(name==='hyperSlash')e.hyperUsed=true;s.lastEngaged=g.time;}else N.Director148.reposition(g,e,dt);return true;}

 let speed=e.type==='thug'?(e.mood==='aggressive'?100:e.mood==='patient'?74:88):88,tx=p.x-e.dir*(p.type==='broxton'? (armed?78:72):armed?62:45),ty=p.y;
 if(!s.marcusApproaching&&e.mood==='opportunist'&&engaged&&d>85){tx=p.x-p.dir*(100+(e.id%3)*24);ty=clamp(p.y+(e.id%2?32:-32),g.groundBounds.min+4,g.groundBounds.max-4);}
 if(!s.marcusApproaching&&e.mood==='patient'&&engaged){if(g.time>=s.engageAt){s.engageAt=g.time+3;s.approachUntil=g.time+1.5;}if(g.time>=s.approachUntil&&d<160)tx=p.x-e.dir*130;}
 if(e.type==='knifeThug'){if(p.type==='broxton'||p.type==='nova'){tx=p.x-e.dir*78;}if(p.type==='orion'&&engaged)ty=clamp(p.y+(e.id%2?24:-24),g.groundBounds.min,g.groundBounds.max);if(p.type==='forest'&&(seen.crossbow||0)>=2)speed=100;}
 if(isKevin(e)&&!armed)speed=Math.min(speed,76);
 if(e.cd>0)speed*=.75;move(g,e,tx,ty,speed,dt);s.failed=Math.abs(dy)>=22?'wrong combat lane':e.cd>0?'attack cooldown':'out of range';return true;}
const marcus=P.marcusAI;P.marcusAI=function(e,dt){if(is(e))return ai(this,e,dt);return marcus.call(this,e,dt);};
const act=P.enemyAct;P.enemyAct=function(e,name,total,hit,o={}){if(!is(e))return act.call(this,e,name,total,hit,o);const s=state(e);if(isMarcus(e)&&['draw','knife','knifeSlash','knifeThrow','hyperSlash','rearm'].includes(name))return false;if(e.type==='thug'&&['knifeThrow','hyperSlash','rearm'].includes(name))return false;if(['knife','knifeSlash','knifeThrow','hyperSlash'].includes(name)&&(!e.weapon||s.disarmLock||e.disarmed)){s.failed='invalid armed state';return false;}if(name==='rearm'&&(!s.awaitRearm||s.disarmLock||e.disarmed)){s.failed='disarm forbids rearm';return false;}if(name==='draw'&&(s.disarmLock||!s.drawWon))return false;if(name==='hyperSlash'&&(e.hyperUsed||e.hp>e.maxHp*.35))return false;if(name==='knifeThrow'&&e.throwCd>0){s.failed='throw cooldown';return false;}if(name==='knifeThrow'&&N.Director148.shotBlocked(this,e,e.y)){s.failed='ally in firing lane';return false;}const before=e.act,r=act.call(this,e,name,total,hit,o);if(e.act&&e.act!==before&&o.street209){const a=e.act;if(name==='knifeThrow')e.throwCd=Math.max(e.throwCd,C.throwCooldown);if(name==='hyperSlash')e.hyperUsed=true;a.dir209=e.dir;a.groundY209=e.y;a.fromX209=e.x;a.times209=o.times209||(['knife','knifeSlash'].includes(name)?[hit]:null);a.contacts209=new Set();a.melee209=!!a.times209;a.active=o.active||1/60;a.recovery209=a.times209?Math.max(...a.times209)+a.active:hit<total?hit:null;a.done=false;}return r;};

function scale(g,e){return N.Forest125.scale(e)*(g.zone===11?1.12:1);}
function release(g,e,a){const S=scale(g,e),q=root.Repair262Data?.kevin?.[2],hand=q?{x:(q.hand[0]-q.ax)*q.scale,y:(q.hand[1]-q.ay)*q.scale}:{x:61,y:-105};return{x:e.x+(a.dir209||e.dir)*hand.x*S,y:e.y+hand.y*S,z:-hand.y*S,plane:e.y,dir:a.dir209||e.dir};}
function contact(g,e,a,stage){const p=g.player,dx=(p.x-e.x)*a.dir209;if(p.hp<=0||p.down||p.heldBy||p.jump>0||Math.abs(p.y-e.y)>=24||dx< -10||dx>(a.reach||82))return false;const S=scale(g,e),tip=e.type==='knifeThug'?a.name==='knife'?88:94:76,slash=e.type==='knifeThug'&&a.name!=='knife',A={x:e.x+a.dir209*25*S,y:e.y-(slash?65:99)*S},B={x:e.x+a.dir209*tip*S,y:e.y-(slash?56:99)*S};a.hitbox209={A,B,plane:e.y};if(!N.DragonTail121.contact(A,B,N.Combat134.box(p,g)))return false;if(g.catchPunch(e,a))return true;if(stage>0&&a.linked209&&p.stun>0&&!p.blocking&&!p.act&&!p.wakeInv&&N.Audit135.canLink(g,e,a))p.inv=0;const hp=p.hp,r=g.damage(p,a.damage,a.dir209,a.name==='hyperSlash'&&stage===2,{attacker:e});a.linked209=r&&p.hp<hp&&!p.blocking&&!p.down;return r;}
const hit=P.enemyHit;P.enemyHit=function(e,a){if(!is(e)||!a.street209)return hit.call(this,e,a);const s=state(e);if(a.marcusAttack||a.marcusBackstep||a.melee209||a.feint209||a.step209||a.disarm209)return;if(a.name==='draw'||a.name==='rearm'){if(s.disarmLock||e.disarmed)return;e.weapon='knife';s.hadWeapon=true;s.awaitRearm=false;this.event('swing');return;}if(a.name==='knifeThrow'){if(a.released209||e.weapon!=='knife'||s.disarmLock)return;const m=release(this,e,a);a.released209=true;e.weapon=null;s.awaitRearm=true;s.release=m;this.projectiles.push({kind:'knife',street209:true,x:m.x,y:m.plane,z209:m.z,dir:m.dir,speed:850,life:1.1,damage:22,owner:e,hits:new Set(),release209:{...m},age209:0});this.event('swing');return;}return hit.call(this,e,a);};
const advance=P.advanceHeroAction;P.advanceHeroAction=function(e,a,dt){if(!is(e)||!a.street209)return advance.call(this,e,a,dt);e.dir=a.dir209;e.y=a.groundY209;if(a.marcusAttack||a.marcusBackstep)return advanceMarcus(this,e,a,dt);if(a.kevinAttack)return advanceKevin(this,e,a);if(a.step209){const u=clamp(a.t/a.total,0,1),tx=a.fromX209+a.dx209*u,ty=a.groundY209+a.dy209*u;const distance=Math.hypot(tx-e.x,ty-e.y);e.x=clamp(tx,this.bounds.min,this.bounds.max);e.y=clamp(ty,this.groundBounds.min,this.groundBounds.max);e.walk=1;e.walkPhase=((e.walkPhase||0)+distance/102)%1;this.resolveFurniture(e,dt);return;}if(a.feint209||a.disarm209){e.walk=0;return;}if(a.melee209){const next=a.times209.findIndex(t=>a.t<t+a.active);if(next>=0){a.hitAt=a.times209[next];a.strike=next;}if(['knifeSlash','hyperSlash'].includes(a.name)&&a.t>=.12&&a.t<a.times209[0]){const travel=Math.min(Math.max(0,(a.name==='hyperSlash'?24:28)-(a.travel209||0)),130*dt);a.travel209=(a.travel209||0)+travel;const beforeX=e.x;e.x=clamp(e.x+a.dir209*travel,this.bounds.min,this.bounds.max);e.walk=travel>0?1:0;e.walkPhase=((e.walkPhase||0)+travel/102)%1;this.resolveFurniture(e,dt);if(e.y!==a.groundY209){e.x=beforeX;e.y=a.groundY209;}}else e.walk=0;for(let i=0;i<a.times209.length;i++){const t=a.times209[i];if(a.t>=t&&a.t<t+a.active&&!a.contacts209.has(i)){if(i>0&&!a.contacts209.has(0))continue;const r=contact(this,e,a,i);if(e.act!==a)return;if(r){a.contacts209.add(i);a.connected209=true;}}}return;}
 if(a.stepHook&&a.delay209){if(a.t>.12+a.delay209&&a.t<a.hitAt)e.x=clamp(e.x+a.dir209*100*dt,this.bounds.min,this.bounds.max);return;}return advance.call(this,e,a,dt);};
const finish=P.finishHeroAction;
P.finishHeroAction=function(e,a){
 const result=finish.call(this,e,a);
 if(!is(e)||!a.street209)return result;
 const s=state(e);
 if(a.kevinAttack&&!['defensive','knifeThrow'].includes(a.kevinAttack)){
  // The native 0.75s enemy cooldown runs first. This extra decision delay
  // leaves room to reset spacing after Kevin's faster startup timings.
  s.kevinDecisionAt=this.time+.75+kevinReengageDelay;
 }
 if(a.name==='knifeSlash'&&!a.connected209)s.retreatPending=true;
 if(a.feint209)e.cd=Math.max(e.cd,.3);
 if(a.step209||a.disarm209)e.cd=Math.max(e.cd,.15);
 e.walk=0;
 return result;
};

const tick=P.tick;P.tick=function(dt,input={}){if(this.playing&&!this.transition)for(const k of this.projectiles||[]){if(!k.street209||k.life<=0)continue;const end=k.x+k.dir*k.speed*Math.min(dt,.04);for(const q of this.props||[]){if(!q.solid||q.hp<=0&&!q.routeCar197)continue;const h=q.height205||(q.routeCar197?160:q.kind==='table'?60:70),w=q.width205||(q.routeCar197?375:q.kind==='table'?80:44);if(k.z209>h||Math.abs(k.y-q.y)>24)continue;const lo=q.x-w/2,hi=q.x+w/2;if(Math.max(k.x,end)>=lo&&Math.min(k.x,end)<=hi){k.life=0;break;}}k.age209+=Math.min(dt,.04);}this.projectiles=(this.projectiles||[]).filter(k=>k.life>0);return tick.call(this,dt,input);};
function debug(g){return g.enemies.filter(is).map(e=>{const s=state(e),a=e.act;return{id:e.id,type:e.type,hp:e.hp,temperament:e.mood,weapon:e.weapon,state:a?.name||(e.guarding?'guard':'approach'),drawDecision:s.decided,drawResult:s.drawWon,disarmed:s.disarmLock,awaitRearm:s.awaitRearm,target:g.player.id,distance:Math.abs(e.x-g.player.x),depth:Math.abs(e.y-g.player.y),rearmTimer:a?.name==='rearm'?Math.max(0,a.total-a.t):0,delayedHook:a?.delay209||0,attack:a?.name,frame:(a?.t||0)*60,contacts:a?.times209,active:a?.active,recovery:a?.recovery209,hitbox:a?.hitbox209,throwCooldown:e.throwCd,release:s.release,stepReady:s.stepAt,feintReady:s.feintAt,guard:s.guard,guardTime:e.guarding,adaptation:s.adaptation,hyperAvailable:!e.hyperUsed,lastFailed:s.failed,marcusDecision:s.marcusDecision,kevinDecision:s.kevinDecision,kevinWindows:a?.kevinWindows,kevinOutcome:a?.kevinOutcome,kevinDefensiveReady:s.kevinStabAt,kevinOpportunity:s.kevinOpportunity,hookReady:s.marcusHookAt,backstepReady:s.marcusStepAt,postThrow:s.marcusBackstep,reservation:N.Director148.pressure(g).rows.filter(r=>r.enemy===e).map(r=>r.category)};});}
function drawProjectile(c,g,k){if(k.life<=0)return true;c.save();c.translate(k.x-g.camera,k.y-k.z209);c.rotate(k.dir*(k.age209||0)*15);c.fillStyle='#352e29';c.fillRect(-17,-2,12,4);c.fillStyle='#d7e2e5';c.beginPath();c.moveTo(-5,-3);c.lineTo(18,0);c.lineTo(-5,3);c.closePath();c.fill();c.restore();return true;}
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),street209:debug(g)};};N.Street209={config:C,marcusProfile,kevinProfile,pressKnockdown,isMarcus,isKevin,naturalThrowDefense,tryKevinDefensiveStab,startKevinAttack,tryMarcusBackstep,startMarcusAttack,is,armorless,state,free,ready,move,horizontalStep,horizontalClear,step,feint,ai,release,contact,debug,drawProjectile};
})(typeof window!=='undefined'?window:globalThis);
