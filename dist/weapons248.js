/* One persistent foreign-weapon inventory. No replacement combat or pickup controller. */

(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,C={uses:5,pickup:44,profiles:{jack:{short:1,long:1},reina:{short:1.3,long:.95},broxton:{short:.7,long:1.35},nova:{short:.6,long:.65},forest:{short:0,long:0},niko:{short:1,long:1},orion:{short:1.6,long:1.6}}};

const profiles249={
 reina:{short:{startup:10,active:6,recovery:26,motion:'hyperSlash',slices:[10,18,26],angles:[-1.0,.55],step:20,spread:0},long:{startup:20,active:6,recovery:28,motion:'crossSwing',angles:[-1.05,.7],step:4,spread:0}},
 broxton:{short:{startup:18,active:4,recovery:30,motion:'shortStab',angles:[0,0],step:0,spread:0},long:{startup:14,active:6,recovery:24,motion:'baseballCross',angles:[-.55,.4],step:16,spread:0}},
 nova:{short:{startup:26,active:6,recovery:42,motion:'downSlash',angles:[-1.2,1.05],step:10,spread:.16},long:{startup:32,active:8,recovery:48,motion:'wildSwing',angles:[-1.4,1.25],step:7,spread:.28}},
 niko:{short:{startup:16,active:5,recovery:26,motion:'diagonalSlice',angles:[-.9,.8],step:0,spread:0},long:{startup:20,active:6,recovery:28,motion:'downChop',angles:[-1.4,1.1],step:4,spread:0}},
 orion:{short:{startup:22,active:6,recovery:34,motion:'heavySlice',angles:[-.85,.9],step:2,spread:.2},long:{startup:26,active:7,recovery:38,motion:'heavyChop',angles:[-.6,.5],step:10,spread:.23}}
};
const clamp249=(v,a,b)=>Math.max(a,Math.min(b,v));
const chainProfiles294=[{startup:24,active:8,recovery:32,motion:'chainLash294',angles:[0,0],step:8,spread:0,chainReach294:245},{startup:29,active:8,recovery:38,motion:'chainSweep294',angles:[0,0],step:4,spread:0,chainReach294:260,chainLow294:true}];
function profile(hero,cat,kind,cycle=0){
 if(hero==='jack'){
  const base=kind==='chain'?chainProfiles294[cycle%2]:profiles249.niko[cat];
  return {...base,startup:base.startup/1.1,active:base.active/1.1,recovery:base.recovery/1.1,
    step:8,spread:0,chainLow294:false};
 }
 return hero==='reina'&&kind==='chain'?chainProfiles294[cycle%2]:(profiles249[hero]||profiles249.niko)[cat];}
function chainPoints294(p,a,q){const d=a.profile249,f=a.t*60,start=d.slices?.findLast(n=>f>=n-1e-6)??d.startup,end=start+d.active,u=f<start?Math.pow(clamp249(f/start,0,1),2)*.55:f<end?1:Math.max(0,1-(f-end)/d.recovery),h=q.hand,S=N.Forest125.scale(p),tip=[h[0]+((a.attackClass248==='special'&&start===d.slices[1]?-1:1)*d.chainReach294/S-h[0])*u,h[1]+((d.chainLow294?-35:-94)-h[1])*u],mid=[(h[0]+tip[0])*.5,(h[1]+tip[1])*.5+(1-u)*46+(d.chainLow294?22:-12)*u];return Array.from({length:17},(_,i)=>{const v=i/16,w=1-v;return[w*w*h[0]+2*w*v*mid[0]+v*v*tip[0],w*w*h[1]+2*w*v*mid[1]+v*v*tip[1]];});}
function phase(a){const d=a.profile249;return !d?'ready':a.t*60<d.startup?'startup':(d.slices||[d.startup]).some(x=>a.t*60>=x&&a.t*60<x+d.active)?'active':a.t*60<(d.slices?.at(-1)??d.startup)?'follow-through':'recovery';}
function legacyRig287(p,a,t=a.t){
 if(p.type==='jack'){
  const d=a.profile249,f=t*60,at=d.slices?.findLast(n=>f>=n)??d.startup;
  const u=clamp249((f-at)/d.active,0,1);
  const name=N.JackTaylor?.weaponPose(a,t);
  const hand=root.JackTaylorArt?.[name]?.slice(6)??(f<at?[22,-104]:[75,-86]);
  return {hand,angle:d.angles[0]+(d.angles[1]-d.angles[0])*u,length:a.weaponInfo248.category==='short'?32:56,phase:phase({...a,t})};
 }
 const d=a.profile249||profile(p.type,a.weaponInfo248.category),cat=a.weaponInfo248.category,f=t*60,slice=d.slices?Math.max(0,d.slices.findLastIndex(x=>f>=x)):0,at=d.slices?.[slice]??d.startup,u=clamp249((f-at)/d.active,0,1),base=cat==='short'?0:4,n=f<at?base:f<at+d.active*.5?base+1:f<at+d.active?base+2:base+3,left=p.type==='orion'&&a.dir248<0,key=left?'orionLeft':p.type,q=root.WeaponMotionArt249?.[key]?.[n],raw=q?.hand,h=raw?[left?-raw[0]:raw[0],raw[1]]:(cat==='short'?[p.type==='broxton'?22:36,-99]:[p.type==='broxton'?62:43,-95]),angle=(q?.secondHand?Math.atan2(h[1]-q.secondHand[1],h[0]-(left?-q.secondHand[0]:q.secondHand[0])):d.angles[0]+(d.angles[1]-d.angles[0])*u)+(a.aim249||0),length=cat==='short'?(/scalpel/.test(a.weaponInfo248.kind||'')?27:31):(/crowbar/.test(a.weaponInfo248.kind||'')?60:/plank|2.?x.?4/.test(a.weaponInfo248.kind||'')?59:54);return{n,hand:h,angle,length,phase:phase({...a,t}),slice,secondHand:q?.secondHand,left};}
function rig(p,a,t=a.t){if((p.type==='reina'||p.type==='jack')&&a.weaponInfo248?.kind==='chain'){const q=legacyRig287(p,a,t);q.chain294=true;q.points294=chainPoints294(p,{...a,t},q);q.length=a.profile249.chainReach294/N.Forest125.scale(p);return q;}if(p.type==='niko'&&a.weaponInfo248?.category==='short'&&root.Review287Art){const d=a.profile249||profile('niko','short'),f=t*60,n=f<d.startup*.35?0:f<d.startup*.70?1:f<d.startup?2:f<d.startup+d.active*.5?3:f<d.startup+d.active+8?4:5,q=root.Review287Art[n],u=clamp249((f-d.startup)/d.active,0,1);return{n,hand:q.hand,angle:d.angles[0]+(d.angles[1]-d.angles[0])*u,length:31,phase:phase({...a,t}),slice:0,left:false};}return legacyRig287(p,a,t);}
function contact249(A,B,e,g,padding=1){const k=N.Plane304?.scale(g,e)??(N.Forest125?.scale(e)||1),z=N.Plane304?.height(g,e)||0,left=e.x-22*k*padding,right=e.x+22*k*padding,top=e.y-132*k-z,bottom=e.y-32*k-z;let lo=0,hi=1;for(const [v,d,min,max]of[[A.x,B.x-A.x,left,right],[A.y,B.y-A.y,top,bottom]]){if(Math.abs(d)<1e-8){if(v<min||v>max)return false;}else{let x=(min-v)/d,y=(max-v)/d;if(x>y)[x,y]=[y,x];lo=Math.max(lo,x);hi=Math.min(hi,y);if(lo>hi)return false;}}return true;}
function electricVisual(g,e){if(!e||e===g.player)return;e.electricHit249={at:g.time,until:g.time+.32};}
const category=w=>/knife|scalpel|dagger|shiv/i.test(w||'')?'short':/bat|pipe|plank|crowbar|metalRod|2.?x.?4|chain|stick|club|daoSword542/i.test(w||'')?'long':null;
const journalKey = 'urban-fracture-weapon-checkpoint-v1';
let runSerial = 0;

function newRun(g, seed) {
  const entropy = seed ?? (root.crypto?.getRandomValues(new Uint32Array(1))[0] ?? Math.floor(Math.random()*2**32));
  const id = root.crypto?.randomUUID?.() ?? Date.now()+'-'+entropy+'-'+(++runSerial);
  g.weaponRun248 = {id, random:(entropy>>>0)||0x9e3779b9, revision:0, rolls:0, next:0, records:{}};
  g.weaponSpawn248 = {};
}

function journal(g) {
  if (!g.weaponRun248) newRun(g);
  return g.weaponRun248;
}

function storedRun() {
  try { return JSON.parse(root.localStorage?.getItem(journalKey) || 'null'); }
  catch { return null; }
}

function persist(g, explicit = false) {
  const state = journal(g);
  if (!explicit && storedRun()?.id !== state.id) return;
  try { root.localStorage?.setItem(journalKey, JSON.stringify(state)); }
  catch (error) { if (explicit) throw error; }
}

function rollBreak(g) {
  const state = journal(g);
  let x = state.random;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.random = x >>> 0;
  state.rolls++;
  return state.random / 2**32;
}

function area(g) {
  // These campaign routes share numeric zones with Downtown and one another.
  return ['forestRoad','hotelKitchen','hotelRoute','uptown','airport309','industrial317','feds316',
    'hospital314','hydro243','subway238','stadium237','mall236','chinatown235',
    'highway234','docks231','prison224','slums202','route74197','estates196',
    'yacht195','casino192','government182','syndicateBase','privateAirstrip','mtValor','wrestlingArena'].find(flag => g[flag]) || 'downtown';
}

function stampOwner(g,e) {
  if (e.weaponOwner248) return;
  const group = area(g)+'/'+g.zone+'/'+e.type;
  const counts = g.weaponSpawn248 ??= {};
  e.weaponOwner248 = group+'/'+(counts[group]=(counts[group]??0)+1);
}

function origin(g,e) {
  if (!e.weaponOwner248) {
    for (const other of g.enemies) stampOwner(g,other);
    stampOwner(g,e);
  }
  return 'enemy:'+e.weaponOwner248;
}

function drops(g) { return g.weaponDrops248 ??= []; }

function instance(g, weapon, record = {}) {
  const state = journal(g);
  const id = record.id ?? state.id+':'+(++state.next);
  const uses = Number.isFinite(record.uses) ? clamp249(Math.trunc(record.uses),0,C.uses) : C.uses;
  return Object.assign(record, {id, weapon, kind:weapon, category:category(weapon), uses});
}

function recordState(g,w,location) {
  const records = journal(g).records;
  const old = records[w.id];
  if (old?.location === 'destroyed') return false;
  const uses = Math.min(w.uses,old?.uses??C.uses);
  w.uses = location === 'destroyed' ? 0 : uses;
  records[w.id] = {...w,location};
  journal(g).revision++;
  persist(g);
  return true;
}

function place(g,w,x,y,zone=g.zone,placeArea=area(g)) {
  Object.assign(w,{x,y,zone,area:placeArea,charged:false});
  if (!w.uses || !recordState(g,w,'ground')) return false;
  if (!drops(g).includes(w)) drops(g).push(w);
  return true;
}

function spawn(g,weapon,x,y,id){
  if(!category(weapon)||id&&journal(g).records[id])return null;
  const item=instance(g,weapon,{id});
  return place(g,item,x,y)?item:null;
}

function destroy(g,w,x,y,z=98,visual=true) {
  if (!recordState(g,w,'destroyed')) return;
  const at = drops(g).indexOf(w);
  if (at >= 0) drops(g).splice(at,1);
  if(visual)g.event('weaponBreak248',{id:w.id,weapon:w.kind,x,y,z});
}

function protectedWeapon(g,e,attack=e.act) {
  return e.type==='boss'||e.weaponProtected||e.protectedWeapon||attack?.protectedWeapon||
    N.Jesse213?.knifeProtected?.(e)||g.bossProtected(e);
}

function removeEnemyWeapon(e) {
  if(e.act?.labMelee166)e.act=null;
  if(e.act && (N.WeaponCounters122?.kind(e,e.act)||e.weapon && e.act.weapon===e.weapon)) e.act=null;
  e.weapon=null;
  e.disarmed=e.disarmed122=true;
  e.hasKnife=false;
  e.drawn=true;
  e.knifeRollDone=true;
  if (e.gus219) {
    e.gus219.weaponLost=true;
    e.gus219.reason='counter disarm';
  }
  if (e.street209) {
    e.street209.disarmLock=true;
    e.street209.awaitRearm=false;
  }
}

function enemyInstance(g,e,w) {
  return e.recoveredWeapon248 ?? instance(g,w,{id:origin(g,e),flintDrawScale:N.FlintGrip?.dropScale(g,e,w)});
}

function drop(g,e,w=e.weapon) {
  if (!category(w)||protectedWeapon(g,e)||e.weaponDrop248===w) return null;
  e.weaponDrop248=w;
  const q=enemyInstance(g,e,w);
  if (journal(g).records[q.id] && journal(g).records[q.id].location!=='enemy') return null;
  delete e.recoveredWeapon248;
  place(g,q,e.x,e.y);
  return q;
}

function canSteal(g,e,attack=e.act) {
  if(!category(e.weapon)||protectedWeapon(g,e,attack))return false;
  return !!e.recoveredWeapon248||!journal(g).records[origin(g,e)];
}

function take(g,e,steal=false) {
  const w=e.weapon;
  if (!category(w)||protectedWeapon(g,e)) return null;
  removeEnemyWeapon(e);
  if (!steal) {
    drop(g,e,w);
    g.event('weaponDisarm122',{weapon:w});
    return w;
  }
  e.weaponDrop248=w;
  const item=enemyInstance(g,e,w);
  g.event('weaponDisarm122',{weapon:w});
  delete e.recoveredWeapon248;
  if(journal(g).records[item.id]?.location==='enemy')recordState(g,item,'transfer');
  return !journal(g).records[item.id] || journal(g).records[item.id].location==='transfer' ? item : null;
}

function steal(g,e,attack=e.act) {
  return canSteal(g,e,attack)?take(g,e,true):null;
}

// Keep the original string-returning disarm API for encounter scripts.
function disarm(g,e,wantsSteal=false) {
  if(!wantsSteal)return take(g,e,false);
  const item=steal(g,e);
  if(!item)return null;
  destroy(g,item,e.x,e.y,0,false);
  return item.kind;
}

function animatedDisarm(g,e,visual,attack) {
  if(protectedWeapon(g,e,attack))return false;
  const w=steal(g,e,attack);
  if(!w)return false;
  g.effects.push({kind:'weaponDrop122',weapon:w.kind,x:visual.x,y:visual.y,ground:visual.ground,
    dir:visual.dir,life:.42,total:.42,flintDrawScale:w.flintDrawScale});
  w.landedAt248=g.time+.42;
  place(g,w,visual.x+visual.dir*24,visual.ground);
  return true;
}

function equip(g,value) {
  const p=g.player;
  const weapon=typeof value==='string'?value:value?.weapon;
  if (p.type==='forest'||!category(weapon)) return false;
  const w=instance(g,weapon,typeof value==='string'?{}:value);
  if(w.protectedWeapon)return false;
  const previous=journal(g).records[w.id];
  if (!w.uses||previous?.location==='destroyed') return false;
  if (p.heldWeapon248?.id===w.id) return p.heldWeapon248===w;
  const at=drops(g).indexOf(w);
  if (previous && (previous.location!=='transfer' && (previous.location!=='ground'||at<0))) return false;
  if (at>=0) drops(g).splice(at,1);
  if (p.heldWeapon248) {
    const old=p.heldWeapon248;
    p.heldWeapon248=null;
    place(g,old,p.x,p.y);
  }
  w.charged=p.type==='orion';
  w.hero=p.type;
  p.heldWeapon248=w;
  recordState(g,w,'held');
  return true;
}

function restoreCheckpoint(g,live,{reset=false,durable=false}={}) {
  const legacy=!g.weaponRun248;
  const saved=journal(g);
  if(legacy) {
    for(const q of drops(g)) recordState(g,instance(g,q.weapon,q),'ground');
    const held=g.player.heldWeapon248;
    if(held) {
      held.hero=g.player.type;
      recordState(g,instance(g,held.kind,held),'held');
    }
  }
  const persisted=durable?storedRun():null;
  const latest=[saved,live,persisted].filter(s=>s?.id===saved.id)
    .reduce((a,b)=>b.revision>a.revision?b:a);
  if (latest===saved&&!reset) return;
  g.weaponRun248=latest;
  const p=g.player;
  const oldHeld=p.heldWeapon248;
  const oldAction=p.weaponAction248;
  const oldDrops=new Map(drops(g).map(q=>[q.id,q]));
  p.heldWeapon248=null;
  g.weaponDrops248=[];
  for (const savedItem of Object.values(latest.records)) {
    const {location,...data}=savedItem;
    if (location==='destroyed') continue;
    const id=data.id;
    if (location==='projectile' && !reset && g.thrownWeapons248?.some(q=>q.item248?.id===id)) continue;
    if (location==='pending' && !reset && p.act===oldAction && oldAction?.sourceWeapon248?.id===id) continue;
    const w=Object.assign(oldHeld?.id===id?oldHeld:oldDrops.get(id)??{},data);
    if (location==='held' && data.hero===p.type && !p.down && p.hp>0 && !p.heldWeapon248) {
      p.heldWeapon248=w;
    } else if (location==='ground') {
      delete w.landedAt248;
      g.weaponDrops248.push(w);
    } else if (location==='projectile') {
      recordState(g,w,'destroyed');
    } else {
      place(g,w,data.x??p.x,data.y??p.y,data.zone??g.zone,data.area??area(g));
    }
  }
  g.thrownWeapons248=(g.thrownWeapons248||[]).filter(q=>!q.item248||latest.records[q.item248.id]?.location==='projectile');
  if (oldAction?.sourceWeapon248 && oldAction.sourceWeapon248!==p.heldWeapon248 &&
      !['projectile','pending'].includes(latest.records[oldAction.sourceWeapon248.id]?.location)) {
    if (p.act===oldAction) p.act=null;
    p.weaponAction248=null;
  }
  for(const e of g.enemies)suppressRespawn(g,e);
}

function suppressRespawn(g,e) {
  stampOwner(g,e);
  if (e.recoveredWeapon248 || !category(e.weapon)||protectedWeapon(g,e)||!journal(g).records[origin(g,e)]) return;
  e.weaponDrop248=e.weapon;
  removeEnemyWeapon(e);
}

function free(g){const p=g.player;return g.playing&&p.hp>0&&!g.transition&&!g.uptownFade&&!g.finScene&&!g.alleyIntro&&!g.bossEnding&&!p.flight&&!p.standingLock&&!p.pitFall202&&!p.poolState193&&!p.pairVisual&&!N.GrappleRecovery119.active(p)&&!p.hold&&!p.heldBy&&!p.down&&!p.jump&&!p.stun&&!p.shock&&!p.act&&!p.blocking&&!p.recovering&&p.cd<=0;}
const forestThrow={pickup:.17,windup:.30,release:.43,total:.67,damage:16,hand:[79,-120],frames:[0,.09,.20,.30,.43,.54]};
function forestThrowFrame(t){
 let index=0;
 while(index+1<forestThrow.frames.length&&t+1e-7>=forestThrow.frames[index+1])index++;
 return index;
}
function begin(g,kind,extra={}){const p=g.player;g.cancelCharge();g.buffer=null;p.attackGesture=null;p.attackCanceled=true;p.walk=0;p.running=false;const w=p.heldWeapon248;
 const regular=w&&profile(p.type,w.category,w.kind,p.chainCycle294||0);
 const d=extra.attackClass248==='blitz'?{...regular,startup:12,step:62,spread:0}:extra.attackClass248==='special'?
  {...regular,startup:12,step:w.kind==='chain'?0:25,active:4,recovery:26,
    slices:w.category==='short'?[12,19,26,33,40]:w.kind==='chain'?[15,28,43]:[15,27,40,50],
    chainReach294:w.kind==='chain'?275:regular.chainReach294}:regular;g.start(p,'weapon248',kind==='pickup'?.5:kind==='throw'?.66:kind==='pickupThrow'?forestThrow.total:((d.slices?.at(-1)??d.startup)+d.active+d.recovery)/60,999,{profile249:d,aim249:kind==='attack'&&d?.spread?(Math.random()*2-1)*d.spread:0,moved249:0,weapon248:kind,dir248:p.dir,weaponInfo248:w&&{...w},sourceWeapon248:w,...extra});if(kind==='attack'||kind==='throw'||kind==='pickupThrow')p.weaponAction248=p.act;if(kind==='attack'&&p.type==='reina'&&w.kind==='chain'&&p.act?.weapon248==='attack')p.chainCycle294=(p.chainCycle294||0)+1;return p.act;}
function input(g,key,i={}){const p=g.player,w=p.heldWeapon248;if(key==='pickup'){if(p.hold&&N.Jesse213?.heldDisarm(g,p.hold.victim))return true;if(!free(g))return false;if(w&&p.type!=='forest'){begin(g,'throw');
 p.heldWeapon248=null;
 Object.assign(w,{x:p.x,y:p.y,zone:g.zone,area:area(g)});
 recordState(g,w,'pending');
 return true;}const q=drops(g).filter(q=>(q.landedAt248??0)<=g.time&&q.zone===g.zone&&(!q.area||q.area===area(g))&&Math.abs(q.x-p.x)<C.pickup&&Math.abs(q.y-p.y)<23).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(!q)return false;
 if(p.type==='forest'){
  const facing=Math.sign(q.x-p.x)||p.dir;
  begin(g,'pickupThrow',{pickup248:q,pickupDir248:facing,pickupZone248:g.zone});
  p.dir=facing;
 }else begin(g,'pickup',{pickup248:q});
 return true;}
 if(key==='special'&&p.type==='jack'&&w&&!p.hold&&!p.jump){
   if(!free(g)||w.uses!==C.uses)return false;
   const action=begin(g,'attack',{attackClass248:'special'});
   if(!action?.weapon248)return false;
   g.fx(p.x,p.y-140,w.category==='short'?'KNIFE HYPER SLASH':w.kind==='chain'?'CHAIN ATTACK':'LONG-WEAPON STUN COMBO','#ffcb83');
   p.heldWeapon248=null;
   destroy(g,w,p.x,p.y,98,false);
   return true;
 }
 if(key==='attack'&&w&&!p.hold&&!p.jump){if(p.type==='reina'&&g.time<=p.blitzUntil&&p.blitzRecovery<=0&&free(g))return undefined;if(!free(g)){if(p.act?.weapon248==='attack'&&p.act.t>p.act.total-.18)p.weaponBuffer248=g.time+.25;return false;}const blitz=p.type==='jack'&&(p.running||i.run||g.time<=p.blitzUntil)&&p.blitzRecovery<=0;
 if(p.type==='jack'&&(p.running||i.run||g.time<=p.blitzUntil)&&w.uses<3)return false;
 if(blitz&&g.time<=p.blitzUntil)p.dir=p.blitzDir;
 begin(g,'attack',{attackClass248:blitz?'blitz':'normal'});
 if(blitz)p.blitzRecovery=2;
 return true;}return undefined;}
function strike(g,a,from=a.t){
 const p=g.player,w=a.weaponInfo248,d=a.profile249;
 if(!w)return;
 const scale=N.Plane304?.scale(g,p)??(N.Forest125?.scale(p)||1);
 const vertical=scale*(N.Orion205?.verticalScale?.(p)??1);
 const jack=p.type==='jack',special=a.attackClass248==='special';
 const final=special&&a.slice269===d.slices.length-1;
 const combo=special&&w.category==='long'&&w.kind!=='chain';
 const chain=special&&w.kind==='chain';
 const contacts=d.slices?a.sliceHits269??=new Map():null;
 if(contacts&&!contacts.has(a.slice269))contacts.set(a.slice269,new Set());
 for(const e of g.enemies){
  const grounded=combo&&final&&e.down&&a.jackTripTargets?.has(e.id);
  const already=(contacts?.get(a.slice269)??a.hits).has(e.id);
  if(already||e.hp<=0||e.dormant||e.heldBy||e.flight||e.entering||e.entry||e.wakeInv>0||Math.abs(e.y-p.y)>23)continue;
  if(!grounded&&(e.down||N.Plane304&&!N.Plane304.weaponCandidate(g,a,e)))continue;
  if(combo&&a.slice269>0&&!a.jackStunTargets?.has(e.id))continue;
  if(grounded&&Math.abs(e.x-p.x)>155)continue;
  let contact=grounded;
  for(let i=0;!contact&&i<=8;i++){
   const t=from+(a.t-from)*i/8,q=rig(p,a,t);
   const h={x:p.x+a.dir248*q.hand[0]*scale,y:p.y+q.hand[1]*vertical};
   const tip={x:h.x+a.dir248*Math.cos(q.angle)*q.length*scale,y:h.y+Math.sin(q.angle)*q.length*vertical};
   const points=q.chain294?q.points294.map(([x,y])=>({x:p.x+a.dir248*x*scale,y:p.y+y*vertical})):[h,tip];
   if(jack)points.unshift({x:p.x+a.dir248*16*scale,y:p.y-94*vertical});
   contact=points.slice(1).some((point,j)=>contact249(points[j],point,e,g,jack?1.10:1));
   N.Plane304?.weaponSample(g,a,e,points,contact,t);
  }
  if(!contact)continue;
  contacts?.get(a.slice269).add(e.id);
  a.hits.add(e.id);
  const amount=(w.category==='short'?20:24)*(C.profiles[p.type]||C.profiles.jack)[w.category]/(d.slices?.length||1);
  const hp=e.hp, scaleDamage=jack?(special?2.3:1.1):1;
  if(special&&a.slice269>0&&a.jackSpecialTargets?.has(e.id))e.inv=0;
  const trip=combo&&a.slice269===2;
  const dir=chain?(Math.sign(e.x-p.x)||a.dir248):a.dir248;
  const landed=g.damage(e,amount*scaleDamage,dir,!!d.chainLow294||final&&!combo,{
   attacker:p,weapon248:w.kind,weaponArmor249:true,electric:!!w.charged,ground:!!grounded});
  if(e.hp<hp)spendOnHit(g,p,a);
  if(!landed)continue;
  if(special){
   (a.jackSpecialTargets??=new Set()).add(e.id);
   if(combo&&!final){(a.jackStunTargets??=new Set()).add(e.id);e.stun=Math.max(e.stun,.30);}
   if(trip&&e.hp<hp&&e.hp>0&&!g.bossProtected(e)){
    if(!e.down)g.knockDown(e,dir,1.45);
    (a.jackTripTargets??=new Set()).add(e.id);
   }
  }
  e.hitFlash=Math.max(e.hitFlash,.14);
  if(w.charged)N.Orion205.shock(g,e,a,'weapon248');
  g.event(w.category==='short'?'sword':'powerHit');
 }
}
function spendOnHit(g,p,a) {
  const w=a.sourceWeapon248;
  if (!w || p.heldWeapon248!==w || a.attackClass248==='special') return;
  const event=a.attackClass248==='blitz'?'blitz':a.slice269??0;
  const paid=a.weaponPaid248??=new Set();
  if (paid.has(event)) return;
  paid.add(event);
  w.uses=Math.max(0,w.uses-(event==='blitz'?3:1));
  if(w.uses) recordState(g,w,'held');
  else {
    p.heldWeapon248=null;
    destroy(g,w,p.x,p.y);
    g.fx(p.x,p.y-98,'WEAPON BROKEN','#dfc18d');
  }
}

function releaseThrow(g,p,a,hand,damage){
 a.thrown248=true;
 const item=a.sourceWeapon248;
 if(item)recordState(g,item,'projectile');
 const scale=N.Plane304?.scale(g,p)??N.Forest125.scale(p);
 const z=-hand[1]*scale*(N.Orion205?.verticalScale?.(p)??1);
 (g.thrownWeapons248??=[]).push({
  x:p.x+a.dir248*hand[0]*scale,y:p.y,z,releaseZ275:z,dir:a.dir248,
  age:0,w:a.weaponInfo248.kind,charged:a.weaponInfo248.charged,owner:p,hits:new Set(),
  item248:item,action248:a,speed248:520*(p.type==='jack'?1.25:1),
  damage248:(damage??16*(C.profiles[p.type]||C.profiles.jack)[a.weaponInfo248.category])*(p.type==='jack'?1.15:1),firstFrom248:damage==null?undefined:p.x+a.dir248*24
 });
 g.event('swing');
}
function advanceForestThrow(g,p,a){
 const q=a.pickup248,f=a.t+1e-7;
 if(a.pickupZone248!==g.zone){finish(g,p,a);p.act=null;return;}
 p.dir=f<forestThrow.windup?a.pickupDir248:a.dir248;
 if(f>=forestThrow.pickup&&!a.pickupChecked248){
  a.pickupChecked248=true;
  const list=drops(g),at=list.indexOf(q),kind=category(q.weapon);
  if(at>=0&&q.zone===g.zone&&kind&&Math.abs(q.x-p.x)<C.pickup&&Math.abs(q.y-p.y)<23){
   list.splice(at,1);
   a.taken248=true;
   a.sourceWeapon248=instance(g,q.weapon,q);
   a.weaponInfo248={...q,charged:false};
   recordState(g,q,'pending');
  }
 }
 if(a.taken248&&!a.thrown248&&f>=forestThrow.release)releaseThrow(g,p,a,forestThrow.hand,forestThrow.damage);
}
function advance(g,p,a) {
  if (a.weapon248==='pickupThrow') return advanceForestThrow(g,p,a);
  if (a.weapon248==='pickup') {
    if (a.t>=.26&&!a.taken248) {
      a.taken248=true;
      const q=a.pickup248;
      if (drops(g).includes(q)&&q.zone===g.zone&&(!q.area||q.area===area(g))&&
          Math.abs(q.x-p.x)<C.pickup&&Math.abs(q.y-p.y)<23) equip(g,q);
    }
    return;
  }
  if (a.weapon248==='attack') {
    if(a.attackClass248==='special' && !a.jackBreakShown && a.t>=(a.profile249.slices.at(-1)+a.profile249.active)/60){
      a.jackBreakShown=true;
      g.event('weaponBreak248',{weapon:a.weaponInfo248.kind,x:p.x+p.dir*30,y:p.y,z:88});
    }
    if (a.weaponLost249) return;
    const w=a.weaponInfo248,d=a.profile249,start=d.startup/60,previous=a.previous249??0;
    const movement=d.step*clamp249(a.t/start,0,1),delta=movement-(a.moved249||0);
    if(delta) {
      p.x=clamp249(p.x+a.dir248*delta,g.bounds.min,g.bounds.max);
      a.moved249=movement;
    }
    for(const [j,at] of (d.slices||[d.startup]).entries()) {
      if (a.attackClass248!=='special'&&p.heldWeapon248!==a.sourceWeapon248) break;
      const lo=at/60,hi=(at+d.active)/60;
      if(a.t<lo||previous>=hi) continue;
      const saved=a.t;
      a.slice269=j;
      a.t=Math.min(a.t,hi-1e-7);
      strike(g,a,Math.max(previous,lo));
      const propDamage=(w.category==='short'?20:24)*(C.profiles[p.type]||C.profiles.jack)[w.category];
      const contactsBefore=(a.mallProps236?.size??0)+(a.carHits197?.size??0);
      if(N.Mall236?.active(g))N.Mall236.propContact(g,a,propDamage);
      if(N.Slums202?.active(g))N.Slums202.carHits(g,a,propDamage);
      else N.Route74197?.carHits(g,a,propDamage);
      if((a.mallProps236?.size??0)+(a.carHits197?.size??0)>contactsBefore)spendOnHit(g,p,a);
      a.t=saved;
    }
    a.previous249=a.t;
    return;
  }
  if(a.weapon248==='throw'&&a.t>=.22&&!a.thrown248) {
    const hand=(p.type==='nightshade'?root.NightshadeWeapon276Data?.[7]?.hand:root.WeaponArt248?.[p.type]?.[7]?.hand)||[34,-98];
    releaseThrow(g,p,a,hand);
  }
}

function finish(g,p,a){
  if(a.attackClass248==='special'&&!a.jackBreakShown){
    a.jackBreakShown=true;
    g.event('weaponBreak248',{weapon:a.weaponInfo248.kind,x:p.x,y:p.y,z:88});
  }
  if(a.finalized248)return;
  a.finalized248=true;
  const w=a.sourceWeapon248;
  if(a.attackClass248==='special'&&w){
    g.event('weaponBreak248',{id:w.id,weapon:w.kind,x:p.x,y:p.y,z:92});
  }
  if(!w||a.thrown248||!['throw','pickupThrow'].includes(a.weapon248))return;
  if(journal(g).records[w.id]?.location==='pending'){
    if(w.zone===g.zone&&(!w.area||w.area===area(g)))place(g,w,p.x,p.y);
    else place(g,w,w.x,w.y,w.zone,w.area);
  }
}

const command=P.command;P.command=function(k,i={}){const r=input(this,k,i);return r===undefined?command.call(this,k,i):r;};
const attack=P.attackInput;P.attackInput=function(on,i={}){const p=this.player;if(p.type!=='jack'&&p.heldWeapon248&&!p.hold&&!p.jump){if(!!on===!!p.physicalAttack)return;p.physicalAttack=!!on;if(!on)p.chargeLatch130=false;if(on)return this.command('attack',i);return;}return attack.call(this,on,i);};
const advanceOld=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(a.weapon248)return advance(this,p,a,dt);return advanceOld?.call(this,p,a,dt);};const finishOld=P.finishHeroAction;P.finishHeroAction=function(p,a){if(a.weapon248)return finish(this,p,a);return finishOld?.call(this,p,a);};
function recoverNearby(g,e) {
  if(e.weapon || e.hp<=0 || e.act || e.cd>0 || e.down || e.stun || e.heldBy || e.hold || e.flight || e.dormant || e.entering || e.entry || e.fleeing || !g.playing)return;
  const types={knifeThug:'short',thug:'short',biker:'chain',flint:'either',enforcer:'long',labWorker:'either'};
  const allows=e.labWorker166?'either':types[e.type];
  if(!allows)return;
  const index=drops(g).findIndex(w=>w.salvage248 && w.uses>0 && w.zone===g.zone && w.area===area(g) &&
    (w.landedAt248??0)+.25<=g.time && (allows==='either'||allows===w.category||allows===w.kind) &&
    Math.abs(e.x-w.x)<30 && Math.abs(e.y-w.y)<18);
  if(index<0)return;
  const [w]=drops(g).splice(index,1);
  e.recoveredWeapon248=w;
  e.weapon=w.kind;
  e.weaponDrop248=null;
  e.disarmed=e.disarmed122=false;
  e.hasKnife=w.category==='short';
  if(e.street209){e.street209.disarmLock=false;e.street209.awaitRearm=false;}
  if(e.gus219)e.gus219.weaponLost=false;
  e.cd=.4;
  recordState(g,w,'enemy');
  g.event('enemyWeaponPickup248',{id:w.id,enemy:e.id,uses:w.uses});
}
const tick=P.tick;P.tick=function(dt,i={}){for(const e of this.enemies){suppressRespawn(this,e);recoverNearby(this,e);}const r=tick.call(this,dt,i);this.lostWeapons249=(this.lostWeapons249||[]).filter(q=>this.time-q.at<.38&&q.zone===this.zone);const p=this.player;if(p.weaponAction248&&p.act!==p.weaponAction248){finish(this,p,p.weaponAction248);p.weaponAction248=null;}for(const f of this.effects||[]){if(f.kind==='droppedWeapon'&&(!f.appearAt122||this.time>=f.appearAt122)&&!f.collectible248&&category(f.weapon)){f.collectible248=true;
 const id=f.owner248?'script:'+origin(this,f.owner248)+':'+f.weapon+':'+f.weaponSlot248:undefined;
 if(!id||!journal(this).records[id])place(this,instance(this,f.weapon,{id,flintDrawScale:f.flintDrawScale}),f.x,f.y);
 f.life=0;}}if(p.weaponBuffer248>this.time&&free(this)){p.weaponBuffer248=0;this.command('attack',i);}for(const q of this.thrownWeapons248||[]){const first=q.firstFrom248,from=first??q.x;delete q.firstFrom248;q.age+=Math.min(dt,.04);q.x+=q.dir*(q.speed248??520)*Math.min(dt,.04);q.z=N.Weapons248.category(q.w)==='short'?(q.releaseZ275||98*N.Forest125.scale(q.owner)):(q.releaseZ275||88)-110*q.age;const targets=first==null?this.enemies:[...this.enemies].sort((a,b)=>(a.x-b.x)*q.dir);for(const e of targets){if(q.hits.size||e.hp<=0||e.heldBy||e.down||e.dormant||e.wakeInv>0||Math.abs(e.y-q.y)>23||Math.abs(e.x-(from+q.x)/2)>Math.abs(q.x-from)/2+23)continue;q.hits.add(e.id);if(this.damage(e,q.damage248??16*(C.profiles[q.owner.type]||C.profiles.jack)[category(q.w)],q.dir,false,{attacker:q.owner,action169:q.action248,weapon248:q.w,weaponArmor249:true,electric:!!q.charged})&&q.charged)N.Orion205.shock(this,e,null,'thrown248');q.broken=true;}if(q.age>.7||q.z<12)q.broken=true;if(q.broken&&!q.notified){q.notified=true;if(q.item248)destroy(this,q.item248,q.x,q.y,q.z);else this.event('weaponBreak248',{weapon:q.w,x:q.x,y:q.y,z:q.z});}}this.thrownWeapons248=(this.thrownWeapons248||[]).filter(q=>!q.broken);return r;};
