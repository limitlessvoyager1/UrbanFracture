'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const A=N.WrestlingArena;
const F=1/60;
function ticks(g,n,input={}){for(let i=0;i<n;i++)g.tick(F,input);}
function clock(g,h){g.environment156.setOverride({hour:h,clockPaused:true});}
function start(key,h=19){
 const g=new N.Brawler();
 assert(A.start(g,key));clock(g,h);
 return g;
}
function near(g,x,y=467){
 const z=g.zoneDefinition;
 g.camera=N.clamp(x-450,z.start,Math.max(z.start,z.end-960));
 Object.assign(g.player,{x,prevX:x,y,prevY:y,stun:0,inv:5});
}
function go(g,to){
 const q=A.doors(g).find(d=>d.to===to);
 assert(q?.open,to);
 near(g,q.x);
 ticks(g,1);
 ticks(g,46,{[q.direction]:true});
 assert.equal(g.transition,null);
 assert.equal(g.wrestlingArena.key,to==='hotel'?null:to);
}
function settle(g){
 g.ai=()=>{};
 for(let i=0;i<280&&(g.enemiesRemaining||!g.zoneClear);i++){
  ticks(g,1);
  for(const e of g.enemies)if(e.hp>0){g.unlink(e);e.hp=0;e.down=0;e.landed=true;e.flight=null;e.act=null;}
 }
 assert.equal(g.zoneClear,true);
}
function ringAt(hour){
 const g=start('street',hour);
 go(g,'lobby');go(g,'concourse');go(g,'ring');
 return g;
}
function offer(g){near(g,483);ticks(g,3);assert(g.wrestlingArena.offer);}
test('The Grand Hotel alley branches down the street and resumes the normal hotel route on return',()=>{
 const g=new N.Brawler();
 assert(context.NeonScenes71.start(g,'hotel-alley'));
 const hotelEnemies=g.enemies,hotelTime=g.environment156;
 near(g,A.junction,497);ticks(g,47,{down:true});
 assert(A.active(g));assert.equal(A.level(g).key,'street');
 assert.equal(g.environment156,hotelTime);
 go(g,'lobby');go(g,'locker');go(g,'lobby');go(g,'street');
 near(g,A.doors(g).find(d=>d.to==='hotel').x);ticks(g,1);
 ticks(g,47,{left:true,down:true});
 assert(A.atHotel(g));assert.equal(g.zone,4);assert.equal(g.enemies,hotelEnemies);
 ticks(g,8,{down:true});
 assert(!g.transition);
});
test('The locker route has enemies, finite pickups, and a reserved locked Nova locker',()=>{
 const g=start('lobby');
 go(g,'locker');settle(g);
 const lockers=A.supplies;
 for(const l of lockers){
  near(g,l.x);
  assert(A.search(g,l));
 }
 assert.deepEqual(Array.from(g.items,i=>i.kind),['healthPack','energyBattery']);
 assert.match(A.status(g),/Supplies found/);
 near(g,lockers[1].x);A.search(g,lockers[1]);
 assert.match(A.status(g),/Nova’s locker is locked/);
 go(g,'lobby');go(g,'locker');
 near(g,lockers[0].x);
 assert.equal(A.search(g,lockers[0]),false);
 assert.equal(g.items.length,2);
});
test('At 6 PM a ringside skirmish finishes before the crowd and challenge arrive',()=>{
 const g=ringAt(17.9),s=g.wrestlingArena;
 assert(!s.live);assert(g.enemiesRemaining>0);
 clock(g,18);ticks(g,60);
 assert(!s.live);assert(!s.offer);
 settle(g);
 near(g,483);ticks(g,148);
 assert(s.live);
 assert.equal(s.crowd,1);
 assert(s.offer);
});
test('Declining triggers a taunt and blocks another challenge until the next night',()=>{
 const g=ringAt(19),s=g.wrestlingArena;
 offer(g);ticks(g,2,{down:true});
 assert.equal(s.bout,null);
 assert.match(A.status(g),/Brandon Basher: /);
 ticks(g,12);
 assert.equal(s.offer,null);
 clock(g,23.1);ticks(g,3);
 crossMidnight(g);clock(g,2);ticks(g,3);
 clock(g,18.2);ticks(g,3);
 assert(s.offer);
});
test('11 PM cancels an unanswered challenge and drains the stands',()=>{
 const g=ringAt(22.95),s=g.wrestlingArena;
 offer(g);
 clock(g,23);ticks(g,145);
 assert.equal(s.offer,null);assert.equal(s.bout,null);
 assert.equal(s.live,false);assert.equal(s.crowd,0);
 assert(!A.choose(g,true));
});
test('An accepted match keeps the crowd past 11 through the walk-up, staged introduction and combat',()=>{
 const g=ringAt(22.95),s=g.wrestlingArena;
 offer(g);ticks(g,2,{up:true});
 assert.equal(A.presentation(g).key,'approach');
 assert.equal(s.bout,null);
 assert(g.player.y>420);
 assert(!A.travel(g,'concourse'));
 ticks(g,77,{attack:true,right:true});
 assert(A.presentation(g).key.startsWith('fade'));
 assert(g.player.y<400);
 assert(g.transitionAlpha>0);
 clock(g,23.12);
 ticks(g,85,{attack:true,right:true});
 const e=s.bout;
 assert(e);
 assert.deepEqual([e.name,e.type,e.hp,e.maxHp,e.brandonBasher],['Bad Boy Brandon Basher','enforcer',700,700,true]);
 assert(g.player.y===A.ring.startY&&e.y===A.ring.startY&&g.player.x<e.x);
 assert.equal(e.activeAt,Infinity);
 assert.equal(g.player.act,null);
 const health=g.player.hp;
 g.command('special',{right:true});g.command('jump');g.attackInput(true,{right:true});g.directionInput(-1);
 assert.equal(g.player.act,null);assert(!g.player.jump&&!g.player.physicalAttack);
 assert.equal(g.player.hp,health);assert.equal(g.player.dir,1);
 assert(s.live&&s.bout===e);
 assert.equal(g.bounds.min,A.ring.left);
 assert.equal(g.bounds.max,A.ring.right);
 assert.equal(g.groundBounds.min,A.ring.back);
 assert.equal(g.groundBounds.max,A.ring.front);
 assert(A.ringScale(g,A.ring.front)>A.ringScale(g,A.ring.back));
 assert(A.ring.front-A.ring.back>160);
 for(let j=0;j<1700&&s.intro;j++)ticks(g,1,{right:true,attack:true});
 assert.equal(s.intro,null);
 assert.equal(g.player.act,null);
 assert.equal(e.activeAt,g.time);
 const dialogue=g.events.filter(e=>e.type==='wrestlingDialogue').map(e=>e.line);
 assert.equal(dialogue.length,4);
 assert.match(dialogue[0],/unscheduled bout/);
 assert.match(dialogue[1],/Reina/);
 assert.match(dialogue[2],/Prime City.*Bad Boy Brandon Basher/);
 assert.equal(g.events.filter(e=>e.type==='wrestlingBell').length,1);
 assert(s.live&&s.bout===e);
 g.damage(e,25,1,true,{attacker:g.player,force:true});
 assert(s.cheer>.5&&s.boo);
 assert.equal(g.events.findLast(q=>q.type==='wrestlingCrowd')?.boo,true);
 Object.assign(g.player,{inv:0,wakeInv:0,down:0});
 g.damage(g.player,7,-1,false,{attacker:e,force:true});
 assert.equal(s.boo,false);
 assert.equal(g.events.findLast(q=>q.type==='wrestlingCrowd')?.boo,false);
 e.hp=0;e.down=0;e.landed=true;e.flight=null;e.act=null;
 ticks(g,1050);
 assert.equal(s.bout,null);assert(!s.live);assert.equal(s.crowd,0);
 assert.equal(s.key,'street');assert(g.player.y>=446);
});
test('Champion introductions name the selected hero and provide distinct boo responses',()=>{
 const keys=['reina','broxton','nova','forest','niko','nightshade','orion'];
 const reactions=new Set();
 for(const key of keys){
  const g=start('ring');
  g.selectHero(key);
  A.start(g,'ring');clock(g,19);
  offer(g);ticks(g,2,{up:true});
  const intro=g.wrestlingArena.intro,stages=intro.stages;
  assert.match(stages.find(p=>p.key==='challenger').line,new RegExp(key,'i'));
  reactions.add(stages.find(p=>p.key==='boo').reaction);
  if(key==='broxton')assert.match(stages.find(p=>p.speaker==='Brandon Basher').line,/brother/);
 }
 assert.equal(reactions.size,keys.length);
});

