'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const dist=path.join(__dirname,'../dist');
vm.runInContext(fs.readFileSync(path.join(dist,'jack-taylor-data.js'),'utf8'),context);
const W=N.Weapons248, dt=1/60;

function fixture(hero='jack',seed=9000){
  const g=new N.Brawler();
  assert(g.selectHero(hero));
  W.newRun(g,seed);
  Object.assign(g,{playing:true,locked:false,camera:0,props:[],pending:[],enemies:[],items:[]});
  g.reinforce=g.ai=()=>{};
  const p=g.player;
  Object.assign(p,{x:425,y:470,dir:1,inv:0,wakeInv:0,cd:0,defense:100});
  return {g,p};
}
function step(g,n,input={}){
  for(let f=0;f<n;f++)g.tick(dt,input);
}
function enemy(g,offset,type='thug',hp=500){
  const e=N.actor(type,g.player.x+offset,g.player.y);
  Object.assign(e,{hp,maxHp:hp,dir:offset>=0?-1:1,activeAt:0,cd:999});
  g.enemies.push(e);
  return e;
}
function strikeAt(g,e,name,time=.075){
  g.directorStarting148=true;
  try { g.start(e,name,.54,time,{damage:20,reach:110}); }
  finally { g.directorStarting148=false; }
  assert.equal(e.act?.name,name);
}
function coverArt(a){
  assert(Object.keys(context.JackTaylorArt).length>=28);
  assert(context.JackTaylorArt[a]);
}

test('both game entry points load Jack and his original atlas; named stats match the approved profile',()=>{
  for(const file of ['index.html','downtown360.html']){
    const html=fs.readFileSync(path.join(dist,file),'utf8');
    assert.match(html,/data-hero="jack"/);
    assert.match(html,/jack-taylor-data\.js.*jack-taylor\.js.*jack-taylor-view\.js/);
  }
  assert.deepEqual({...N.JackTaylor.attributes},{strength:60,speed:65,defense:60,unarmedDamage:55,agility:70,weaponProficiency:95});
  for(const art of ['idle','walkA','walkB','runA','runC','lift','overhead','wrist','heel','down'])coverArt(art);
});

test('four consecutive Attack presses use two punches and two kicks, with knockdown on the spin kick',()=>{
  for(const dir of [-1,1]){
    const {g,p}=fixture(), e=enemy(g,65*dir);
    p.dir=dir;
    const classifications=[];
    for(let f=0;f<4;f++){
      g.attackInput(true,{});
      assert.equal(p.act?.index,f);
      classifications.push(p.act.attackFamily);
      g.attackInput(false,{});
      step(g,32);
      assert.equal(e.down>0,f===3);
    }
    assert.deepEqual(classifications,['punch','punch','kick','kick']);
    assert.equal(e.hp,465);
  }
});

test('blitz travels through contact; neutral electrical special launches across both sides; blade dash sweeps forward',()=>{
  {
    const {g,p}=fixture(), e=enemy(g,151), x=p.x;
    assert(g.command('attack',{right:true,run:true}));
    step(g,37);
    assert(p.x>x+140&&e.hp<500&&e.down>0);
  }
  {
    const {g}=fixture(), left=enemy(g,-110),right=enemy(g,110);
    assert(g.command('special'));
    step(g,28);
    assert(left.flight?.to<left.x&&right.flight?.to>right.x);
    assert(g.effects.some(f=>f.name==='burst'));
  }
  {
    const {g,p}=fixture(), front=enemy(g,200), far=enemy(g,275),back=enemy(g,-63);
    assert(g.command('special',{right:true}));
    assert.equal(p.act.jack,'dash');
    step(g,44);
    assert(front.hp<500&&far.hp<500);
    assert.equal(back.hp,500);
    assert.equal(p.heldWeapon248,null);
    assert.equal(W.drops(g).length,0);
  }
});