const knock=P.knockDown;
P.knockDown=function(e,...args) {
  const enemyWeapon=e.weapon;
  const action=e.weaponAction248;
  const item=e.heldWeapon248 ?? (!action?.thrown248 && ['throw','pickupThrow'].includes(action?.weapon248) ? action.sourceWeapon248 : null);
  const wasDown=!!e.down;
  const result=knock.call(this,e,...args);
  if (e===this.player&&!wasDown&&e.down&&item&&category(item.kind)&&!item.protectedWeapon) {
    const w=instance(this,item.kind,item);
    e.heldWeapon248=null;
    e.weaponBuffer248=0;
    e.weaponAction248=null;
    if(action){action.weaponLost249=true;action.finalized248=true;}
    const roll=e.weaponLossRoll249=rollBreak(this);
    if (roll<.5) {
      destroy(this,w,e.x,e.y,65);
      this.fx(e.x,e.y-80,'WEAPON BROKEN','#dfc18d');
    } else {
      w.landedAt248=this.time+.38;
      w.salvage248=true;
      place(this,w,e.x+e.dir*22,e.y);
      (this.lostWeapons249??=[]).push({weapon:w.kind,x:e.x,y:e.y,dir:e.dir,at:this.time,zone:this.zone});
    }
  }
  if(e!==this.player&&enemyWeapon&&!e.weapon) {
    if(e.hp<=0)e.defeatedWeapon248=enemyWeapon;
    else drop(this,e,enemyWeapon);
  }
  return result;
};

