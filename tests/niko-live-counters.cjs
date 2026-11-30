'use strict';
const assert=require('node:assert/strict');
const {N}=require('./broxton497-runtime.cjs')();

function setup(dir=1, options={}){
 const g=new N.Brawler();
 g.selectHero('niko');
 Object.assign(g,{playing:true,difficulty:'normal',downtown345:true,pending:[],items:[],props:[],enemies:[],encounters222Enabled:false});
 g.ai=g.reinforce=g.reinforceFinancial=()=>{};
 let camera=120;
 Object.defineProperty(g,'camera',{get:()=>camera,set(){}});
 const p=g.player;
 const x=options.edge?dir===1?g.combatBounds.max-38:g.combatBounds.min+38:480;
 if(options.edge)camera=Math.max(0,x-480);
 Object.assign(p,{x,y:475,dir,inv:0,cd:0,defense:100,maxDefense:100});
 const target=N.actor(options.type||'thug',x+dir*(options.edge?32:66),475);
 Object.assign(target,{dir:-dir,hp:options.hp??100,maxHp:100,inv:0,wakeInv:0,wakeArmor:0,standingLock:0,weapon:null,dormant:false});
 g.enemies.push(target);
 g.nikoRandom185={next:()=>0};
 const step=(n=1,input={})=>{for(let i=0;i<n;i++)g.tick(1/60,input);};
 function capture(input={},kind='hook'){
  g.enemyAct(target,kind,.8,.2,{damage:12,reach:105});
  if(options.edge&&!target.act)target.act={name:kind,damage:12,reach:105};
  assert.ok(g.command('counter',input));
  assert.ok(g.catchPunch(target,target.act),JSON.stringify({options,dir,x:p.x,tx:target.x,action:target.act?.name,bounds:g.combatBounds,mode:g.counterDebug248}));
  assert.equal(p.act.name,'counterHold248');
 }
 function confirm(input={}){
  g.attackInput(true,input);
  g.attackInput(false,{});
  for(let i=0;p.act?.name==='counterHold248'&&i<30;i++)step();
  assert.equal(p.act?.name,'counterMove248');
  return p.act;
 }
 return {g,p,target,step,capture,confirm};
}

for(const dir of [1,-1]){
 const forward=dir===1?{right:true}:{left:true};
 {
  const {g,p,target,step,capture,confirm}=setup(dir);
  capture(forward);step(12);
  assert.equal(p.act.name,'counterHold248','Niko waits for confirmation');
  const move=confirm();
  assert.equal(move.definition248.nikoSnap,true);
  step(23);assert.equal(target.hp,100);
  step();assert.equal(target.hp,80);
  assert.equal(target.injuries185.arm.until>g.time,true);
  assert.equal(g.events.filter(entry=>entry.type==='nikoArmSnap').length,1);
  step(20);assert.equal(target.hp,40);
  step(12);assert.ok(target.down);assert.equal(target.heldBy,null);
  step(30);assert.equal(p.hold,null);
 }
 for(const options of [{},{edge:true},{hp:12}]){
  const {g,p,target,step,capture,confirm}=setup(dir,options);
  capture();
  const move=confirm();
  assert.equal(move.definition248.nikoForward,true);
  step(17);assert.equal(target.hp,options.hp??100);
  step();assert.equal(target.hp,options.hp?1:84);
  step(15);assert.equal(target.hp,options.hp?1:68);
  const beforeStep=p.x;
  step(17);assert.equal(target.hp,options.hp?0:40);
  assert.ok((p.x-beforeStep)*dir>=26);
  assert.ok(target.down);
  assert.equal(target.heldBy,null);
  assert.equal(target.pairVisual,null);
  assert.ok(target.fallTo>=g.combatBounds.min&&target.fallTo<=g.combatBounds.max);
  step(30);assert.equal(p.hold,null);assert.equal(p.act,null);
 }
}
{
 const {p,target,step,capture}=setup();
 capture({right:true});step(121);
 assert.equal(p.act,null);assert.equal(target.heldBy,null);assert.equal(target.hp,100);
}
console.log('Niko punch counters passed in both facings, at walls, against lethal hits and on unconfirmed capture timeout');

