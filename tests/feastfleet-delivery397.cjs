'use strict';
const assert = require('node:assert/strict');
const {load} = require('../tools/qa242/runtime.cjs');
const {N,sb} = load(397);
const F = N.FeastFleet397;
const M = N.MasterItems319;
const D = N.PromptDrop325;

function setup() {
  const g = new N.Brawler();
  assert.ok(sb.NeonScenes71.start(g,'hotel-street'));
  g.playing = true;
  g.environment156.setOverride({hour:12,clockPaused:true});
  g.camera = 3360;
  g.zoneClear = true;
  g.enemies = [];
  g.pending = [];
  g.encounter222 = null;
  g.player.x = 3530;
  g.player.y = 480;
  M.state(g).wallet = 30000;
  let snapshot;
  D.bind(g,{read:()=>snapshot,write:value=>{snapshot=value;}});
  return g;
}
const advance = (g, seconds) => {
  for (let i=0; i<Math.ceil(seconds*60); i++) F.advance(g,1/60);
};
function arrive(g) {
  advance(g,46);
  advance(g,2);
  assert.equal(g.feastCourier397?.phase,'wait');
}
function receive(g) {
  g.player.x = 3665;
  g.player.y = 480;
  advance(g,.5);
  assert.equal(F.state(g).order,null);
  assert.ok(F.effect(g));
}

{
  const g = setup();
  const order = F.order(g,'pizza');
  assert.equal(order.courier,'amara');
  assert.equal(M.state(g).wallet,24000);
  g.player.hp = 10;
  g.player.defense = 2;
  g.enemies.push(N.actor('thug',g.camera+1400,480));
  advance(g,46);
  assert.equal(g.feastCourier397,null,'offscreen live enemy delays dispatch');
  g.enemies = [];
  g.pending = [{type:'thug',x:g.camera+975}];
  advance(g,1);
  assert.equal(g.feastCourier397,null,'pending wave delays dispatch');
  g.pending = [];
  advance(g,2);
  assert.equal(g.feastCourier397.phase,'wait');
  assert.equal(g.deployEnemy({type:'thug'}),null,'spawns blocked throughout the visit');
  assert.equal(g.enemies.length,0);
  g.pending.push({type:'thug',at:0,y:480});
  g.reinforce();
  assert.equal(g.pending.length,1,'queued arrival is held while the courier is present');
  assert.equal(g.enemies.length,0);
  receive(g);
  g.pending = [];
  assert.equal(g.player.maxHp,Math.round(F.effect(g).baseHP*1.25));
  assert.equal(g.player.hp,g.player.maxHp);
  assert.equal(g.player.defense,g.player.maxDefense);
  assert.equal(g.feastTip397,600);
  const time = F.effect(g).remaining;
  advance(g,1);
  assert.equal(F.effect(g).remaining,time,'tip menu freezes the bonus');
  assert.equal(F.answerTip(g,true),true);
  assert.equal(M.state(g).wallet,23400);
  assert.equal(F.answerTip(g,true),false,'tip charges exactly once');
  advance(g,4);
  assert.equal(g.feastCourier397,null);
  assert.ok(g.deployEnemy({type:'thug',x:g.player.x+100}),'normal spawns resume after departure');
  g.environmentPaused156 = true;
  advance(g,2);
  const remaining = F.effect(g).remaining;
  g.environmentPaused156 = false;
  g.finScene = {};
  advance(g,2);
  assert.equal(F.effect(g).remaining,remaining,'cutscenes freeze bonus expiry');
  g.finScene = null;
  advance(g,91);
  assert.equal(F.effect(g),null);
  assert.equal(g.player.maxHp,105);
  assert.match(F.orderReason(g),/Order again/);
}

{
  const g = setup();
  F.order(g,'tacos');
  arrive(g);
  g.player.x = g.feastCourier397.right+1;
  advance(g,.1);
  assert.equal(M.state(g).wallet,30000);
  assert.equal(g.feastCourier397,null);
  assert.equal(F.state(g).order,null);
  assert.match(F.orderReason(g),/Order again/);
  advance(g,10);
  assert.equal(M.state(g).wallet,30000,'walk-away refund is not repeated');
}

{
  const g = setup();
  F.order(g,'chicken');
  const snap = D.saved(g);
  const reloaded = setup();
  M.restore(reloaded,snap.economy);
  arrive(reloaded);
  receive(reloaded);
  F.answerTip(reloaded,false);
  const target = N.actor('thug',g.player.x+90,480);
  target.hp = 60;
  target.inv = 0;
  reloaded.damage(target,20,1,false,{attacker:reloaded.player});
  assert.equal(target.hp,36);
}