test('all aerial inputs select distinct attacks, confirm damage, and return to ground',()=>{
  for(const [move,launch,input,distance] of [
    ['airSword',{}, {},66],['dropkick',{right:true},{right:true},112],['dive',{right:true},{down:true},86]
  ]){
    const {g,p}=fixture();
    const e=enemy(g,distance);
    g.command('jump',launch);
    step(g,7,launch);
    assert(p.jump>0);
    assert(g.command('attack',input));
    assert.equal(p.act.jack,move);
    step(g,65);
    assert.equal(p.jump,0);
    assert(e.hp<500,move);
    if(move==='dive')assert.equal(p.kneeFollowTarget,e);
  }
});

test('front and rear grapples stay paired through their contacts and release cleanly',()=>{
  const layouts=[
    [false,{},'attack','shock',6],
    [false,{left:true},'attack','suplex',1],
    [false,{right:true},'attack','knife',5],
    [true,{right:true},'attack','vault',1],
    [true,{left:true},'attack','bolts',4],
    [false,{},'special','heel',2],
  ];
  for(const [rear,input,key,move,count] of layouts){
    for(const dir of [-1,1]){
      const {g,p}=fixture(), e=enemy(g,37*dir);
      p.dir=dir;
      assert(g.acquireGrab(e,rear));
      assert(g.command(key,dir>0?input:{left:input.right,right:input.left}));
      const action=p.act;
      assert.equal(action.jack,move);
      step(g,17);
      assert.equal(e.heldBy,p);
      assert.equal(e.y,p.y);
      assert.equal(e.pairVisual?.owner,p);
      step(g,109);
      assert.equal(g.events.filter(x=>x.type==='hit'&&!x.player).length,count,move);
      assert(!e.heldBy&&!e.pairVisual&&!p.hold&&!p.jackPair&&!p.grappleZ);
      if(move==='bolts')assert.equal(g.events.filter(x=>x.type==='jackProjectionBolt').length,3);
    }
  }
});

test('paired finish settles a defeated target once and interruption clears the paired state',()=>{
  const {g,p}=fixture(), e=enemy(g,37,'thug',5);
  assert(g.acquireGrab(e,false));
  g.command('attack',{right:true});
  step(g,100);
  assert.equal(e.hp,0);
  assert.equal(g.kills,1);
  assert(!e.heldBy&&!p.hold&&!e.pairVisual);
  const v=enemy(g,37);
  assert(g.acquireGrab(v,false));
  g.command('attack');
  step(g,12);
  g.knockDown(p,-1);
  step(g,2);
  assert(!v.heldBy&&!p.jackPair&&!v.pairVisual);
});

test('Attack hold activates ten seconds of armor, 15% outgoing and 40% incoming modifiers',()=>{
  const {g,p}=fixture(),e=enemy(g,63);
  step(g,66,{attack:true});
  step(g,1);
  assert.equal(p.act?.jack,'armor');
  assert(Math.abs(p.jackArmorUntil-g.time-10)<.04);
  const hp=p.hp,ehp=e.hp;
  p.inv=0;e.inv=0;
  assert(g.damage(p,20,-1,true,{attacker:e}));
  assert(Math.abs((hp-p.hp)-18*.6)<1e-6);
  assert.equal(p.down,0);
  assert.equal(p.act?.jack,'armor');
  assert(g.damage(e,20,1,false,{attacker:p}));
  assert.equal(ehp-e.hp,23);
  step(g,605);
  assert(!N.JackTaylor.buff(g));
});

test('timed shield stops a melee attack and recoils its source; a late shield can be punished',()=>{
  for(const [phase,protects] of [[.09,true],[.31,false]]){
    const {g,p}=fixture(),e=enemy(g,63);
    assert(g.command('dodge'));
    strikeAt(g,e,'hook',phase);
    step(g,22);
    assert.equal(g.events.some(x=>x.type==='jackShieldDeflect'),protects);
    assert.equal(p.hp===p.maxHp,protects);
    if(protects){assert.equal(e.act,null);assert(e.stun>0);}
  }
});

