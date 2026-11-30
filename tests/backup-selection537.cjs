'use strict';
const assert=require('node:assert/strict');
const {load}=require('../tools/qa242/runtime.cjs');
const {Reader}=require('../dist/gamepad.js');
const {N}=load(537),B=N.SyndicateBackup365,F=N.FriendlySupport370;
const roles=B.contacts.map(c=>c.role);
function fixture(energy=100){
 const g=new N.Brawler();
 g.selectHero('broxton');
 Object.assign(g,{playing:true,difficulty:'normal',pending:[],items:[],props:[],enemies:[],
  encounters222Enabled:false,encounter222:null});
 g.reinforce=g.reinforceFinancial=()=>{};
 const nativeAI=g.ai;
 g.ai=()=>{};
 Object.defineProperty(g,'camera',{get:()=>0,set(){}});
 Object.assign(g.player,{x:420,prevX:420,y:470,prevY:470,cd:0,inv:0,defense:energy,maxDefense:100});
 return {g,p:g.player,s:B.state(g),nativeAI};
}
function steps(g,n,input={}){for(let f=0;f<n;f++)g.tick(1/60,input);}
function enemy(g,type,x,y=470,hp=100){
 const e=N.actor(type,x,y);
 Object.assign(e,{hp,maxHp:hp,inv:0,wakeInv:0,activeAt:0,cd:0,entry:null});
 g.enemies.push(e);return e;
}
function hold(g){
 assert.equal(g.command('unique',{unique:true}),true);
 steps(g,17,{unique:true});assert.ok(!B.state(g).menu);
 steps(g,1,{unique:true});assert.ok(B.state(g).menu);
}
function landing(g,role){
 const s=B.state(g);
 assert.ok(B.begin(g,role));
 steps(g,114);
 assert.equal(s.request.role,role);
 const q=s.request;
 q.arriveAt=g.time;
 assert.ok(F.arrival(g,q));
 assert.equal(F.arrival(g,q),false);
 const a=F.state(g).actors[0];
 assert.equal(a.name,B.names[role]);
 return {a,q};
}
assert.deepEqual(Array.from(F.debug(fixture().g).registeredRoles).sort(),Array.from(roles).sort());
assert.equal(B.config.maxAllies,1);
for(const role of roles){
 const {g,p,s}=fixture();enemy(g,'thug',740);
 hold(g);assert.equal(p.defense,100);assert.equal(s.cooldown,0);
 g.command('jump');g.attackInput(true);assert.equal(p.act,null);
 B.releaseGesture(g);assert.ok(s.menu);assert.equal(p.act,null);
 const shortcut=String(roles.indexOf(role)+1);
 assert.equal(B.menuKey(g,shortcut,true),true);assert.equal(p.act,null);
 assert.equal(B.menuKey(g,shortcut,false),true);assert.equal(B.choose(g,role),false);
 assert.equal(p.act.role365,role);
 steps(g,113);assert.equal(p.defense,100);assert.equal(s.request,null);
 steps(g,1);assert.equal(p.defense,70);assert.equal(s.cooldown,90);
 const q=s.request;
 assert.equal(q.role,role);assert.ok(q.arriveAt-q.connected>=3&&q.arriveAt-q.connected<=4);
 assert.equal(s.dialogueQueue[0].speaker,B.names[role].toUpperCase());
 assert.equal(s.dialogueQueue[1].speaker,'BROXTON');
 assert.equal(B.answer(g,q.id,['bruiser','gunner']),false);
 assert.equal(B.begin(g,role),false);
 q.arriveAt=g.time;assert.ok(F.arrival(g,q));assert.ok(!F.arrival(g,q));
 const a=F.state(g).actors[0];
 assert.equal(F.state(g).actors.length,1);
 assert.equal(a.support370.role,role);
 assert.ok(!B.combatReady(g,q.id,[a,{...a}]));
 assert.ok(!B.combatReady(g,q.id,[{...a,support370:{...a.support370,role:'unknown'}}]));
 assert.equal(q.deadline,null);
 steps(g,28);assert.ok(!p.act?.backup365);
 steps(g,250);assert.equal(q.status,'active');assert.equal(q.actors[0],a);
 assert.ok(q.deadline>q.connected+20);
 assert.ok(!B.combatReady(g,q.id,[a]));
 assert.equal(B.end(g,'review'),true);
 assert.ok(!B.begin(g,role));
 steps(g,620);
 assert.equal(s.request,null);assert.equal(F.state(g).actors.length,0);
}
{
 const {g,s,p}=fixture();
 for(const role of roles.filter(r=>r!=='cutter'))s.injury376[role]=300;
 assert.ok(g.command('unique',{unique:true}));B.releaseGesture(g);
 assert.equal(p.act.role365,'cutter');
}
{
 const counts={};const {g}=fixture();
 for(let n=1;n<=5000;n++){
  const {role}=F.select(g,n);
  counts[role]=(counts[role]||0)+1;
 }
 for(const role of roles)assert.ok(counts[role]>850&&counts[role]<1150);
 for(let i=0;i<4;i++)assert.equal(F.select(g,1,()=>i/4,['bruiser','cutter']).role,i<2?'bruiser':'cutter');
}
{
 const {g,s,p}=fixture(29);assert.equal(g.command('unique',{unique:true}),false);B.releaseGesture(g);
 assert.equal(s.request,null);assert.equal(p.act,null);assert.equal(p.defense,29);
 const next=fixture(30);assert.ok(B.begin(next.g,'bruiser'));steps(next.g,114);
 assert.equal(next.p.defense,0);assert.equal(next.s.cooldown,90);
}
{
 const {g,s,p}=fixture();const attacker=enemy(g,'thug',475);
 hold(g);B.menuKey(g,'Escape');B.releaseGesture(g);assert.equal(p.act,null);
 hold(g);s.injury376.hammer=300;assert.equal(B.choose(g,'hammer'),false);assert.ok(s.menu);
 g.damage(p,8,-1,false,{attacker,force:true});assert.ok(!s.menu);B.releaseGesture(g);
 assert.equal(s.request,null);assert.equal(s.cooldown,0);
}
for(const issue of ['injured before connection','energy lost','hit before connection','hit after connection','transition']){
 const {g,p,s}=fixture(),attacker=enemy(g,'thug',475);
 if(issue==='transition'){
  hold(g);g.transition={};g.advanceTransition=()=>{};steps(g,1);
  assert.ok(!s.menu);B.releaseGesture(g);assert.equal(s.request,null);continue;
 }
 assert.ok(B.begin(g,'bruiser'));steps(g,issue==='hit after connection'?114:60);
 if(issue==='injured before connection')s.injury376.bruiser=300;
 if(issue==='energy lost')p.defense=29;
 if(issue.startsWith('hit'))g.damage(p,8,-1,false,{attacker,force:true});
 if(issue.startsWith('hit'))assert.ok(!p.act);
 else steps(g,54);
 if(issue==='hit after connection'){assert.equal(s.request.role,'bruiser');assert.ok(s.cooldown>89);}
 else {assert.equal(s.request,null);assert.ok(s.retry>0);assert.equal(s.cooldown,0);}
}
{
 const {g,s,p}=fixture();for(const role of roles)s.injury376[role]=300;
 assert.equal(g.command('unique',{unique:true}),false);B.releaseGesture(g);assert.equal(p.act,null);
 const legacy={version:1,serial:17,cooldown:12,retry:3,injury376:{gunner:30},
  request:{pair370:['bruiser','gunner'],status:'entering'}};
 assert.ok(B.load(g,legacy));assert.equal(s.request,null);assert.equal(s.serial,17);assert.equal(s.injury376.gunner,30);
 assert.ok(!F.arrival(g,legacy.request));
}
for(const layout of ['standard','sony','xbox','custom']){
 const reader=new Reader(),id=layout==='xbox'?'Xbox 360 Controller (DSX)':'DualSense USB';
 if(layout==='custom')reader.profiles[id]={buttons:{attack:2,special:3,jump:0,dodge:1,block:4,counter:5,unique:7,pause:9}};
 const map=layout==='sony'?[0,3,1,4,5]:[2,3,0,4,5];
 const pad=(buttons=[])=>({index:0,id,mapping:layout==='sony'?'':'standard',connected:true,axes:[0,0],
  buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0}))});
 for(let i=0;i<roles.length;i++){
  const {g,p}=fixture();
  reader.sample([pad()]);reader.sample([pad([7])]);hold(g);
  const released=reader.sample([pad()]);
  assert.ok(released.released.includes('unique'));assert.ok(B.menuPad(g,released));
  const sample=reader.sample([pad([map[i]])]);
  const row=B.contacts.find(c=>sample.pressed.includes(c.action));
  assert.equal(sample.actionButtons[row.action],map[i]);
  assert.equal(row.role,roles[i]);assert.ok(B.menuPad(g,sample));
  assert.equal(p.act.role365,row.role);
 }
}
{
 const {g}=fixture();const {a}=landing(g,'cutter');
 Object.assign(a,{x:430,y:470,entry:null,cd:0});
 const low=enemy(g,'thug',481,470,65),high=enemy(g,'enforcer',500,470,144);
 const blocked=enemy(g,'thug',490,580,230);
 assert.equal(F.acquire(g,a),high);
 a.support370.blocked.set(high.id,g.time+1);
 assert.equal(F.acquire(g,a),low);assert.notEqual(F.acquire(g,a),blocked);
 assert.ok(N.CutterSupport.applyBleed(g,a,low));
 assert.ok(!N.CutterSupport.applyBleed(g,a,low));assert.equal(low.bleedCutter.remaining,4);
}
{
 const {g,p}=fixture();const {a}=landing(g,'hammer');Object.assign(a,{x:470,y:470,entry:null,cd:0});
 enemy(g,'enforcer',500,470,130);
 const regular=enemy(g,'thug',522),startup=enemy(g,'thug',529);
 g.start(startup,'hook',1,.65,{damage:10,reach:65});
 assert.equal(F.acquire(g,a),startup);
 const old=startup.act;steps(g,13);assert.notEqual(startup.act,old);
 assert.ok(startup.hp<100);assert.equal(regular.hp,100);
 assert.equal(F.profiles.hammer.speed,Math.max(...Object.values(F.profiles).map(x=>x.speed)));
}
{
 const {g,p}=fixture();const {a}=landing(g,'enforcer');
 Object.assign(a,{x:700,y:470,entry:null,cd:0});
 const far=enemy(g,'thug',759),local=enemy(g,'thug',487);
 assert.equal(F.acquire(g,a),local);assert.notEqual(F.acquire(g,a),far);
 steps(g,30);assert.ok(a.x<700);
}
{
 const {g,nativeAI}=fixture();const {a}=landing(g,'bruiser');
 Object.assign(a,{x:455,y:470,entry:null,cd:0});a.support370.state='FOLLOW';
 const near=enemy(g,'thug',490),second=enemy(g,'thug',535),far=enemy(g,'biker',610);
 nativeAI.call(g,near,1/60);nativeAI.call(g,second,1/60);nativeAI.call(g,far,1/60);
 assert.ok([near,second].some(e=>e.act?.allyTarget537===a),'Byron draws pressure');
 assert.notEqual(far.act?.allyTarget537,a);
}
{
 const {g}=fixture();const {a}=landing(g,'gunner');
 Object.assign(a,{x:g.bounds.min,y:470,entry:null,cd:0});a.support370.state='FOLLOW';
 enemy(g,'thug',a.x+55);
 const start=a.y;steps(g,20);
 assert.notEqual(a.y,start,'Michelle moves into another lane when pinned at the wall');
}
console.log('PASS537 one-contact lifecycle, tap/hold, five native providers, costs, interrupts, seeded selection, legacy save, simulated pads and role tactics');
module.exports={N,B,F,fixture,steps,enemy,hold,landing};