for(const dir of [1,-1]){
 for(const options of [{},{edge:true},{hp:12},{type:'cop'}]){
  const {g,p,target,step,capture,confirm}=setup(dir,options);
  capture({},'frontKick');
  const move=confirm(dir===1?{right:true}:{left:true});
  assert.equal(move.definition248.nikoKick,true);
  assert.equal(target.heldBy,p);
  step(15);
  assert.equal(target.hp,options.hp??100);
  step();
  assert.equal(target.hp,options.hp?1:76);
  step(17);
  assert.equal(move.phase248,'overhead hold');
  assert.equal(N.Counter248.nikoKickPose(24),5,'corrected 5A lead-in');
  assert.equal(N.Counter248.nikoKickPose(33),6,'overhead hold');
  step(14);
  assert.equal(move.phase248,'downswing');
  assert.equal(target.heldBy,p);
  assert.equal(g.events.filter(entry=>entry.type==='nikoKneeSlam').length,0);
  step(2);
  assert.equal(move.phase248,'impact');
  assert.equal(target.hp,options.hp?1:42);
  assert.ok(target.injuries185.leg.until>g.time);
  assert.equal(g.events.filter(entry=>entry.type==='nikoKneeSlam').length,1);
  step(6);
  assert.ok(target.down);
  assert.equal(target.hp,options.hp?0:42);
  assert.equal(target.heldBy,null);
  assert.equal(target.pairVisual,null);
  assert.equal(p.hold,null);
  assert.ok(target.x>=g.combatBounds.min&&target.x<=g.combatBounds.max);
  assert.equal(N.Counter248.nikoKickPose(55),9,'release and knee clutch');
  assert.equal(N.Counter248.nikoKickPose(69),10,'roll and guard');
  step(30);
  assert.equal(p.act,null);
 }
 const toward=dir===1?{right:true}:{left:true};
 const away=dir===1?{left:true}:{right:true};
 for(const input of [away,{up:true},{down:true},{left:true,right:true}]){
  const {capture,confirm}=setup(dir);
  capture(toward,'frontKick');
  assert.equal(confirm(input).definition248.label,'LEG CATCH / KNEE ELBOW / THROW');
 }
 {
  const {p,step,capture,confirm}=setup(dir);
  capture({},'frontKick');
  step(12);
  assert.equal(p.act.name,'counterHold248');
  assert.equal(confirm(toward).definition248.nikoKick,true);
 }
 {
  const {p,step,capture,confirm}=setup(dir);
  capture(away,'frontKick');
  assert.equal(confirm(toward).definition248.nikoKick,true,'direction at capture is irrelevant');
  step(90);
  assert.equal(p.act,null);
 }
 {
  const {g,p,step,capture}=setup(dir);
  capture({},'frontKick');
  const input={...toward};
  g.attackInput(true,input);
  g.attackInput(false,{});
  Object.assign(input,away);
  step(13,input);
  assert.equal(p.act?.definition248.nikoKick,true,'queued follow-up uses direction at the Attack press');
 }
}
{
 const {g,p,target,step,capture,confirm}=setup();
 capture({},'frontKick');
 confirm({right:true});
 step(8);
 p.act=null;
 step();
 assert.equal(p.hold,null);
 assert.equal(target.heldBy,null);
 assert.equal(target.pairVisual,null);
 assert.equal(target.hp,100);
 assert.equal(g.events.filter(entry=>entry.type==='nikoKneeSlam').length,0);
}
console.log('Niko forward kick follow-up passed timing, both facings, walls, lethal settlement, distinct target, directional routing and cancellation');

for(const dir of [1,-1]){
 for(const hz of [30,60,120]){
  for(const options of [{},{edge:true},{hp:12},{type:'cop'}]){
   const {g,p,target,capture,confirm}=setup(dir,options);
   capture({},'frontKick');
   const move=confirm();
   assert.equal(move.definition248.nikoStomp,true);
   let ground,previousStomps=0;
   const hits=[];
   for(let i=0;p.act===move&&i<hz*3;i++){
    g.tick(1/hz,{});
    const tick=move.t*60+1e-7;
    if(tick>=21&&tick<96){
     assert.ok(target.down>0,'victim remains grounded');
     assert.equal(target.heldBy,p);
     ground??=target.x;
     assert.ok(Math.abs(target.x-ground)<5,'target stays on the landing spot');
    }
    const stomps=g.events.filter(event=>event.type==='nikoCounterStomp');
    if(stomps.length>previousStomps)hits.push({hp:target.hp,f:stomps.at(-1).frame});
    previousStomps=stomps.length;
   }
   assert.deepEqual(hits.map(hit=>hit.f),[61,75,90]);
   assert.deepEqual(hits.map(hit=>hit.hp),options.hp?[1,1,1]:[84,66,42]);
   assert.equal(target.hp,options.hp?0:42);
   assert.equal(p.dir,-dir);
   assert.ok((p.x-target.x)*dir>0,'Niko pivots to the head end');
   assert.equal(p.hold,null);
   assert.equal(target.heldBy,null);
   assert.equal(target.pairVisual,null);
   assert.ok(target.down>0);
   assert.equal(p.act,null);
  }
 }
}
{
 const {g,p,target,capture,step}=setup();
 capture({right:true},'frontKick');
 g.attackInput(true,{});
 g.attackInput(false,{});
 step(13,{right:true});
 assert.equal(p.act?.definition248.nikoStomp,true,'queued neutral Attack ignores later direction');
 assert.equal(g.events.filter(event=>event.type==='nikoCounterStomp').length,0);
 step(49);
 p.act=null;
 step();
 assert.equal(target.heldBy,null);
 assert.equal(target.pairVisual,null);
 assert.ok(target.down>0);
 assert.equal(g.events.filter(event=>event.type==='nikoCounterStomp').length,0);
}
console.log('Niko neutral stomp passed 30–120 Hz, both facings, walls, lethal settlement, grounded state, queued input and cancellation');

