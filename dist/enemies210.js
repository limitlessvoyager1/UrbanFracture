(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,F=1/60,$3=N.clamp;
const is=e=>!!e&&(['cop','biker'].includes(e.type)||e.type==='enforcer'&&!e.routeTruck197&&!e.casinoSecurity192);
const controls=e=>is(e)&&!e.entry&&!e.entering&&!e.liftEntry&&!e.dormant&&!e.fleeing&&!e.alleyWaiting&&!e.entranceApproach&&!e.hold;
const C={taserLock:4,shockGrace:3,wakeOpportunity:.3,guard:{cop:.10,biker:.12,enforcer:.18},cooldowns:{oneTwo:3.5,bombGrab:8,uppercut:5,chainLash:2,chainSweep:3,chainRise:2.5,batonRise:2,taserShot:7,taserGrab:9}};
const D={
enforcer:{oneTwo:{frames:[20,35,50],active:6,recovery:32,damage:[11,11,13],reach:112,knockLast:true},frontKick:{frames:[26],active:6,recovery:30,damage:[20],reach:120,knock:true},hook:{frames:[20],active:6,recovery:30,damage:[18],reach:112,knock:true},bombGrab:{frames:[26],active:6,recovery:37,damage:[0],reach:68,capture:true},uppercut:{frames:[18],active:6,recovery:31,damage:[18],reach:130,knock:true,antiAir:true}},
biker:{chainLash:{frames:[24],active:7,recovery:32,damage:[16],reach:245,stun:16,blockstun:10},chainSweep:{frames:[29],active:8,recovery:38,damage:[18],reach:260,knock:true,blockstun:12,low:true},chainFist:{frames:[14],active:4,recovery:22,damage:[20],reach:78,stun:14},chainKick:{frames:[21],active:6,recovery:30,damage:[18],reach:100,knock:true},chainRise:{frames:[17],active:6,recovery:31,damage:[16],reach:160,knock:true,antiAir:true}},
cop:{carmenSpray:{frames:[20],active:1,recovery:35,damage:[0],reach:92},batonTakedown:{frames:[23],active:5,recovery:46,damage:[18],reach:N.CarmenBaton?.config.takedownReach??115,knock:true},batonCombo:{frames:[12,30,48],active:4,recovery:22,damage:[9,11,14],reach:126,stun:13},batonStrike210:{frames:[16],active:4,recovery:24,damage:[11],reach:115,stun:15},batonRise:{frames:[15],active:5,recovery:28,damage:[17],reach:130,knock:true,antiAir:true},wakeSweep:{frames:[19],active:5,recovery:30,damage:[18],reach:102,knock:true,low:true},taserGrab:{frames:[22],active:5,recovery:34,damage:[27],reach:56,capture:true},taserShot:{frames:[28],active:1,recovery:32,damage:[23],reach:430,shot:true}}
};
function state(e){return e.enemy210??={cd:{},decision:0,guardAt:0,stepAt:0,feintAt:0,retaliateAt:0,burstAt:0,burstUntil:0,deceptions:0,shots:[],misses:[],history:[],reason:null};}
function free(g,e){return e.hp>0&&!e.dormant&&!e.fleeing&&!e.alleyWaiting&&!e.entry&&!e.entering&&!e.liftEntry&&!e.down&&!e.flight&&!e.stun&&!e.shock&&!e.heldBy&&!e.hold&&!e.grappleSession119?.active&&!e.forestLock125&&!e.act&&(e.activeAt<=g.time||!g.enemies.some(v=>v!==e&&v.hp>0));}
function ready(g,e){return free(g,e)&&e.recovering<=0&&e.standingLock<=0&&e.cd<=0;}
function actionable(g,p=g.player){return g.isFree(p)&&!p.shock&&!p.jump&&!p.hold&&p.recovering<=0&&p.standingLock<=0&&p.cd<=0;}
function protectedTarget(g){const p=g.player,a=p.act,paired=a?.broxGrapple179?N.Broxton179.protected(g):a?.grapple177?N.Forest177.protected(g):a?.niko185?N.Niko185.protected(g):a?.orion205?N.Orion205.protect(g):N.Video207.session(g);return p.hp<=0||p.down||p.flight||p.heldBy||p.grappleSession119?.active||!!paired;}
function move(g,e,tx,ty,$22,dt){return N.Street209.move(g,e,tx,ty,$22,dt);}
function available(g,e,n){return g.time>=(state(e).cd[n]||0);}
function weighted($9){$9=N.Chemical214?.weights($9)||$9;const sum=$9.reduce((n,r)=>n+r[1],0);if(!sum)return null;let r=Math.random()*sum;for(const[$0,w]of $9){r-=w;if(r<0)return $0;}return $9.at(-1)[0];}
function admitted(g,e,$0,o={}){if(e.x<g.camera-35||e.x>g.camera+995){state(e).reason='outside visible fight';return false;}const a=e.act;g.enemyAct(e,$0,1,.3,{...o,enemies210:true});const yes=!!e.act&&e.act!==a;if(!yes){state(e).reason=e.denied135?.reason||'ineligible / cooldown';N.Director148.reposition(g,e,1/60);}return yes;}
function shock(g,p,$16){if(g.time<(p.shockImmune210||0)||p.shock>0)return false;p.shock=$16;p.stun=Math.max(p.stun,$16);p.shockImmune210=g.time+$16+C.shockGrace;p.shockOwner210=p.heldBy||null;p.electricRecovery210=0;g.event('taser');return true;}
function taserReady(g,e){const p=g.player;return g.time>=(g.taserReady210||0)&&g.time>=(p.shockImmune210||0)&&p.shock<=0&&!g.enemies.some(v=>v!==e&&v.hp>0&&['taserShot','taserGrab','taser'].includes(v.act?.name));}
function escapeStep(g,e,lateral=true){const s=state(e);if(!ready(g,e)||g.time<s.stepAt)return false;const $19=22*N.Forest125.scale(e)*2,dy=lateral?(e.y>g.player.y?1:-1)*$19*.60:0;if(admitted(g,e,'enemyStep210',{dx210:-e.dir*(lateral?12:32),dy210:dy})){s.stepAt=g.time+(e.type==='cop'?5:4);return true;}return false;}
function feint(g,e){const s=state(e);if(!ready(g,e)||g.time<s.feintAt||s.deceptions>=2||g.enemies.some(v=>v!==e&&/Feint210/.test(v.act?.name)))return false;if(admitted(g,e,e.type==='cop'?'taserFeint210':'chainFeint210')){s.feintAt=g.time+8+Math.random()*4;s.deceptions++;return true;}return false;}
function defense(g,e){const s=state(e),a=g.player.act,p=g.player;if(!ready(g,e)||e.guardBreak>0||!a||a===s.observed||a.t<.12||(N.NightshadeVideo493?.impact(a)??a.hitAt)>=a.total||g.time<s.guardAt||(p.x-e.x)*e.dir<0||Math.abs(p.x-e.x)>145||Math.abs(p.y-e.y)>27)return false;s.observed=a;s.guardAt=g.time+1.3;const $14=e.type==='enforcer'&&e.pressure200?.hits>=3&&g.time-e.pressure200.at<=4&&g.time>=(e.guardReady200||0);if($14||Math.random()<C.guard[e.type]){if(admitted(g,e,'guardRaise210')){s.guardUntil=g.time+8*F+.50;s.guardReason=$14?'three confirmed hits; next string':'observed frontal startup';if($14){e.pressure200=null;e.guardReady200=g.time+5;}return true;}}return false;}
function antiAir(g,e){const p=g.player,s=state(e),$0=e.type==='enforcer'?'uppercut':e.type==='cop'?'batonRise':'chainRise';if(!ready(g,e)||!available(g,e,$0)||p.jump<=.1||s.airTried===N.Audit135.init(g).airSerial||Math.abs(p.x-e.x)>(e.type==='biker'?155:125)||Math.abs(p.y-e.y)>27||protectedTarget(g,e))return false;const dx=p.x-e.x,approaching=Math.abs(dx)<85||Math.sign(p.jumpVx)===-Math.sign(dx);if(!approaching)return false;s.airThink??=g.time+(e.type==='enforcer'?0:.18);if(g.time<s.airThink)return false;if(admitted(g,e,$0,{guaranteedBruno294:e.type==='enforcer'})){s.airThink=null;s.airTried=N.Audit135.init(g).airSerial;return true;}if(e.type!=='enforcer'&&g.director148?.airPlan?.allow===false)s.airTried=N.Audit135.init(g).airSerial;s.airThink=g.time+.05;return false;}
function punish(g,e){const p=g.player,a=p.act,s=state(e),obs=N.Director148.observations(g);const missedHeavy=a&&/blitz|sword|special|charge|broxUpper|meteor|visor|spin/i.test(a.name)&&a.t>=Math.max(a.hitAt+.10,a.total-.5)&&!a.connected&&!a.hits?.size||N.NightshadeVideo493?.missedHeavy(p,a);const $39=p.blocking&&(obs.block||0)>=2;return!p.inv&&!p.wakeInv&&!p.jump&&!protectedTarget(g,e)&&(missedHeavy||$39||(obs.grab||0)>=3&&g.time-s.lastApproach<1.2);}
function ai(g,e,dt){if(!is(e)||!free(g,e))return false;const s=state(e),p=g.player;
if(N.BrunoDodgeAwareness?.respond(g,e))return true;
if(N.BrunoDodgeAwareness?.preserveFacing(g,e)){e.walk=0;return true;}
const $17=N.Audit135.init(g).airSerial;if(e.type==='enforcer'&&ready(g,e)&&p.jump>.1&&Math.abs(p.x-e.x)<125&&(Math.abs(p.x-e.x)<85||Math.sign(p.jumpVx)===-Math.sign(p.x-e.x))&&Math.abs(p.y-e.y)<27&&s.airTried!==$17&&available(g,e,'uppercut')){if(antiAir(g,e))return true;if(s.airTried!==$17){e.walk=0;return true;}}
if(e.type==='cop'&&antiAir(g,e))return true;if(g.directorCaller148?.enemy!==e&&N.Director148.beforeAI(g,e,dt))return true;
if(e.recovering>0||e.standingLock>0){e.walk=0;return true;}if(protectedTarget(g)||p.shock>0||p.electricRecovery210<C.wakeOpportunity&&p.shockImmune210>g.time){e.walk=0;s.reason='target protected / electrical recovery opportunity';return true;}
if(e.pressure200&&g.time-e.pressure200.at>4)e.pressure200=null;
const dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx);e.dir=Math.sign(dx)||e.dir;if(e.guarding>0){e.walk=0;return true;}
if(N.FrankieAI?.is(e))return N.FrankieAI.ai(g,e,p,s,dt);
if(antiAir(g,e)||defense(g,e))return true;
if(e.type==='cop'&&(e.wake210||e.wakeSweepReadyAt!==undefined)&&!e.wakeSweepUsed&&d<102&&Math.abs(dy)<25&&g.time>=(e.wakeSweepReadyAt??0)&&ready(g,e)&&wakeAllowed(g,e)&&g.time>=s.decision){e.wakeSweepUsed=true;s.decision=g.time+.3;if(d<102&&Math.abs(dy)<25&&wakeAllowed(g,e)&&Math.random()<.225){admitted(g,e,'wakeSweep',{postStand210:10*F});return true;}}
if(e.type==='cop'&&(!N.CarmenBaton?.is(e)||N.CarmenTaser.misses(g,s)<2)&&s.rangeReposition306>g.time&&ready(g,e)&&d<200&&Math.abs(dy)<24){move(g,e,p.x-e.dir*205,p.y,85,dt);s.reason='creating a legal taser firing distance';return true;}if(!ready(g,e)){move(g,e,p.x-e.dir*(e.type==='biker'?185:80),p.y,e.type==='enforcer'?38:50,dt);return true;}
if(e.type==='enforcer'&&(e.counterAfterGuard200||e.blockCount>=3)&&g.time>=s.retaliateAt&&d<112&&Math.abs(dy)<26){if(N.NightshadeVideo493&& !N.NightshadeVideo493.counterDecision(g,e)){N.NightshadeVideo493.finishCounter(g,e,'declined');e.counterAfterGuard200=false;e.blockCount=0;s.retaliateAt=g.time+6;return true;}if(admitted(g,e,'hook',{counter:true,armor:true})){N.NightshadeVideo493?.finishCounter(g,e,'started');e.counterAfterGuard200=false;e.blockCount=0;s.retaliateAt=g.time+6;}return true;}
if(g.time>=s.decision&&Math.abs(dy)<24){s.decision=g.time+.4;let n;
if(e.type==='enforcer'&&d<112){const $9=[['oneTwo',available(g,e,'oneTwo')?50:0],['frontKick',20],['bombGrab',d<68&&available(g,e,'bombGrab')&&punish(g,e)?20:0],['enemyStep210',10]];s.eligible=$9.filter(r=>r[1]>0);n=weighted($9);}
if(e.type==='biker'){if(d<80)n=weighted([['chainFist',40],['chainKick',35],['enemyStep210',25]]);else if(d<245){const stationary=!p.walk&&!p.running,$20=p.blocking,$34=$20||stationary?55:35;n=weighted([['chainLash',available(g,e,'chainLash')?100-$34:0],['chainSweep',available(g,e,'chainSweep')?$34:0]]);if(s.deceptions<2&&g.time>=s.feintAt&&Math.random()<(p.type==='niko'?.22:.12)&&feint(g,e))return true;}}
if(N.CarmenBaton?.is(e)){n=N.CarmenBaton.choose(g,e,p,s,d,available,taserReady);}
else if(e.type==='cop'){s.misses=s.misses.filter(v=>g.time-v.at<12);s.adapt=s.misses.filter(v=>Math.abs(v.distance-d)<80).length>=2;const q=N.Director148.observations(g);if(g.time>=s.burstAt&&!s.adapt&&d<180&&Math.random()<.16){s.burstAt=g.time+10+Math.random()*2;s.burstUntil=g.time+2;}
const history=s.history.slice(-4).map(q=>q.attack),dueClose=d<56&&available(g,e,'taserGrab')&&taserReady(g,e)&&history.length>=2&&!history.slice(-2).includes('taserGrab'),dueShot=d>=120&&d<430&&available(g,e,'taserShot')&&taserReady(g,e)&&!N.Director148.shotBlocked(g,e)&&history.length>=2&&!history.includes('taserShot');if(dueClose)n='taserGrab';else if(dueShot)n='taserShot';else if(d<120)n=weighted([['batonCombo',55],['taserGrab',d<56&&available(g,e,'taserGrab')&&taserReady(g,e)?(p.blocking||p.act?.t>p.act?.hitAt?35:20):0],['batonStrike210',15],['enemyStep210',10]]);
else if(d<430){n=weighted([['taserShot',available(g,e,'taserShot')&&taserReady(g,e)&&!N.Director148.shotBlocked(g,e)?(s.adapt?10:35):0],['copDash',s.adapt||g.time<s.burstUntil?60:35],['taserFeint210',g.time>=s.feintAt&&s.deceptions<2?15:0],['enemyStep210',15]]);}}
if(n){if(n==='enemyStep210')escapeStep(g,e,e.type!=='enforcer');else if(/Feint210/.test(n))feint(g,e);else{const $21=['chainLash','chainSweep','taserShot'].includes(n)&&Math.random()<.16?(e.type==='cop'?8+Math.floor(Math.random()*7):6+Math.floor(Math.random()*7))*F:0;admitted(g,e,n,{delay210:$21});}return true;}}
const engaged=g.enemies.some(v=>v!==e&&v.act&&Math.abs(v.x-p.x)<170);if(g.time>=(s.positionAt||0)){s.positionAt=g.time+.5+Math.random()*.3;s.flank=e.type==='biker'&&engaged&&Math.random()<.35;s.lastApproach=g.time;}
const carmenClose=N.CarmenBaton?.is(e)&&N.CarmenTaser.misses(g,s)>=2;const desired=N.CarmenBaton?.is(e)?(carmenClose||d<N.CarmenBaton.config.taserMin?82:235):e.type==='biker'?190:e.type==='cop'?(available(g,e,'taserGrab')&&taserReady(g,e)&&s.history.slice(-2).length===2&&!s.history.slice(-2).some(q=>q.attack==='taserGrab')?42:82):65;let ty=p.y;if(s.flank)ty=$3(p.y+(e.id%2?25:-25),g.groundBounds.min,g.groundBounds.max);const $22=e.type==='enforcer'?63:e.type==='biker'?68:carmenClose?128:105;move(g,e,p.x-e.dir*desired,ty,$22,dt);s.reason=d>430?'approach':'position / eligible move cooldown';return true;}
const act=P.enemyAct;P.enemyAct=function(e,$0,$13,hit,o={}){if(!is(e))return act.call(this,e,$0,$13,hit,o);const s=state(e),def=D[e.type]?.[$0];if(!def&&!['guardRaise210','enemyStep210','chainFeint210','taserFeint210','copDash'].includes($0))return act.call(this,e,$0,$13,hit,o);
if(!ready(this,e)||!available(this,e,$0)||protectedTarget(this,e))return false;if(['taserShot','taserGrab'].includes($0)&&!taserReady(this,e))return false;if($0==='wakeSweep'&&!wakeAllowed(this,e))return false;
if($0==='carmenSpray'&&(!N.CarmenBaton?.is(e)||!N.CarmenBaton.canSpray(this,e,this.player)))return false;
const carmen=N.CarmenBaton?.is(e)&&N.CarmenBaton.moves[$0];
if(N.CarmenBaton?.is(e)&&['batonStrike210','taserGrab'].includes($0))return false;
if(carmen&&!N.CarmenBaton.baton(e))return false;
if(carmen&&$0==='batonTakedown'&&(Math.abs(this.player.x-e.x)>N.CarmenBaton.config.takedownReach||
   Math.abs(this.player.y-e.y)>=N.CarmenBaton.config.lane||this.player.jump))return false;
const frankie=e.type==='biker'&&N.FrankieFrames?.timings[$0];
const carmenProbe=N.CarmenBaton?.is(e)&&$0==='taserShot';
const probe=carmenProbe?N.CarmenTaser.config:null;
const $21=frankie||carmenProbe?0:(o.delay210||0)+(o.postStand210||0);
const $12=carmenProbe?[probe.releaseFrame/60]:carmen?carmen.windows.map(([at])=>at/60):frankie?(frankie.active?[frankie.startup/60]:[99]):def?def.frames.map(t=>t*F+$21):[99];
const $1=carmen?(carmen.windows.at(-1)[1]-carmen.windows.at(-1)[0])/60:frankie?frankie.active/60:(def?.active||1)*F;
const frankieTail=frankie?(frankie.startup+frankie.active)/60:null;
const carmenTail=carmen?carmen.windows.at(-1)[1]/60:null;
const $23=carmenProbe?(probe.releaseFrame+probe.recoveryFrames)/60:carmen?carmenTail+carmen.missRecovery/60:frankie?frankieTail+frankie.missRecovery/60:def?$12.at(-1)+$1+def.recovery*F:$0==='guardRaise210'?8*F:$0==='copDash'?10*F+.43+12*F:$0==='enemyStep210'?.40:$0==='taserFeint210'?.35:.52;
const opts={...o,enemies210:true,times210:$12,times:$12,damage:def?.damage[0]||0,reach:def?.reach||0,active:$1,knock:!!def?.knock,antiAir:!!def?.antiAir,definition210:def,dir210:e.dir,plane210:e.y,fromX210:e.x,fromY210:e.y,contacts210:new Set(),attempted210:new Set(),recoveryStart210:carmenTail??frankieTail??(def?$12.at(-1)+$1:$23),delay210:$21,carmenProbe,frankieTiming:frankie||null,carmenTiming:carmen||null};
const $25=e.act,r=act.call(this,e,$0,$23,$12[0],opts);if(e.act&&e.act!==$25&&e.act.enemies210){const a=e.act;if($0==='carmenSpray')s.cd.carmenSpray=this.time+N.CarmenBaton.config.sprayCooldown;if(carmen&&$0==='batonTakedown')s.cd.batonTakedown=this.time+N.CarmenBaton.config.takedownCooldown;a.dir210=e.dir;if(e.type==='enforcer'&&$0==='uppercut'){s.cd.uppercut=this.time+5;e.antiAirCd=5;e.antiAirReady147=this.time+5;}s.history.push({at:this.time,attack:$0});if(s.history.length>80)s.history.shift();s.deceptions=/Feint/.test($0)?s.deceptions:0;s.reason=null;if(['taserShot','taserGrab'].includes($0)){this.taserReady210=this.time+C.taserLock;if(!carmenProbe)s.cd[$0]=this.time+$23+C.cooldowns[$0];}if($0==='copDash')s.cd[$0]=this.time+$23+2;}
return r;};
function targetBox(g,p){const b=N.Combat134.box(p,g),$15=p.jump>0?Math.sin($3(p.jump/.72,0,1)*Math.PI)*(p.jumpApex||104):0;return{...b,top:b.top-$15,bottom:b.bottom-$15};}
function geometry(g,e,a){const S=N.Forest125.scale(e),d=a.dir210,n=a.name,low=a.definition210?.low,aa=a.antiAir;let A,B;const y=e.y;if(['chainLash','chainSweep','chainRise'].includes(n)){A={x:e.x+d*(aa?20:62)*S,y:y-82*S};B={x:e.x+d*(a.reach||80),y:y-(low?18:aa?150:82)*S};}else{A={x:e.x+d*20*S,y:y-(low?35:aa?90:90)*S};B={x:e.x+d*(a.reach||90),y:y-(low?20:aa?152:90)*S};if(a.frankieTiming&&n==='chainKick'){A.y=y-75*S;B.y=y-75*S;}if(a.carmenTiming&&n==='batonTakedown'){A.y=y-75*S;B.y=y-48*S;}}return{A,B,plane:a.plane210};}
function contact(g,e,a,i){const p=g.player,def=a.definition210,dx=(p.x-e.x)*a.dir210;if(protectedTarget(g,e)||p.hp<=0||p.down||p.heldBy||Math.abs(p.y-a.plane210)>=26||dx<(a.carmenTiming?0:-12)||dx>a.reach||p.jump>0&&!a.antiAir&&!def.low)return false;if(a.name==='wakeSweep'&&!wakeAllowed(g,e))return false;
const q=geometry(g,e,a);a.hitbox210=q;const box=targetBox(g,p);
if(def.low){box.bottom=p.y-(p.jump>0?Math.sin($3(p.jump/.72,0,1)*Math.PI)*(p.jumpApex||104):0);box.top=box.bottom-60;}if(!N.DragonTail121.contact(q.A,q.B,box))return false;
if(def.capture){if(p.inv>0||p.wakeInv>0||p.jump||p.hold||p.grappleSession119?.active)return false;
g.unlink(p);p.attackGesture=null;p.attackCanceled=true;p.act=null;p.blocking=false;p.heldBy=e;p.escape=0;e.hold={victim:p,age:0,strikes:0,instant:true};g.focusEnemy(e);if(e.type==='enforcer'){g.start(e,'powerBomb',1.05,.70,{damage:31,enemies210:true,dir210:a.dir210});e.act.pair.startOffset=(p.x-e.x)*a.dir210;state(e).cd.bombGrab=g.time+8;g.event('powerBomb');}else{g.start(e,'taser',.68,.24,{damage:27,enemies210:true,dir210:a.dir210,plane210:e.y});g.event('grab');}return true;}
if(g.catchPunch(e,a))return true;if(i>0&&a.linked210&&!p.blocking&&!p.act&&!p.wakeInv&&N.Audit135.canLink(g,e,a))p.inv=0;const hp=p.hp,beforeImpact=p.x,eventStart=g.events.length;let $8=p.blocking&&(e.x-p.x)*p.dir>=0;
const $18=Math.ceil(16*1.7)+6,$10=a.name==='chainSweep'?Math.ceil($18*1.25):a.name==='chainLash'?$18:undefined;const $11=g.damage(p,def.damage[i]??def.damage[0],a.dir210,!!def.knock||!!def.knockLast&&i===def.frames.length-1,{attacker:e,guardCost210:$10});if(a.carmenTiming){if(!$11)return false;$8=g.events.slice(eventStart).some(event=>event.type==='block');if(!$8&&p.hp<hp)a.carmenOutcome='hit';else if($8&&a.carmenOutcome!=='hit')a.carmenOutcome='blocked';}
if(a.frankieTiming){if(!$11)return false;$8=g.events.slice(eventStart).some(event=>event.type==='block');a.frankieOutcome=$8?'blocked':p.hp<hp?'hit':'miss';if(a.name==='chainKick'&&a.frankieOutcome==='hit'&&N.FrankieAI?.is(e))N.FrankieAI.kickLanding(g,e,p,a.dir210,beforeImpact);}if($11||$8){a.linked210=$11&&p.hp<hp&&!$8&&!p.down;a.blocked210=$8;if(!p.down&&$11){p.stun=Math.max(p.stun,($8?def.blockstun||10:def.stun||17)*F);}if($11&&!$8&&a.name==='oneTwo'&&i<a.times210.length-1)p.stun=Math.max(p.stun,a.times210[i+1]-a.t+a.active+2/60);g.event('swing');if($11&&!p.down){const $26=a.name==='chainLash'?12:a.name==='chainFist'?7:0;p.x=$3(p.x+a.dir210*$26,g.bounds.min,g.bounds.max);}return true;}return false;}
const hit=P.enemyHit;P.enemyHit=function(e,a){if(!a.enemies210||!is(e))return hit.call(this,e,a);if(a.definition210&&!a.definition210.shot)return;if(a.name==='taser'){const p=this.player;if(p.heldBy!==e)return;this.release(e);p.inv=0;if(this.damage(p,27,a.dir210,false,{attacker:e,grab:true,force:true})){shock(this,p,.8);p.inv=Math.max(p.inv,.20);}return;}
if(a.name==='taserShot'){
 const target=this.player,s=state(e);
 if(a.carmenProbe&&!N.CarmenBaton.clearPath(this,e,target))return;
 const existing=new Set(this.projectiles);
 hit.call(this,e,a);
 for(const k of this.projectiles)if(!existing.has(k)&&k.owner===e&&k.kind==='taserProbe'){
  k.enemies210=true;k.carmenProbe=a.carmenProbe;
  k.x=N.Taser206.muzzle(this,e,k.dir).x;
  if(a.carmenProbe)s.cd.taserShot=this.time+N.CarmenTaser.config.cooldown;
  s.shots.push({projectile:k,target,distance:Math.abs(target.x-e.x),at:this.time});
 }
 return;
}if(['powerBomb'].includes(a.name))return hit.call(this,e,a);};
const $29=P.advanceHeroAction;P.advanceHeroAction=function(e,a,dt){if(!is(e)||!a.enemies210)return $29.call(this,e,a,dt);const s=state(e);e.dir=a.dir210||e.dir;
if(a.name==='powerBomb'){$29.call(this,e,a,dt);grip(this,e,a);return;}if(a.name==='taser'){const p=e.hold?.victim;if(p){const target=e.x+e.dir*42;p.x+=$3(target-p.x,-120*dt,120*dt);p.y=e.y;}return;}
e.y=a.plane210;e.walk=0;if(e.type==='enforcer'&&a.name==='oneTwo'&&a.linked210&&!this.player.down){const dx=this.player.x-e.x-a.dir210*70;e.x=$3(e.x+$3(dx,-90*dt,90*dt),this.bounds.min,this.bounds.max);}if(a.name==='guardRaise210')return;
if(a.name==='enemyStep210'||a.name==='copDash'){const $32=a.name==='copDash',$7=$32?10*F:0,$5=$32?.43:a.total,u=$3((a.t-$7)/$5,0,1),ease=u*u*(3-2*u),$6=$32?Math.min(120,Math.max(0,Math.abs(this.player.x-a.fromX210)-80)):0,tx=a.fromX210+($32?a.dir210*$6:a.dx210||0)*ease,ty=a.fromY210+(a.dy210||0)*ease;const $40=Math.hypot(tx-e.x,ty-e.y);e.x=$3(tx,this.bounds.min,this.bounds.max);e.y=$3(ty,this.groundBounds.min,this.groundBounds.max);this.resolveFurniture(e,dt);e.walk=$40>.001?1:0;e.walkPhase=((e.walkPhase||0)+$40/102)%1;return;}
const def=a.definition210;
if(a.carmenProbe&&Math.abs(a.t-a.hitAt)<1e-9)a.t=a.hitAt;
if(a.carmenTiming){
 const d=a.carmenTiming,frame=a.t*60+1e-7;
 const next=d.windows.findIndex(([,end])=>frame<end);
 if(next>=0){
  const [at,end]=d.windows[next];
  a.active=(end-at)/60;
  a.hitAt=at/60;
  a.strike=next;
  a.damage=def.damage[next];
  if(frame>=at&&!a.contacts210.has(next)&&N.CarmenBaton.baton(e)&&
    (!a.antiAir||this.player.jump>0)&&contact(this,e,a,next))a.contacts210.add(next);
 }
 if(e.act===a&&!a.carmenResolved&&frame>=d.windows.at(-1)[1]){
  a.carmenResolved=true;
  a.carmenOutcome??='miss';
  a.total=a.recoveryStart210+(a.carmenOutcome==='hit'?d.hitRecovery:d.missRecovery)/60;
  delete a.hitbox210;
  this.event('carmenBatonRecovery',{enemy:e.id,move:a.name,outcome:a.carmenOutcome});
 }
 if(e.act===a&&a.t+1e-9>=a.total&&a.t<a.total)a.t=a.total;
 return;
}
if(a.name==='carmenSpray'){N.CarmenBaton.spray(this,e,a);return;}
if(a.frankieTiming&&a.t<a.total&&a.t+1e-9>=a.total)a.t=a.total;
if(a.frankieTiming&&def){
 const active=a.t+1e-9>=a.hitAt&&a.t+1e-9<a.recoveryStart210;
 if(active&&(!a.antiAir||this.player.jump>0)&&!a.contacts210.size&&contact(this,e,a,0))a.contacts210.add(0);
 if(e.act===a&&!a.frankieResolved&&a.t+1e-9>=a.recoveryStart210){
  const outcome=a.frankieOutcome??'miss',d=a.frankieTiming;
  a.frankieResolved=true;
  a.frankieOutcome=outcome;
  a.total=a.recoveryStart210+(outcome==='hit'?d.hitRecovery:d.missRecovery)/60;
  delete a.hitbox210;
  this.event('frankieRecovery',{enemy:e.id,move:a.name,outcome});
 }
 return;
}
if(def?.shot&&a.t>=a.hitAt-.1&&!a.cue210){a.cue210=true;this.event('taserAim210');}if(!def||def.shot)return;const $37=a.times210.findIndex(t=>a.t<t+a.active);if($37>=0){a.hitAt=a.times210[$37];a.damage=def.damage[$37]??def.damage[0];}for(let i=0;i<a.times210.length;i++){const t=a.times210[i];if(a.t>=t-.1){a.strike=i;a.stage102=i;}if(a.t<t||a.t>=t+a.active||a.contacts210.has(i)||a.attempted210.has(i))continue;if(i>0&&!a.contacts210.has(0))continue;const yes=contact(this,e,a,i);if(e.act!==a)return;if(yes)a.contacts210.add(i);if(a.t+dt>=t+a.active)a.attempted210.add(i);}
if(a.times210.length>1&&a.t>=a.times210[0]+a.active&&!a.contacts210.has(0)&&!a.openerMiss210){a.openerMiss210=true;a.total=a.times210[0]+a.active+def.recovery*F;a.recoveryStart210=a.times210[0]+a.active;}
};
function grip(g,e,a){const p=e.hold?.victim,pv=p?.pairVisual;if(!p||!pv||!a.pair)return;const u=$3(a.t/a.hitAt,0,1),S=N.Forest125.scale(e),V=N.Forest125.scale(p),ease=v=>{v=$3(v,0,1);return v*v*(3-2*v)},$43=ease(u/.18),$15=ease((u-.18)/.40),$27=ease((u-.72)/.28),$44=a.pair.startOffset/S,$30=($44+(45-$44)*$43)*(1-$15)+8*$15,$31=(-78*V/S+(-94+78*V/S)*$43)*(1-$15)-138*$15,hx=$30+(62-$30)*$27,hy=$31+(-25-$31)*$27,$24=e.dir*Math.PI*.5*$27,$35=(a.pair.pivot-78)*V;
a.grip210={x:hx,y:hy,drop:$27};pv.cx=e.x+e.dir*hx*S+Math.sin($24*e.dir)*$35*e.dir;pv.cy=e.y+hy*S-Math.cos($24*e.dir)*$35;pv.angle=$24;pv.sourceDir=e.dir;pv.contact210=true;p.x=pv.cx;p.y=e.y;}
const finish=P.finishHeroAction;P.finishHeroAction=function(e,a){const r=finish.call(this,e,a);if(is(e)&&a.enemies210){const s=state(e);if(C.cooldowns[a.name]&&!a.carmenProbe)s.cd[a.name]=Math.max(s.cd[a.name]||0,this.time+C.cooldowns[a.name]);if(a.name==='guardRaise210'){e.guarding=.50;s.guardUntil=this.time+.50;}if(a.name==='chainFeint210'&&!N.FrankieAI?.is(e))s.feintAt=this.time+8+Math.random()*4;if(a.name==='batonCombo'){s.repositionUntil=this.time+.35;if(s.history.slice(-3).length===3&&!s.history.slice(-3).some(q=>q.attack==='taserShot'))s.rangeReposition306=this.time+1.8;}e.walk=0;}return r;};
const $41=N.Audit135.strongArmor;N.Audit135.strongArmor=function(e){if(!is(e))return $41(e);if(e.type!=='enforcer')return false;if(e.wakeArmor>0)return true;const a=e.act;if(!a)return false;if(a.name==='powerBomb'&&e.hold)return true;if(!a.enemies210)return false;const t=a.t;if(t>=a.recoveryStart210)return false;if(a.name==='oneTwo')return a.times210.slice(1).some(v=>t>=v-.08&&t<v+a.active);return['frontKick','uppercut','hook'].includes(a.name)&&t>=a.hitAt-.08&&t<a.hitAt+a.active;};
function armored(e){return e.type==='biker'&&!N.FrankieAI?.is(e)&&e.act?.enemies210&&e.act.name==='chainKick'&&e.act.t>=e.act.hitAt-.06&&e.act.t<e.act.hitAt+e.act.active||e.type==='enforcer'&&N.Audit135.strongArmor(e);}
const $2=P.damage;P.damage=function(e,amount,dir,$4,o={}){const a=e.act,$36=is(e)&&armored(e)&&!o.weaponArmor249&&!o.force&&!o.grab&&!o.flight,was=e.hp;const r=$2.call(this,e,amount,dir,$4,$36&&e.type==='biker'?{...o,hypeArmor:true}:o);if(r&&e.hp<was&&e.hp>0&&$36&&e.act===a){state(e).armorDamage=(state(e).armorDamage||0)+was-e.hp;this.effects.push({kind:'armorSpark210',x:e.x,y:e.y-92*N.Forest125.scale(e),life:.14});this.event('armorImpact210');}return r;};
function wakeAllowed(g,e){const q=e.wake210;if(!q||!q.owner)return true;return!e.down&&!e.flight&&!e.heldBy&&!e.grappleSession119?.active&&!q.owner.act&&q.opportunity>=C.wakeOpportunity;}
const $7=P.start;P.start=function(e,$0,...args){const r=$7.call(this,e,$0,...args),a=e.act;if(e===this.player&&a){const v=a.victim||a.pair?.victim||e.hold?.victim;if(v&&(a.grappleSession119||a.pair||a.grapple177||a.broxGrapple179||a.niko185||a.orion205))v.wake210={owner:e,action:a,opportunity:0};}return r;};
const kd=P.knockDown;P.knockDown=function(e,dir,$5=1.45,...args){if(e!==this.player){const s=e.grappleSession119,a=this.player.act,$42=s?.attacker===this.player||a?.victim===e||this.player.hold?.victim===e;if($42)e.wake210={owner:this.player,action:s?.action||a,opportunity:0};if(e.type==='cop'){const heavy=/slam|power|buster|ascension|electric/i.test(a?.name||''),minimum=$42?(heavy?1.10:.85):.55;$5=Math.max($5,minimum+.35);}}return kd.call(this,e,dir,$5,...args);};
const $38=P.tick;P.tick=function(dt,input={}){const $33=Math.min(dt,.04),beforeTime=this.time;for(const e of this.enemies){if(!is(e))continue;const s=state(e);if(e.type==='enforcer'&&e.wakeArmor>0){e.inv=0;e.wakeInv=0;}if(e.type==='cop'&&e.down)e.inv=0;if(e.type==='cop'&&s.repositionUntil>this.time&&free(this,e)&&e.cd>0)move(this,e,e.x-e.dir*24,e.y,55,$33);}
for(const k of this.projectiles){if(!k.enemies210||k.life<=0)continue;const end=k.x+k.dir*k.speed*$33;for(const q of this.props||[]){if(!q.solid||q.hp<=0&&!q.routeCar197||Math.abs(k.y-q.y)>24)continue;const height=q.height205||(q.routeCar197?160:q.kind==='table'?60:70),$19=q.width205||(q.routeCar197?375:q.kind==='table'?80:44);const z=k.carmenProbe?N.CarmenTaser.probeHeight(this,k,q.x-k.dir*$19/2):k.z206;if(z>height)continue;if(Math.max(k.x,end)>=q.x-$19/2&&Math.min(k.x,end)<=q.x+$19/2){k.life=0;k.blocked210=true;break;}}}this.projectiles=this.projectiles.filter(k=>k.life>0);
const r=$38.call(this,dt,input);if(this.time===beforeTime)return r;const p=this.player;if(p.shockImmune210>this.time&&p.shock<=0&&actionable(this))p.electricRecovery210=Math.min(C.wakeOpportunity,(p.electricRecovery210||0)+$33);
for(const e of this.enemies){if(e.wake210){const q=e.wake210;if(e.down||e.flight||e.grappleSession119?.active||q.owner.act===q.action)q.opportunity=0;else if(actionable(this,q.owner))q.opportunity+=$33;}
if(!is(e))continue;const s=state(e);if(N.CarmenBaton?.is(e))N.CarmenBaton.observe(this,e,s);if(e.type==='cop'&&!e.down&&!e.flight&&e.wakeInv>0)e.wakeInv=0;
for(const row of s.shots){const k=row.projectile;if(k.life>0&&this.projectiles.includes(k))continue;if(k.carmenProbe)N.CarmenTaser.resolve(this,s,row);else if(!k.blocked210&&!k.hits.size&&p.hp>0&&!p.down&&!p.heldBy)s.misses.push({at:this.time,distance:row.distance});row.done=true;}s.shots=s.shots.filter(v=>!v.done);
}return r;};
function debug(g){return g.enemies.filter(is).map(e=>{const s=state(e),a=e.act;return{id:e.id,type:e.type,hp:e.hp,action:a?.name,frame:(a?.t||0)*60,timeline:a?.times210,active:a?.active,recovery:a?.recoveryStart210,hitbox:a?.hitbox210,contacts:a?.contacts210?[...a.contacts210]:[],missedOpener:a?.openerMiss210,armor:!!armored(e),armorTier:!armored(e)?'none':e.wakeArmor>0?'wake':e.act?.name==='powerBomb'?'committed capture':e.act?.name==='oneTwo'&&e.act.t>=e.act.times210[2]-.08?'heavy':'light',armorDamage:s.armorDamage||0,armorWindows:e.type==='cop'?[]:a?.times210?.map((t,i)=>({start:t-.08,end:t+a.active,tier:a.name==='oneTwo'?(i===0?'none':i===1?'light':'heavy'):'light'})),eligibleWeights:s.eligible,antiMashHits:e.pressure200?.hits||0,antiMashReady:e.guardReady200,retaliationReady:s.retaliateAt,wakeArmor:e.wakeArmor,guard:e.guarding,cooldowns:s.cd,adapted:s.adapt,avoidedShots:s.misses.length,deceptions:s.deceptions,wakeOpportunity:e.wake210?.opportunity,denied:s.reason,history:s.history};});}
const $28=N.Audit135.report;N.Audit135.report=function(g){return{...$28(g),enemies210:debug(g)};};N.Enemies210={is,controls,config:C,definitions:D,state,free,ready,actionable,ai,shock,taserReady,geometry,contact,armored,wakeAllowed,grip,debug,weighted};
})(typeof window!=='undefined'?window:globalThis);