const enemyDrop=P.enemyDrop;
P.enemyDrop=function(e,...args) {
  const weapon=e.weapon??e.defeatedWeapon248;
  if(category(weapon)&&e.weaponDrop248!==weapon&&!protectedWeapon(this,e)&&!e.deathDropRolled248) {
    e.deathDropRolled248=true;
    const state=journal(this), id=origin(this,e);
    if(!state.records[id] || e.recoveredWeapon248) {
      const q=enemyInstance(this,e,weapon);
      const random=state.dropRandom ?? (state.random ^ 0xa511e9b3);
      state.dropRandom=(Math.imul(random,1664525)+1013904223)>>>0;
      if(state.dropRandom/2**32<.40)drop(this,e,weapon);
      else destroy(this,q,e.x,e.y,0,false);
    }
  }
  return enemyDrop.call(this,e,...args);
};

const select=P.selectHero;
P.selectHero=function(...args) {
  const old=this.player;
  if(old?.heldWeapon248) {
    const w=old.heldWeapon248;
    old.heldWeapon248=null;
    place(this,w,old.x,old.y);
  }
  if(old?.weaponAction248) finish(this,old,old.weaponAction248);
  return select.apply(this,args);
};

const reset=P.reset;
P.reset=function(...args) {
  const run=journal(this);
  this.weaponSpawn248={};
  this.weaponDrops248=[];
  this.thrownWeapons248=[];
  this.lostWeapons249=[];
  const result=reset.apply(this,args);
  for(const e of this.enemies)stampOwner(this,e);
  restoreCheckpoint(this,run,{reset:true});
  return result;
};