const injuryCases=[
 {attack:'hook',status:'concussion',frame:50},
 {attack:'hook',arm:{right:true},status:'arm',frame:24},
 {attack:'frontKick',status:'concussion',frame:90},
 {attack:'frontKick',confirm:{right:true},status:'leg',frame:49}
];
for(const move of injuryCases){
 for(const [type,hp,chance] of [['thug',100,.80],['enforcer',39,.25],['boss',39,.25]]){
  for(const roll of [chance-.0001,chance]){
   const {g,target,step,capture,confirm}=setup(1,{type,hp});
   let calls=0;
   g.nikoRandom185={next(){calls++;return roll;}};
   capture(move.arm,move.attack);
   const action=confirm(move.confirm);
   step(move.frame-1);
   assert.equal(calls,0,'no injury roll before the designated contact');
   assert.equal(N.Niko185.liveStatus(g,target,move.status),false);
   step();
   assert.equal(calls,1,'one injury roll on the designated contact');
   assert.equal(N.Niko185.liveStatus(g,target,move.status),roll<chance);
   assert.deepEqual(Object.keys(target.injuries185||{}),roll<chance?[move.status]:[]);
   assert.equal(g.events.filter(event=>event.type==='nikoInjury185').length,Number(roll<chance));
   if(roll<chance){
    assert.equal(target.injuries185[move.status].until,g.time+N.Niko185.config.injury[move.status].seconds);
    const label={leg:'LEG BREAK',arm:'ARM BREAK',concussion:'CONCUSSION'}[move.status];
    assert.ok(g.effects.some(effect=>effect.text===label));
   }
   step(action.definition248.frames-move.frame+1);
   assert.equal(calls,1,'later animation frames never roll that injury again');
  }
 }
}
for(const type of ['enforcer','boss'])for(const hp of [39,40,41]){
 for(const attack of ['hook','frontKick']){
  const {g,p,target}=setup(1,{type,hp});
  const incoming={name:attack,damage:12,reach:105};
  g.nikoRandom185={next(){assert.fail('capture never rolls a debuff');}};
  assert.ok(g.command('counter',{}));
  assert.equal(g.catchPunch(target,incoming),hp<40);
  assert.equal(p.act?.name==='counterHold248',hp<40);
 }
}
{
 const {g,target,step,capture,confirm}=setup();
 const until=g.time+10;
 target.injuries185={concussion:{until,next:g.time+9,pulseUntil:0}};
 g.nikoRandom185={next(){assert.fail('an active concussion does not roll or refresh');}};
 capture();confirm();step(50);
 assert.equal(target.injuries185.concussion.until,until);
}
console.log('All four Niko statuses roll on the specified contact at exact 80% / 25% boundaries, with the strict heavy and boss HP gate');

for(const move of injuryCases){
 for(const [type,hp,chance] of [['thug',100,.40],['enforcer',39,.125],['boss',39,.125]]){
  for(const roll of [chance-.0001,chance]){
   const {g,target,step,capture,confirm}=setup(1,{type,hp});
   N.Niko185.apply(g,target,[{key:move.status,seconds:.001}]);
   const expired=target.injuries185[move.status];
   step();
   assert.equal(N.Niko185.liveStatus(g,target,move.status),false);
   let calls=0;
   g.nikoRandom185={next(){calls++;return roll;}};
   capture(move.arm,move.attack);
   confirm(move.confirm);
   step(move.frame);
   assert.equal(calls,1);
   assert.equal(N.Niko185.liveStatus(g,target,move.status),roll<chance);
   assert.equal(target.injuries185[move.status]===expired,roll>=chance);
  }
 }
}
{
 const {g,target}=setup();
 const other=N.actor('thug',550,475);
 g.enemies.push(other);
 N.Niko185.apply(g,target,[{key:'arm',seconds:1},{key:'leg',seconds:1}]);
 g.time+=2;
 g.nikoRandom185={next:()=>.70};
 N.Niko185.rollCounterInjury(g,target,'concussion',.80);
 N.Niko185.rollCounterInjury(g,other,'arm',.80);
 assert.ok(N.Niko185.liveStatus(g,target,'concussion'));
 assert.ok(N.Niko185.liveStatus(g,other,'arm'));
 assert.equal(N.Niko185.rolls(g,target,[['leg',.80]]).length,0,'shared rolls also use half odds');
 g.nikoRandom185={next:()=>.39};
 N.Niko185.rollCounterInjury(g,target,'leg',.80);
 assert.ok(N.Niko185.liveStatus(g,target,'leg'));
 g.time+=11;
 N.Niko185.rollCounterInjury(g,target,'leg',.80);
 assert.ok(N.Niko185.liveStatus(g,target,'leg'),'subsequent repeats keep the half-rate');
}
console.log('Repeated injuries use exact 40% / 12.5% cutoffs per enemy and per debuff');
