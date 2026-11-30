'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { load } = require('../tools/qa242/runtime.cjs');
const { N } = load(381);
const stance = N.SwordStance378;
const combat = N.SwordCombat381;

function fixture(dir = 1) {
  const g = new N.Brawler();
  g.selectHero('reina');
  N.Practice282.setup(g, { id: 'thug', scene284: 'restaurant' });
  g.ai = g.reinforce = g.reinforceFinancial = () => {};
  g.enemies = [];
  g.pending = [];
  g.props = [];
  g.items = [];
  g.encounters222Enabled = false;
  Object.assign(g.player, { x: 450, prevX: 450, y: 475, prevY: 475, dir, inv: 0, wakeInv: 0, cd: 0, defense: 100 });
  return g;
}
function steps(g, frames, input = {}, hz = 60) {
  for (let j = 0; j < frames; j++) g.tick(1 / hz, input);
}
function enter(g) {
  assert.equal(g.command('unique'), true);
  assert.equal(g.player.defense, 90);
  steps(g, 65);
  assert.equal(stance.state(g.player).phase, 'ready');
}
function enemy(g, dx) {
  const e = N.actor('thug', g.player.x + dx, g.player.y);
  Object.assign(e, { hp: 200, maxHp: 200, inv: 0, wakeInv: 0, activeAt: 0, dir: -Math.sign(dx) });
  g.enemies.push(e);
  return e;
}
function tap(g, input) {
  g.attackInput(true, input);
  return g.attackInput(false, input);
}

test('draw costs exactly 10 energy and cannot borrow health', () => {
  const g = fixture();
  const p = g.player;
  p.defense = 9;
  assert.equal(g.command('unique'), false);
  assert.equal(p.defense, 9);
  assert.equal(p.hp, p.maxHp);
  assert.equal(stance.active(p), false);
  steps(g, 1);
  p.defense = 10;
  assert.equal(g.command('unique'), true);
  assert.equal(p.defense, 0);
});

for (const dir of [-1, 1]) {
  const forward = dir > 0 ? { right: true } : { left: true };
  const retreat = dir > 0 ? { left: true } : { right: true };

  test('facing lock leaves guard disabled and prevents a retreat turn toward ' + -dir, () => {
    const g = fixture(dir);
    const p = g.player;
    enter(g);
    const e = enemy(g, dir * 90);
    g.directionInput(-dir);
    steps(g, 24, { ...retreat, block: true });
    assert.ok((p.x - 450) * dir < -20);
    assert.equal(p.dir, dir);
    assert.equal(p.blocking, false);
    assert.equal(stance.state(p).mode, 'backward');
    steps(g, 24, retreat);
    assert.equal(p.dir, -dir);
    g.damage(p, 8, dir, false, { attacker: e });
    assert.ok(p.hp < p.maxHp);
    assert.equal(stance.active(p), false);
  });

  for (const [key, input] of [['rise', {}], ['rise', retreat], ['sweep', forward]]) {
    test(key + ' tap resolves from the current facing ' + dir + ' and awards zero energy', () => {
      const g = fixture(dir);
      enter(g);
      const e = enemy(g, dir * 90);
      const p = g.player;
      assert.equal(tap(g, input), true);
      assert.equal(p.act.stanceAttack381, key);
      const m = combat.moves[key];
      assert.equal(p.defense, 90 - m.cost);
      steps(g, m.startup - 1);
      assert.equal(e.hp, 200);
      assert.equal(p.x, 450);
      steps(g, m.active + 25);
      assert.equal(e.hp, 200 - m.damage);
      assert.equal(p.hp, p.maxHp);
      assert.equal(p.defense, 90 - m.cost);
      assert.equal(p.dir, dir);
      assert.ok(Math.abs(p.x - (key === 'sweep' ? 450 - dir * 120 : 450)) < 1e-6);
    });
  }

  for (const hz of [30, 60, 120]) {
    test('one-second spin, front-only contacts and no meter gain at ' + hz + ' Hz facing ' + dir, () => {
      const g = fixture(dir);
      enter(g);
      const front = enemy(g, dir * 95);
      const rear = enemy(g, -dir * 95);
      const p = g.player;
      steps(g, hz, { attack: true }, hz);
      assert.equal(p.act, null);
      assert.equal(p.defense, 90);
      g.tick(1 / hz, {});
      assert.equal(p.act.stanceAttack381, 'spin');
      assert.equal(p.inv, 0);
      assert.equal(p.defense, 60);
      steps(g, Math.ceil(29 * hz / 60), {}, hz);
      assert.equal(front.hp, 200 - combat.moves.spin.damage);
      assert.equal(rear.hp, 200);
      assert.equal(p.defense, 60);
    });
  }
}

test('a guard blocks the forward sweep without refunding energy or canceling the backstep', () => {
  const g = fixture();
  enter(g);
  const p = g.player;
  const e = enemy(g, 90);
  p.defense = 25;
  tap(g, { right: true });
  const action = p.act;
  steps(g, combat.moves.sweep.startup - 1);
  e.dir = -1;
  e.blocking = true;
  action.t = combat.moves.sweep.startup / 60;
  g.advanceHeroAction(p, action, 1 / 60);
  assert.equal(action.result381, 'block');
  steps(g, 32);
  assert.equal(e.hp, 200);
  assert.equal(p.defense, 15);
  assert.ok(Math.abs(p.x - 330) < 1e-6);
});