const saveEnvironment=P.saveEnvironment156,loadEnvironment=P.loadEnvironment156;
if(saveEnvironment&&loadEnvironment){
 P.saveEnvironment156=function(){
  const data=saveEnvironment.call(this);
  persist(this,true);
  return {...data,weaponCheckpoint248:journal(this)};
 };
 P.loadEnvironment156=function(data,replay=false){
  const output=loadEnvironment.call(this,data,replay);
  const run=data?.weaponCheckpoint248;
  if(!replay&&typeof run?.id==='string'&&Number.isInteger(run.random)&&run.records){
    this.weaponRun248=run;
    restoreCheckpoint(this,null,{reset:true,durable:true});
  }
  return output;
 };
}
const shock=N.Orion205.shock;N.Orion205.shock=function(g,e,...args){electricVisual(g,e);return shock.call(this,g,e,...args);};
const damage249=P.damage;P.damage=function(e,amount,dir,knock,o={}){const hp=e.hp,r=damage249.call(this,e,amount,dir,knock,o);if(e.hp<hp&&(o.electric||o.electrical)){
 electricVisual(this,e);
 if(o.weapon248&&o.attacker?.type==='orion')N.Orion205.markElectricHit?.(this,e);
}return r;};
const event269=P.event;P.event=function(name,o={}){if(name==='weaponBreak248'){const p=this.player,w=o.weapon||p.heldWeapon248?.kind||p.act?.weaponInfo248?.kind||'pipe';for(let i=0;i<8;i++)this.effects.push({kind:'weaponShard269',weapon:w,x:o.x??p.x,y:o.y??p.y,z:o.z??85,vx:(i-3.5)*37,vz:-90-(i%3)*32,spin:i*.9,life:.48,total269:.48,zone:this.zone});}return event269.call(this,name,o);};
N.Weapons248={profiles249,chainProfiles294,chainPoints294,profile,phase,rig,contact249,electricVisual,config:C,forestThrow,forestThrowFrame,category,drops,drop,placeDisarmed:place,spawn,disarm,steal,canSteal,animatedDisarm,destroy,equip,free,newRun,restoreCheckpoint,persist,area,input,begin,strike,advance,finish};})(typeof window!=='undefined'?window:globalThis);
