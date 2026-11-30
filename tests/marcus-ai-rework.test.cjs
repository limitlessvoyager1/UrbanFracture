const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const W = N.Weapons248;


function fixture(gap, mood='aggressive', seed=19){
  vm.runInContext(`{
    let seed = ${seed} >>> 0;
    Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }`,context);
  const g=new N.Brawler();
  g.difficulty='normal';
  g.playing=true;
  g.time=2;
  g.camera=0;
  g.pending=[];
  g.props=[];
  const p=g.player;
  Object.assign(p,{x:450,y:470,dir:-1,act:null,down:0,inv:0,wakeInv:0,stun:0,cd:0});
  const e=N.actor('thug',p.x-gap,p.y);
  Object.assign(e,{mood,activeAt:0,cd:0,dir:1});
  g.enemies=[e];
  return{g,p,e};
}

function benchmark(){
  const moods=['aggressive','patient','opportunist'];
  return [[35,75],[82,138]].map(([min,max])=>{
    const outcomes={};
    const rows=[];
    for(let i=0;i<100;i++){
      const mood=moods[i%3],seed=2001+i*17939,gap=min+(i*29)%(max-min+1),{g,e}=fixture(gap,mood,seed);
      g.ai(e,1/60);
      const action=e.act?.name||null;
      const outcome=e.act?.tactical148?'tactic':e.act?.directorTactics?'tactic':action||
        (e.denied135?'denied':e.walk?'movement':'none');
      outcomes[outcome]=(outcomes[outcome]||0)+1;
      rows.push({gap,seed,mood,outcome,denied:e.denied135?.reason??null,choice:e.street209?.marcusDecision??null});
    }
    return {min,max,outcomes,rows};
  });
}

const S=N.Street209;
const moods=['aggressive','patient','opportunist'];
function tick(g,seconds){for(let i=0;i<seconds*60;i++)g.tick(1/60,{});}
function choose(g,e,choice){
  for(let i=0;i<24&&!e.act;i++){
    g.ai(e,1/60);
    if(e.act&&!e.act.marcusAttack)e.act=null;
    g.time+=.25;
  }
  assert.equal(e.act?.marcusAttack,choice);
  return e.act;
}

test('measured AI favors the close combo and closes distance over dashing at mid range',()=>{
  const [close,mid]=benchmark();
  assert.equal(close.rows.length,100);
  assert.equal(mid.rows.length,100);
  assert(close.outcomes.marcusCombo>50);
  assert(mid.outcomes.hook>=25&&mid.outcomes.hook<=35,JSON.stringify(mid.outcomes));
  assert(mid.outcomes.movement>mid.outcomes.hook,JSON.stringify(mid.outcomes));
  for(const mood of moods)assert(mid.rows.some(row=>row.mood===mood&&row.outcome==='hook'));
});

test('outside the shortened dash range Marcus approaches and cannot fall back to the old hook',()=>{
  const {g,e}=fixture(S.marcusProfile.hook.max+10);
  const start=e.x;
  g.ai(e,1/60);
  assert.equal(e.act,null);
  assert(e.x>start);
});

test('Normal adds a short reengagement interval after a completed enemy attack',()=>{
  const cooldown=difficulty=>{
    const {g,e}=fixture(300);
    g.difficulty=difficulty;
    g.ai=()=>{};
    assert(S.startMarcusAttack(g,e,'combo'));
    while(e.act)g.tick(1/60,{});
    return e.cd;
  };
  assert(Math.abs(cooldown('normal')-cooldown('hard')-.12)<1e-9);
  assert.equal(cooldown('easy'),cooldown('hard'));
});

test('Marcus stays unarmed at low HP while Kevin can still use his knife',()=>{
  for(const hp of [29,14,1]){
    const {g,e}=fixture(60);
    e.hp=hp;
    e.weapon='knife'; // legacy save with the old draw already applied
    g.ai(e,1/60);
    assert.equal(e.weapon,null);
    g.enemyAct(e,'draw',.6,.3,{street209:true});
    assert.notEqual(e.act?.name,'draw');
  }
  const {g,p}=fixture(60);
  const kevin=N.actor('knifeThug',p.x-60,p.y);
  g.enemies=[kevin];
  g.enemyAct(kevin,'knife',.8,.25,{street209:true});
  assert.equal(kevin.act?.name,'knife');
});