test('R1 handles punches, kicks, and weapon swings through distinct counter outcomes',()=>{
  for(const [attack,expected] of [['hook','arm'],['kick','leg'],['knife','knife']]){
    const {g,p}=fixture(),e=enemy(g,65,attack==='knife'?'knifeThug':'thug',60);
    strikeAt(g,e,attack);
    assert(g.command('counter'));
    step(g,83);
    assert.equal(p.hp,p.maxHp);
    if(expected==='knife'){
      assert.equal(p.heldWeapon248.kind,'knife');
      assert.equal(e.weapon,null);
      assert.equal(W.drops(g).length,0);
    }else assert(e.injuries185?.[expected]?.until>g.time);
  }
});

test('all eligible heroes release weapons once; seeded drops retain identity and breaks invalidate it',()=>{
  for(const hero of Object.keys(N.HEROES)){
    if(hero==='forest')continue;
    for(const seed of [1,9000]){
      const {g,p}=fixture(hero,seed);
      assert(W.equip(g,'pipe'));
      const w=p.heldWeapon248;
      w.uses=3;
      g.knockDown(p,1);
      g.knockDown(p,1);
      assert.equal(p.heldWeapon248,null);
      assert.equal(g.weaponRun248.rolls,1);
      if(seed===1){
        assert.equal(W.drops(g).length,0);
        assert.equal(w.uses,0);
        assert(!W.equip(g,w));
        assert.equal(g.effects.filter(f=>f.kind==='weaponShard269').length,8);
      }else{
        assert.equal(W.drops(g)[0],w);
        assert.equal(w.uses,3);
        step(g,153);
        Object.assign(p,{x:w.x,y:w.y,cd:0,inv:0});
        assert(g.command('pickup'));
        step(g,38);
        assert.equal(p.heldWeapon248,w);
        assert.equal(W.drops(g).length,0);
      }
    }
  }
});

test('seeded knockdown and enemy defeat samples converge on 50% and 40%',t=>{
  const {g,p}=fixture('jack',0x2d6a7f11);
  let survivors=0;
  for(let i=0;i<12000;i++){
    p.down=0;
    W.equip(g,'knife');
    const w=p.heldWeapon248;
    g.knockDown(p,1);
    if(w.uses){
      survivors++;
      W.destroy(g,w,0,0,0,false);
    }
    g.effects.length=0;
    g.events.length=0;
  }
  const {g:k}=fixture('jack',0x3186a7b1);
  let drops=0;
  for(let i=0;i<6000;i++){
    const e=enemy(k,95,'knifeThug',1);
    k.enemyDrop(e);
    k.enemyDrop(e);
    if(W.drops(k).length){
      drops++;
      W.destroy(k,W.drops(k)[0],0,0,0,false);
    }
    k.enemies.length=0;
    k.items.length=0;
  }
  t.diagnostic(survivors+'/12000 survived; '+drops+'/6000 enemy weapons dropped');
  assert(Math.abs(survivors/12000-.5)<.02);
  assert(Math.abs(drops/6000-.4)<.02);
});

test('checkpoint retry and browser save/load cannot restore a spent charge or a destroyed weapon',()=>{
  const {g,p}=fixture();
  W.equip(g,'knife');
  const w=p.heldWeapon248, id=w.id;
  const before=JSON.parse(JSON.stringify(g.saveEnvironment156()));
  enemy(g,92);
  assert(g.command('attack'));
  step(g,55);
  assert.equal(w.uses,4);
  g.reset(g.zone);
  assert.equal(g.player.heldWeapon248.id,id);
  assert.equal(g.player.heldWeapon248.uses,4);
  const fresh=fixture().g;
  fresh.loadEnvironment156(before);
  assert.equal(fresh.player.heldWeapon248.id,id);
  assert.equal(fresh.player.heldWeapon248.uses,4);
  W.destroy(g,g.player.heldWeapon248,g.player.x,g.player.y);
  fresh.loadEnvironment156(before);
  assert.equal(fresh.player.heldWeapon248,null);
  assert.equal(W.drops(fresh).length,0);
});