{
  const g = setup();
  F.order(g,'takeout');
  arrive(g);
  receive(g);
  F.answerTip(g,false);
  const enemy = N.actor('thug',g.player.x+40,480);
  g.player.inv = 0;
  const hp = g.player.hp;
  g.damage(g.player,20,1,false,{attacker:enemy});
  assert.equal(hp-g.player.hp,11); // Native damage scaling rounds the reduced hit.
}

{
  const g = setup();
  F.order(g,'tacos');
  // Use native game ticks for the countdown and arrival.
  for (let i=0; i<2880; i++) g.tick(1/60,{});
  assert.equal(g.feastCourier397?.phase,'wait');
  receive(g);
  F.answerTip(g,false);
  const energy = g.player.defense;
  g.spendDefense(15);
  N.Energy316.pay(g,'standard','fixture');
  assert.equal(g.player.defense,energy);
}
{
  const g = setup();
  F.order(g,'burger');
  advance(g,20);
  const saved = D.saved(g);
  assert.equal(Math.floor(saved.economy.feastFleet397.clock),20);
  const other = setup();
  assert.ok(sb.NeonScenes71.start(other,'bank'));
  other.finScene = null;
  let data = JSON.stringify(saved);
  D.bind(other,{read:()=>data,write:value=>{data=value;}});
  F.restoreSaved(other);
  assert.equal(F.state(other).order,null);
  assert.equal(M.state(other).wallet,30000);
  F.restoreSaved(other);
  assert.equal(M.state(other).wallet,30000,'cross-mission restore cannot duplicate refund');
  assert.equal(F.state(other).cooldown,600);
}
{
  const g = setup();
  F.order(g,'burger');
  arrive(g);
  receive(g);
  F.answerTip(g,false);
  assert.equal(F.effect(g).charges,2);
  const energy = g.player.defense;
  N.Energy316.pay(g,'standard','energy-first fixture');
  assert.ok(g.player.defense < energy);
  assert.equal(F.effect(g).charges,2,'energy-first special cannot use a Burger charge');
  assert.equal(F.waiveHP(g),true);
  assert.equal(F.effect(g).charges,2,'admission check does not spend a charge');
  assert.equal(F.waiveHP(g,true),true);
  assert.equal(F.waiveHP(g,true),true);
  assert.equal(F.waiveHP(g,true),false);
}
{
  const g = setup();
  g.selectHero('broxton');
  g.zoneClear = true; g.playing = true; g.enemies = []; g.pending = [];
  g.encounter222 = null; g.camera = 3360; g.player.x = 3530; g.player.y = 480;
  F.order(g,'burger');
  arrive(g);
  receive(g);
  F.answerTip(g,false);
  const enemy = N.actor('thug',g.player.x+20,g.player.y);
  g.enemies.push(enemy);
  assert.ok(g.acquireGrab(enemy,false,false,true));
  g.player.cd = 0;
  g.player.hp = 15;
  const energy = g.player.defense;
  g.holdAction('special',{down:true});
  assert.equal(g.player.act?.name,'broxPowerSlam');
  assert.equal(g.player.hp,15,'HP-only Power Slam starts below its usual cost');
  assert.equal(g.player.defense,energy);
  assert.equal(F.effect(g).charges,1);
  g.holdAction('special',{down:true});
  assert.equal(F.effect(g).charges,1,'repeated input during the move does not waste a charge');
}
{
  const g = setup();
  const setHour = hour => g.environment156.setOverride({hour,clockPaused:true});
  const closed = /No restaurants are open.*9:00 AM.*1:00 AM/;
  for (const hour of [1,2,8+59/60]) {
    setHour(hour);
    assert.match(F.orderReason(g),closed);
    assert.throws(() => F.order(g,'pizza'),closed);
    assert.equal(M.state(g).wallet,30000);
  }
  for (const hour of [0,59/60,9,23+59/60]) {
    setHour(hour);
    assert.equal(F.orderReason(g),'');
  }
  setHour(59/60);
  F.order(g,'pizza');
  setHour(1);
  g.pending = [{type:'thug',at:0,y:480}];
  advance(g,46);
  assert.equal(g.feastCourier397,null,'accepted order still waits for a safe encounter');
  assert.equal(M.state(g).wallet,24000,'accepted order remains paid');
  g.pending = [];
  advance(g,2);
  assert.equal(g.feastCourier397.phase,'wait','paid order dispatches while ordering is closed');
  receive(g);
  assert.equal(M.state(g).wallet,24000,'handoff does not charge again');
}
{
  const g = setup();
  g.environment156.setOverride({hour:59/60,clockPaused:true});
  F.order(g,'pizza');
  arrive(g);
  const courier = g.feastCourier397;
  g.environment156.setOverride({hour:1,clockPaused:true});
  advance(g,1);
  assert.equal(g.feastCourier397,courier,'closing does not remove a courier on site');
  receive(g);
}
console.log('PASS397 FeastFleet native ordering, handoff, exclusivity, expiry, tip, reload and refund');