test('the combo resolves three independent contacts and cancels on interruption',()=>{
  const {g,p,e}=fixture(50,'aggressive',101);
  const a=choose(g,e,'combo');
  g.ai=()=>{};
  const hp=p.hp;
  tick(g,.9);
  assert.deepEqual(Array.from(a.contacts209),[0,1,2]);
  assert(p.hp<hp);
  const other=fixture(50,'aggressive',101);
  const interrupted=choose(other.g,other.e,'combo');
  other.g.ai=()=>{};
  tick(other.g,.32);
  assert.equal(interrupted.contacts209.size,1);
  other.g.knockDown(other.e,-1);
  tick(other.g,.8);
  assert.equal(interrupted.contacts209.size,1);
});

test('the hook commits direction, obeys its cooldown and whiffs off lane',()=>{
  const {g,p,e}=fixture(130,'aggressive',701);
  assert(S.startMarcusAttack(g,e,'hook'));
  const a=e.act,hp=p.hp,start=e.x;
  const goal=a.marcusToX;
  assert(S.state(e).marcusHookAt>g.time+3);
  g.ai=()=>{};
  p.y+=36;
  tick(g,.72);
  assert.equal(a.contacts209.size,0);
  assert.equal(p.hp,hp);
  assert(e.x>start&&e.x-start<=S.marcusProfile.hook.travel+1e-9);
  assert.equal(a.marcusToX,goal);
  assert.equal(e.dir,1);
  assert(a.total>=a.recovery209+S.marcusProfile.hook.missRecovery-1e-9);
});

test('hooks hit on-lane, then enter shorter recovery, and cannot hit through a wall',()=>{
  for(const blocked of [false,true]){
    const {g,p,e}=fixture(130,'aggressive',701);
    assert(S.startMarcusAttack(g,e,'hook'));
    const a=e.act;
    g.ai=()=>{};
    if(blocked)g.props=[{x:e.x+62,y:e.y,kind:'table',solid:true,hp:99}];
    tick(g,.72);
    assert.equal(a.contacts209.size,blocked?0:1);
    assert.equal(a.connected209??false,!blocked);
    assert.equal(a.marcusDashStopped??false,blocked);
  }
});

test('dash telegraph starts before travel and sidesteps entered 250–350 ms later avoid the hit',()=>{
  const d=S.marcusProfile.hook;
  assert.equal(Math.round(d.at*60),34);
  assert.equal(Math.round(d.hitRecovery*60),35);
  assert.equal(Math.round(d.missRecovery*60),54);
  for(const delay of [15,18,21]) {
    const {g,p,e}=fixture(130);
    g.ai=()=>{};
    assert(S.startMarcusAttack(g,e,'hook'));
    const a=e.act,start=e.x,hp=p.hp;
    assert.equal(N.Attack297.plan(e).phase,1);
    for(let i=0;i<delay;i++)g.tick(1/60,{});
    if(delay<=20)assert.equal(e.x,start,'planted telegraph');
    for(let i=delay;i<42;i++)g.tick(1/60,{down:true});
    assert.equal(a.contacts209.size,0,delay+' frames');
    assert.equal(p.hp,hp);
    assert(!a.connected209);
  }
  const {g,p,e}=fixture(130);
  g.ai=()=>{};
  assert(S.startMarcusAttack(g,e,'hook'));
  const hp=p.hp;
  for(let f=1;f<34;f++){g.tick(1/60,{});assert.equal(p.hp,hp,f+' before contact');}
  g.tick(1/60,{});
  g.tick(1/60,{});
  assert(p.hp<hp);
});