test('eligible enemies can recover a surviving weapon without adding charges or a new ID',()=>{
  const {g,p}=fixture();
  W.equip(g,'knife');
  const w=p.heldWeapon248;
  w.uses=2;
  g.knockDown(p,1);
  const e=enemy(g,23,'thug');
  e.cd=0;
  step(g,51);
  assert.equal(e.recoveredWeapon248,w);
  assert.equal(e.weapon,'knife');
  assert.equal(w.uses,2);
  assert.equal(W.drops(g).length,0);
  assert(W.canSteal(g,e));
  assert.equal(W.steal(g,e),w);
  assert(W.equip(g,w));
  assert.equal(p.heldWeapon248.uses,2);
});

test('normal damage, swing rate, missed hits, enhanced throws and single-commit Blitz charges',()=>{
  const compare=['niko','jack'].map(hero=>{
    const {g,p}=fixture(hero);
    W.equip(g,'knife');
    const e=enemy(g,93);
    assert(g.command('attack'));
    const startup=p.act.profile249.startup;
    step(g,55);
    assert.equal(p.heldWeapon248.uses,4);
    const damage=500-e.hp;
    e.hp=0;
    assert(g.command('pickup'));
    step(g,15);
    const q=g.thrownWeapons248[0];
    assert(q);
    return {damage,startup,speed:q.speed248,throwDamage:q.damage248};
  });
  assert(Math.abs(compare[0].startup/compare[1].startup-1.10)<1e-8);
  assert.equal(compare[1].damage/compare[0].damage,1.10);
  assert.equal(compare[1].speed/compare[0].speed,1.25);
  assert(Math.abs(compare[1].throwDamage/compare[0].throwDamage-1.15)<1e-8);
  {
    const {g,p}=fixture(),e=enemy(g,91);
    W.equip(g,'knife');
    g.command('attack');
    step(g,55);
    assert.equal(e.hp,478);
    assert.equal(p.heldWeapon248.uses,4);
  }
  {
    const {g,p}=fixture(),a=enemy(g,133),b=enemy(g,159);
    W.equip(g,'bat');
    assert(g.command('attack',{run:true}));
    step(g,55);
    assert(a.hp<500&&b.hp<500);
    assert.equal(p.heldWeapon248.uses,2);
    assert.equal(g.command('attack',{run:true}),false);
    assert.equal(g.command('unique'),false);
  }
  {
    const {g,p}=fixture();
    W.equip(g,'pipe');
    enemy(g,400);
    assert(g.command('attack',{run:true}));
    step(g,60);
    assert.equal(p.heldWeapon248.uses,5);
  }
});

test('all three full-charge specials spend the physical weapon once and play its break effect',()=>{
  for(const kind of ['knife','pipe','chain']){
    const {g,p}=fixture(),e=enemy(g,kind==='pipe'?101:117);
    const back=kind==='chain'?enemy(g,-112):null;
    W.equip(g,kind);
    const w=p.heldWeapon248;
    w.uses=4;
    assert.equal(g.command('special'),false);
    assert.equal(p.heldWeapon248,w);
    w.uses=5;
    assert(g.command('special'));
    const a=p.act;
    assert.equal(p.heldWeapon248,null);
    assert.equal(w.uses,0);
    step(g,62);
    assert(e.hp<500);
    if(kind==='pipe')assert(a.jackTripTargets.has(e.id));
    if(back)assert(back.hp<500);
    assert.equal(g.events.filter(x=>x.type==='weaponBreak248').length,1);
    assert(!W.equip(g,w));
  }
});

test('physical protection and Jesse’s gun fallback coexist with the shared inventory',()=>{
  const {g,p}=fixture();
  const jesse=enemy(g,72,'robber',65);
  const knife=W.steal(g,jesse);
  assert(knife);
  N.Jesse213.inventory(g,jesse);
  assert.equal(jesse.hasKnife,false);
  assert(jesse.ammo>0);
  const boss=enemy(g,86,'boss',300);
  boss.weapon='pipe';
  assert(!W.disarm(g,boss,true));
  assert.equal(boss.weapon,'pipe');
  const original=enemy(g,93,'knifeThug',60);
  const stolen=W.steal(g,original);
  assert(W.equip(g,stolen));
  g.knockDown(p,1);
  g.enemyDrop(original);
  assert.equal(W.drops(g).filter(q=>q.id===stolen.id).length,1);
});
