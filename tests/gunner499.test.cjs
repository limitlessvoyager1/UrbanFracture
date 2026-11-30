'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {N,context}=require('./broxton497-runtime.cjs')();
if(!N.Gunner499)vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../dist/gunner499.js'),'utf8'),context,{filename:'gunner499.js'});
// Native-controller test fixture ONLY: these stubs are not visual approval and
// never exist in shipping HTML. Default-off/fail-closed is tested separately.
context.Gunner499Art={enabled:true,dogOnly:false,pairRevision:'native-test-fixture-only',readyForPair:()=>true};
context.GunnerVictimView499={enabled:true,pairRevision:'native-test-fixture-only',readyForPair:()=>true};
N.Gunner499.rollout.enabled=true;
function fixture(hz=60,mode='balanced'){
 const g=new N.Brawler();g.selectHero('forest');Object.assign(g,{playing:true,enemies:[],props:[],items:[],pending:[],encounters222Enabled:false,encounter222:null,zoneClear:false});g.reinforce=g.reinforceFinancial=()=>{};g.ai=()=>{};
 const p=g.player;Object.assign(p,{x:500,y:480,dir:1,inv:0,wakeInv:0,cd:0,defense:100,maxDefense:100});const v=N.actor('thug',620,480);Object.assign(v,{hp:200,maxHp:1000,dir:-1,inv:0,wakeInv:0,entry:null,entering:false,standingLock:0,recovering:0,activeAt:0});g.enemies=[v];N.Forest125.makeDog(g);Object.assign(g.gunner125,{x:450,y:480,z:0});N.GunnerTactics173.setMode(g,mode);const s=N.GunnerTactics173.init(g);Object.assign(s,{attackAt:0,sharedAt:0,modeAt:0,protectAt:999,retrieveAt:999,searchAt239:999});
 return {g,p,v,s,hz,step(){g.tick(1/hz,{});}};
}
function begin(f){N.GunnerTactics173.scan(f.g,f.s);A.equal(f.s.task?.kind,'attack173');return f.s.task;}
function toBite(f){const t=begin(f);for(let i=0;i<f.hz*4&&t.phase!=='bite';i++)f.step();A.equal(t.phase,'bite');return t;}
test('all profiles at30/60/120 retain cadence and one native contact, then2s standing leg bite without automatic knockdown',()=>{
 for(const hz of[30,60,120])for(const mode of['balanced','offensive','defensive','tactical']){
  const f=fixture(hz,mode),{g,v,s}=f;g.player.defense=37;const t=begin(f),profile=N.GunnerTactics173.profile(g),attackAt=s.attackAt,sharedAt=s.sharedAt;A.equal(attackAt,profile.attack);A.equal(sharedAt,N.Companion126.rules(g).shared);const hp=v.hp,energy=g.player.defense;let contact=null,release=null;
  for(let i=0;i<hz*6;i++){f.step();const visual=N.Gunner499.visual(g.gunner125,g.time);if(g.time<N.Gunner499.config.telegraph-1e-7){A.equal(v.hp,hp);A.equal(g.gunner125.state,'guard');A.equal(visual?.phase,'telegraph');A.equal(g.gunner125.z,0);}if(t.phase==='bite'){
   contact??=g.time;A(g.time>=.55-1e-7);A.equal(v.maulOwner175,t);A.equal(v.forestLock125,t.action499);A(!v.down&&!v.flight&&!v.jump);A.equal(v.downAge,0);A.equal(v.hp,hp-profile.damage);A.equal(visual?.phase,'leg-bite');
   // Real native hooks cannot restart/get up or accept another owner.
   g.advanceDown(v,1/hz);A.equal(v.downAge,0);A.equal(v.down,0);A.equal(g.acquireGrab(v),false);
  }if(contact&&!v.maulOwner175&&release===null)release=g.time;}
  A(contact!==null);A(release!==null);A(release-contact>=2-1e-7);A(release-contact<=2+2/hz);A.equal(hp-v.hp,profile.damage);A.equal(g.player.defense,energy,'autonomous damage cannot generate hero energy');A.equal(s.attackAt,attackAt);A.equal(s.sharedAt,sharedAt);A.equal(g.events.filter(e=>e.type==='gunnerGrowl499').length,1);A.equal(g.events.filter(e=>e.type==='gunnerLegBite499').length,1);A(!v.maulOwner175&&!v.forestLock125);A.equal(g.gunner125.z,0);
 }
});

test('an independent hero knockdown interrupts leg bite and retains its real fall',()=>{
 for(const hz of [30,60,120]){const f=fixture(hz),t=toBite(f);f.g.knockDown(f.v,1,1.45);const to=f.v.fallTo;f.step();A(!f.v.maulOwner175&&!f.v.forestLock125);A(f.v.down>0);A.equal(f.v.fallTo,to);A.equal(N.Gunner499.visual(f.v,f.g.time),null);A.notEqual(f.s.task,t);}
});