test('sub-second release taps, and hitting an armed or charging Reina interrupts', () => {
  const g = fixture();
  enter(g);
  const p = g.player;
  const e = enemy(g, 90);
  steps(g, 59, { attack: true });
  g.tick(1 / 60, {});
  assert.equal(p.act.stanceAttack381, 'rise');
  g.damage(p, 8, -1, false, { attacker: e });
  assert.equal(stance.active(p), false);
  assert.ok(!p.act?.stanceAttack381);

  const charge = fixture();
  enter(charge);
  steps(charge, 32, { attack: true });
  charge.damage(charge.player, 8, -1, false, { attacker: enemy(charge, 90) });
  steps(charge, 90, { attack: true });
  steps(charge, 1);
  assert.equal(stance.active(charge.player), false);
  assert.equal(charge.player.defense, 90);
  assert.equal(charge.player.act, null);
});

test('spin can be interrupted during startup, active frames and recovery', () => {
  for (const frame of [4, 14, 22]) {
    const g = fixture();
    enter(g);
    const p = g.player;
    steps(g, 60, { attack: true });
    g.attackInput(false, {});
    steps(g, frame);
    g.damage(p, 8, 1, false, { attacker: enemy(g, -75) });
    assert.ok(p.hp < p.maxHp);
    assert.equal(stance.active(p), false);
    assert.ok(!p.act?.stanceAttack381);
  }
});

test('sweep backstep stops at an obstacle and still follows through after a miss', () => {
  const g = fixture();
  enter(g);
  g.props.push({ x: 370, y: 475, solid: true, hp: 100 });
  assert.equal(tap(g, { right: true }), true);
  steps(g, 75);
  assert.ok(g.player.x < 450 && g.player.x >= 408);
});

test('crescent costs both resources, steps forward, and returns to idle', () => {
  const g = fixture();
  enter(g);
  const p = g.player;
  const e = enemy(g, 110);
  for (const [energy, hp] of [[39, p.maxHp], [40, 15]]) {
    p.defense = energy;
    p.hp = hp;
    assert.equal(g.command('special'), false);
    assert.equal(p.defense, energy);
    assert.equal(p.hp, hp);
  }
  p.defense = 70;
  p.hp = 65;
  assert.equal(g.command('special'), true);
  assert.equal(p.act.stanceAttack381, 'crescent');
  assert.equal(p.defense, 30);
  assert.equal(p.hp, 50);
  steps(g, 60);
  assert.ok(p.x > 450);
  assert.equal(e.hp, 200 - combat.moves.crescent.damage);
  steps(g, 45);
  assert.equal(stance.active(p), false);
  assert.equal(p.act, null);
  assert.equal(p.defense, 30);
});

test('underfunded tap or charge produces no attack or debit', () => {
  const g = fixture();
  enter(g);
  g.player.defense = 9;
  assert.equal(tap(g, {}), false);
  assert.equal(g.player.defense, 9);
  g.player.defense = 29;
  steps(g, 60, { attack: true });
  assert.equal(g.attackInput(false, {}), false);
  assert.equal(g.player.defense, 29);
  assert.equal(g.player.act, null);
});

test('Circle cancels immediately during drawing, movement, charges, attacks, and sheathing', () => {
  for (const phase of ['draw', 'ready', 'turn', 'charge', 'attack', 'crescent', 'sheath']) {
    const g = fixture();
    const p = g.player;
    if (phase === 'draw') g.command('unique');
    else enter(g);
    if (phase === 'turn') steps(g, 1, { left: true });
    if (phase === 'charge') steps(g, 60, { attack: true });
    if (phase === 'attack') tap(g, { right: true });
    if (phase === 'crescent') g.command('special');
    if (phase === 'sheath') g.command('unique');
    assert.equal(stance.state(p).phase, phase === 'charge' ? 'ready' : phase === 'crescent' ? 'attack' : phase);
    const e = enemy(g, 90);
    const energy = p.defense;
    const health = p.hp;
    assert.equal(g.command('dodge'), true);
    assert.equal(stance.active(p), false);
    assert.equal(p.act?.name, ['attack', 'crescent'].includes(phase) ? 'stanceRecovery381' : undefined);
    assert.equal(p.inv, 0);
    assert.equal(p.defense, energy);
    assert.equal(p.hp, health);
    if (phase === 'charge') steps(g, 4, { attack: true });
    steps(g, 95);
    assert.equal(p.act, null);
    assert.equal(e.hp, 200);
    assert.equal(p.defense, energy);
  }
});

test('R2 defers sheathing until the current attack ends', () => {
  const g = fixture();
  enter(g);
  tap(g, {});
  const action = g.player.act;
  g.command('unique');
  assert.equal(g.player.act, action);
  assert.equal(stance.state(g.player).exitRequested, true);
  steps(g, 90);
  assert.equal(stance.active(g.player), false);
});

test('native German suplex keeps its pair rig and releases cleanly', () => {
  const g = fixture();
  const p = g.player;
  const e = enemy(g, -40);
  g.acquireGrab(e, true, false, true);
  g.command('attack', { left: true });
  const a = p.act;
  assert.ok(a?.german123 && a.restored381 && !a.pair.pose301 && !a.grapple301);
  steps(g, 30);
  assert.ok(e.pairVisual?.contact123);
  assert.ok(Math.abs(e.pairVisual.cy - N.ReinaGerman123.sample(a.pair, a.t).cy) < 1e-6);
  steps(g, 100);
  assert.ok(!p.hold && !e.heldBy && !e.pairVisual);
});