test('Marcus rushes toward a downed hero, stops short and never starts a dash on the ground',()=>{
  const {g,p,e}=fixture(190);
  g.knockDown(p,1,1.45,true);
  const hp=p.hp;
  for(let i=0;i<25;i++)g.tick(1/60,{});
  assert(p.down>0&&Math.abs(p.x-e.x)<120);
  assert(e.marcusWakeRush);
  assert(!e.act);
  for(let i=0;i<40&&p.down;i++)g.tick(1/60,{});
  assert(Math.abs(p.x-e.x)>=S.marcusProfile.wakeApproach.spacing-1e-6);
  assert.equal(p.hp,hp);
});
test('a true throw opens one vulnerable backstep opportunity and preserves technical grab locks',()=>{
  const {g,p,e}=fixture(65,'patient',88);
  const target={victim:e,name:'throw'};
  p.act=target;
  g.knockDown(e,-1);
  assert(!N.Grab223.targetAllowed(g,e));
  const q=N.Grab223.state(e);
  assert(q.pendingThrow);
  p.act=null;
  const ai=g.ai;
  g.ai=()=>{};
  tick(g,2.5);
  g.ai=ai;
  assert(q.stoodAt!=null);
  assert(q.protectionUntil<=g.time);
  assert(N.Grab223.targetAllowed(g,e));
  p.x=e.x+66;
  p.prevX=p.x+8;
  p.y=p.prevY=e.y;
  let rolls=0;
  g.grabRandom198={next:()=>{rolls++;return .1}};
  g.ai(e,1/60);
  assert.equal(e.act?.marcusBackstep,true);
  assert(N.Grab223.targetAllowed(g,e));
  assert.equal(rolls,1);
  assert.equal(e.inv,0);
  const from=e.x;
  g.ai=()=>{};
  tick(g,.36);
  assert(e.x<from-50);
  g.ai=ai;
  p.prevX=p.x+8;
  g.ai(e,1/60);
  assert.equal(rolls,1);
});

test('backstep rolls vary by personality and do not replace protected enemy grab rules',()=>{
  for(const mood of moods){
    const {g,p,e}=fixture(65,mood,88);
    const q=N.Grab223.state(e);
    q.stoodAt=g.time;
    p.prevX=p.x+5;
    let rolls=0;
    g.grabRandom198={next:()=>{rolls++;return .35}};
    g.ai(e,1/60);
    assert.equal(rolls,1);
    assert.equal(!!e.act?.marcusBackstep,mood!=='aggressive');
  }
  const {g,p}=fixture(65);
  const variant=N.actor('knifeThug',p.x-60,p.y);
  variant.prisonGuard224=true;
  variant.grabRules223={classification:'HEAVY_BOSS'};
  g.enemies=[variant];
  const q=N.Grab223.state(variant);
  q.pendingThrow=true;
  N.Grab223.stood(g,variant,q);
  assert(q.protectionUntil>g.time);
  assert(!N.Grab223.targetAllowed(g,variant));
});