test('actual enemy AI cannot attack through an owned standing bite, and pause preserves its remaining time',()=>{
 for(const hz of [30,60,120]){
  const f=fixture(hz),t=toBite(f),hp=f.p.hp;
  delete f.g.ai; // Exercise the production AI chain, not the fixture's idle enemy.
  const time=f.g.time,contact=t.contact499;f.g.playing=false;
  for(let i=0;i<hz;i++)f.step();
  A.equal(f.g.time,time);A.equal(t.contact499,contact);A.equal(t.phase,'bite');
  f.g.playing=true;
  for(let i=0;i<hz*3&&t.phase==='bite';i++){f.step();A.equal(f.p.hp,hp);A(!f.v.down);A(!f.v.act,'victim cannot commit an attack during the reaction');}
  A.equal(t.phase,'return');A(!f.v.maulOwner175&&!f.v.forestLock125);
 }
});
test('protected and shared targets remain excluded by original173 admission',()=>{
 const variants=[v=>v.down=1,v=>v.flight={},v=>v.heldBy={},v=>v.forestLock125={},v=>v.grappleSession119={active:true},v=>v.dormant=true,v=>v.inv=1,v=>v.wakeInv=1,v=>v.stun=1,v=>v.act={name:'hook',armor:true},v=>v.entry={}];
 for(const mutate of variants){const f=fixture();mutate(f.v);N.GunnerTactics173.scan(f.g,f.s);A.notEqual(f.s.task?.kind,'attack173');A.equal(f.v.hp,200);}
});
test('blocked native contact is paid by cadence but never becomes forced ground capture',()=>{
 const f=fixture();f.v.type='enforcer';f.v.guarding=10;f.v.dir=-1;const t=begin(f);for(let i=0;i<200;i++)f.step();A(t.spent);A.equal(f.v.hp,200);A(!f.v.maulOwner175&&!f.v.forestLock125&&!f.v.down);A(f.g.events.some(e=>e.type==='block'));
});
test('owned auto attack cancels cleanly on dog stun, victim/hero death, transition, removal, reset and hero swap',()=>{
 for(const hz of[30,60,120])for(const kind of['dog-stun','victim-death','hero-death','transition','remove','reset','swap']){
  const f=fixture(hz),t=toBite(f),{g,p,v,s}=f;
  if(kind==='dog-stun'){for(let i=0;i<3;i++)N.Companion126.hitDog(g,v,{name:'kick'},1);}else if(kind==='victim-death')v.hp=0;else if(kind==='hero-death')p.hp=0;else if(kind==='transition')g.transition={};else if(kind==='remove')g.enemies=[];else if(kind==='reset')g.reset();else g.selectHero('reina');
  f.step();A.notEqual(v.maulOwner175,t,kind);A.notEqual(v.forestLock125,t.action499,kind);A.equal(N.Gunner499.visual(v,g.time),null,kind);A(!v.pairVisual&&!v.heldBy,kind);if(kind==='dog-stun')A(s.recoverUntil>g.time,'native dog-stun budget retained');
 }
});
test('target becoming protected during telegraph cancels without damage or ownership',()=>{
 const f=fixture(),t=begin(f);f.step();f.v.dormant=true;f.step();A.notEqual(f.s.task,t);A.equal(f.v.hp,200);A(!f.v.maulOwner175&&!f.v.forestLock125);
});
test('native cabin cinematic and newly protected owned victims cancel without overriding protection',()=>{
 for(const hz of[30,60,120])for(const reason of['cabinfire','inv','wake','entry','story']){
  const f=fixture(hz),t=toBite(f),{g,v,s}=f;
  if(reason==='cabinfire'){g.uptown=true;g.zone=5;g.lab149={phase:'ArsonEntry'};A(N.Lab149.cinematic(g));}
  else if(reason==='inv')v.inv=3;else if(reason==='wake')v.wakeInv=3;else if(reason==='entry')v.entry={};else v.dormant=true;
  // Use the real exported companion dispatcher; do not advance the unrelated arson scene fixture.
  N.GunnerTactics173.tickTask(g,s,1/hz);A.notEqual(s.task,t,reason);A(!v.maulOwner175&&!v.forestLock125,reason);if(reason==='inv')A.equal(v.inv,3);if(reason==='wake')A.equal(v.wakeInv,3);
 }
});
test('commanded175 native44 damage and original38frame bite timeline stay intact with visual takedown/struggle export',()=>{
 for(const hz of[30,60,120]){const f=fixture(hz),{g,v,s}=f;v.hp=v.maxHp=1000;s.attackAt=s.protectAt=s.retrieveAt=999;A.equal(N.Maul175.issue(g,v),null);const t=s.task;let bite=null,end=null,phases=new Set();for(let i=0;i<hz*4;i++){f.step();if(t.phase==='bite')bite??=g.time;const q=N.Gunner499.visual(v,g.time);if(q)phases.add(q.phase);if(t.complete&&end===null)end=g.time;}A.equal(v.hp,956);A(bite!==null&&end!==null);A(end-bite>=38/60-1/hz);A(end-bite<=38/60+2/hz);A(phases.has('takedown')&&phases.has('struggle'));A(!v.maulOwner175&&!v.forestLock125);}
});
test('Forest177 explicit bite schedules remain unchanged and rendering query cannot mutate native state',()=>{
 for(const hz of[30,60,120]){const f=fixture(hz),{g,v,s}=f;s.attackAt=999;v.hp=v.maxHp=1000;v.x=g.player.x+40;A(g.acquireGrab(v,false,false,true));g.command('special',{});const t=s.task;A.equal(t?.kind,'maul175');A.equal(t.biteDuration177,132/60);A.deepEqual(Array.from(t.biteFrames177),[24,54,84,120]);for(let i=0;i<hz*6;i++)f.step();A.equal(1000-v.hp,46,'actual177special complete native damage');A(!v.maulOwner175&&!v.forestLock125&&!v.grappleOwner177);const before=JSON.stringify({x:v.x,y:v.y,hp:v.hp,down:v.down,act:g.player.act?.name,task:s.task?.phase});for(let i=0;i<100;i++)N.Gunner499.visual(v,g.time);A.equal(JSON.stringify({x:v.x,y:v.y,hp:v.hp,down:v.down,act:g.player.act?.name,task:s.task?.phase}),before);}
});