function beginBout(g){
 const s=g.wrestlingArena;
 offer(g);ticks(g,3,{up:true});
 for(let i=0;i<1800&&s.intro;i++)ticks(g,1);
 assert(s.bout&&!s.intro);
 assert.equal(g.testingUnlimited,false);
 return s.bout;
}
function finishBout(g){
 const counts=[];let previous=0;
 for(let i=0;i<1020&&(g.wrestlingArena.bout||g.wrestlingArena.finish);i++){
  ticks(g,1,{attack:true,right:true});
  const f=g.wrestlingArena.finish,count=f?.count??0;
  if(count&&count!==previous){counts.push([count,g.time]);previous=count;}
  if(f)assert.equal(g.player.act,null);
 }
 assert.deepEqual(counts.map(([n])=>n),[1,2,3]);
 assert(counts[1][1]-counts[0][1]>1.2&&counts[2][1]-counts[1][1]>1.2);
 assert.equal(g.wrestlingArena.finish,null);
 assert.equal(g.wrestlingArena.bout,null);
 assert.equal(g.wrestlingArena.key,'street');
 assert(g.playing&&g.player.hp>0&&!g.transitionAlpha);
 return g.events.findLast(e=>e.type==='wrestlingResult');
}
function crossMidnight(g){
 const e=g.environment156,day=e.effective().day;
 e.setOverride({hour:23.999,clockPaused:false});
 ticks(g,30);
 assert.equal(e.effective().day,day+1);
}
function nextShow(g){
 clock(g,23.5);ticks(g,5);
 crossMidnight(g);clock(g,9);ticks(g,5);
 clock(g,19);ticks(g,5);
 go(g,'lobby');go(g,'concourse');go(g,'ring');
 assert(!g.wrestlingArena.offer);
}
test('Life loss during a bout respawns until the last life, then Brandon wins by pinfall and ejects the hero',()=>{
 const g=ringAt(19),s=g.wrestlingArena;
 g.lives=2;
 const brandon=beginBout(g);
 g.ai=()=>{};
 Object.assign(g.player,{hp:0});g.defeatPending=.25;
 ticks(g,25);
 assert.equal(g.lives,1);assert(g.player.hp>0);assert.equal(s.finish,null);
 Object.assign(g.player,{hp:0});g.defeatPending=.25;
 ticks(g,1);
 assert.equal(s.finish.winner,brandon);assert.equal(g.lives,0);assert(g.playing);
 const result=finishBout(g);
 assert.equal(result.won,false);assert.equal(result.prize,0);
 assert.match(g.events.findLast(e=>e.type==='wrestlingDialogue').line,/pinfall, Bad Boy Brandon Basher/);
 assert.equal(g.lives,1);assert.equal(g.testingUnlimited,true);
 assert(g.events.findLast(e=>e.type==='wrestlingCrowd'&&e.strength===1)?.boo===false);
 assert(!g.events.some(e=>e.type==='defeat'));
 const M=N.MasterItems319;
 M.restore(g,M.save(g));s.decision=null;
 go(g,'lobby');go(g,'concourse');go(g,'ring');
 near(g,483);ticks(g,5);assert.equal(s.offer,null);
 go(g,'concourse');go(g,'lobby');go(g,'street');
 nextShow(g);beginBout(g);
});
test('Hero pinfalls pay the purse once, survive save and restore, and grant the keepsake on victory three',()=>{
 const g=ringAt(19),M=N.MasterItems319;
 for(let win=1;win<=4;win++){
  const e=beginBout(g);
  e.hp=0;
  const result=finishBout(g);
  assert.equal(result.won,true);
  assert.equal(result.wins,win);
  assert.equal(result.prize,win===1?A.prize:0);
  assert.equal(M.state(g).wallet,A.prize);
  assert.equal(result.keepsake,win===3);
  assert.match(g.events.findLast(x=>x.type==='wrestlingDialogue').line,/pinfall, Reina/);
  const streak=g.events.findLast(x=>x.type==='wrestlingCrowd'&&x.strength===1);assert(streak.boo);
  const snapshot=M.save(g);M.restore(g,snapshot);
  if(win<4)nextShow(g);
 }
 const m=M.state(g);
 assert.equal(m.events.filter(e=>e.type==='wallet'&&e.amount===A.prize).length,1);
 assert.equal(m.events.filter(e=>e.type==='collectible'&&e.name==='Brass Arena Medallion').length,1);
});