function naturalFight(group){
  const {g,p}=fixture(130,'aggressive',333);
  Object.assign(p,{maxHp:10000,hp:10000});
  if(group){
    for(const [dx,dy,mood] of [[110,7,'patient'],[-165,10,'opportunist']]){
      const enemy=N.actor('thug',p.x+dx,p.y+dy);
      Object.assign(enemy,{activeAt:0,cd:0,mood});
      g.enemies.push(enemy);
    }
  }
  let maxAttackers=0,maxCost=0;
  const actions=new Map(),decisions=new Set();
  const skipped={distance:0,cooldown:0,recovery:0,director:0};
  const seconds=30;
  for(let i=0;i<seconds*60;i++){
    g.tick(1/60,{});
    const {rows}=N.Director148.pressure(g);
    maxAttackers=Math.max(maxAttackers,rows.length);
    maxCost=Math.max(maxCost,rows.reduce((sum,row)=>sum+row.weight,0));
    for(const enemy of g.enemies){
      const state=enemy.street209,action=enemy.act;
      if(['hook','marcusCombo'].includes(action?.name))actions.set(action,action.name);
      const decision=state?.marcusDecision;
      if(decision&&!decisions.has(decision)){
        decisions.add(decision);
        if(decision.denial)skipped.director++;
      }
      if(i%6!==0)continue;
      const distance=Math.abs(enemy.x-p.x);
      if(enemy.recovering||enemy.standingLock||enemy.cd||action)skipped.recovery++;
      else if(distance<85||distance>190||Math.abs(enemy.y-p.y)>=22)skipped.distance++;
      else if(g.time<(state?.marcusHookAt??0))skipped.cooldown++;
    }
  }
  const counts={marcusCombo:0,hook:0};
  const hookOutcomes={hit:0,whiff:0,interrupted:0,unavailable:0};
  for(const [action,name] of actions){
    counts[name]++;
    if(name!=='hook')continue;
    if(!action.marcusAttack)hookOutcomes.unavailable++;
    else if(!action.marcusResolved)hookOutcomes.interrupted++;
    else if(action.connected209)hookOutcomes.hit++;
    else hookOutcomes.whiff++;
  }
  return {enemies:group?3:1,seconds,counts,hookStartsPerMinute:counts.hook*60/seconds,
    hookOutcomes,maxAttackers,maxCost,ineligibleSamplesAt10Hz:skipped};
}

if(require.main===module&&process.env.MARCUS_BENCHMARK){
  fs.writeFileSync(1,JSON.stringify({samples:benchmark(),fights:[naturalFight(false),naturalFight(true)]},null,2)+'\n');
  process.exit(0);
}

test('normal group play respects Director commitment limits',()=>{
  const {counts,maxAttackers,maxCost}=naturalFight(true);
  assert(counts.marcusCombo+counts.hook>2);
  assert(maxAttackers<=N.Director148.config.maxAttackers);
  assert(maxCost<=N.Director148.config.budget);
});

test('only a resolved whiff can trigger the extended stumble recovery',()=>{
  for(const outcome of ['hit','whiff','interrupt']){
    const {g,p,e}=fixture(130,'aggressive',701);
    assert(S.startMarcusAttack(g,e,'hook'));
    const a=e.act;
    a.marcusForceStumble=true;
    g.ai=()=>{};
    if(outcome==='whiff')p.y+=36;
    if(outcome==='interrupt'){
      tick(g,.15);
      g.knockDown(e,-1);
    }
    tick(g,.72);
    assert.equal(!!a.marcusResolved,outcome!=='interrupt');
    assert.equal(!!a.marcusStumble,outcome==='whiff');
    if(outcome==='whiff')assert.equal(a.total,a.recovery209+S.marcusProfile.hook.missRecovery+S.marcusProfile.hook.stumbleSeconds);
  }
});

test('the opener can land at the edge of the close-range decision band',()=>{
  const {g,e}=fixture(75,'aggressive',101);
  const a=choose(g,e,'combo');
  g.ai=()=>{};
  tick(g,.38);
  assert(a.contacts209.has(0));
});

test('walking toward a throw-recovered Marcus can trigger a backstep in the normal tick',()=>{
  const {g,p,e}=fixture(65,'patient',88);
  p.act={victim:e,name:'throw'};
  g.knockDown(e,-1);
  p.act=null;
  const ai=g.ai;
  g.ai=()=>{};
  tick(g,2.5);
  g.ai=ai;
  Object.assign(p,{x:e.x+87,y:e.y});
  g.grabRandom198={next:()=>.1};
  for(let i=0;i<12&&!e.act?.marcusBackstep;i++)g.tick(1/60,{left:true});
  assert.equal(e.act?.marcusBackstep,true);
});

test('the three combo contacts use distinct approved Marcus atlas poses',()=>{
  const {g,e}=fixture(50,'aggressive',101);
  const a=choose(g,e,'combo');
  const contacts=a.times209.map(at=>{
    const pose=N.Attack297.plan({...e,act:{...a,t:at+.01}});
    assert.equal(pose?.family,'marcus');
    assert.equal(pose.contact,true);
    return pose.index;
  });
  assert.equal(new Set(contacts).size,3);
});
