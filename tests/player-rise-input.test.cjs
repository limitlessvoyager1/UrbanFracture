const { test } = require('node:test');
const assert = require('node:assert/strict');
const { N } = require('./enemy-rework-runtime.cjs')();

function fixture(hero) {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.reset(0);
  g.enemies = [];
  g.pending = [];
  g.props = [];
  g.ai = g.reinforce = () => {};
  return { g, player: g.player };
}

function finish(g, waiting, hz) {
  for (let i = 0; i < hz * 3 && waiting(); i++) g.tick(1 / hz, {});
  assert(!waiting(), 'recovery completes');
}

function attack(g) {
  g.attackInput(true, { attack: true });
  g.attackInput(false, {});
  assert(g.player.act, 'first attack starts immediately');
}

test('every hero can attack at the end of a normal get-up', () => {
  for (const type of Object.keys(N.HEROES)) {
    const { g, player } = fixture(type);
    g.knockDown(player, 1, 1.45, true);
    assert.equal(player.standingLock, 0, type);
    g.attackInput(true, { attack: true });
    g.attackInput(false, {});
    assert(!player.act && player.down > 0, type);
    finish(g, () => player.down > 0, 60);
    assert.equal(player.recovering, 0, type);
    assert.equal(player.standingLock, 0, type);
    assert.equal(player.wakeSafeUntil189, 0, type);
    assert.equal(player.wakeInv, 0, type);
    assert.equal(player.inv, 0, type);
    assert.equal(player.grabImmune, 0, type);
    attack(g);
  }
});

test('recovery roll protects its animation and immediately returns attack control', () => {
  for (const type of ['reina', 'nova', 'forest', 'niko', 'orion', 'jack']) {
    for (const hz of [30, 60, 120]) {
      const { g, player } = fixture(type);
      g.knockDown(player, 1, 1.45, true);
      g.command('dodge', {});
      assert.equal(player.act?.name, 'roll', type);
      assert(player.wakeInv > 0, type);
      g.attackInput(true, { attack: true });
      g.attackInput(false, {});
      assert.equal(player.act?.name, 'roll', type);
      finish(g, () => player.act?.name === 'roll', hz);
      assert.equal(player.wakeSafeUntil189, 0, type);
      assert.equal(player.wakeInv, 0, type);
      assert.equal(player.inv, 0, type);
      assert.equal(player.grabImmune, 0, type);
      attack(g);
    }
  }
});


test('fresh player and enemy attacks can both start on the first shared tick after get-up', () => {
  const { g, player } = fixture('reina');
  const enemy = N.actor('thug', player.x + 68, player.y);
  enemy.activeAt = 0;
  g.enemies = [enemy];
  g.knockDown(player, -1, 1.45, true);
  g.ai = (actor) => {
    if (!player.down && !actor.act) N.Street209.startMarcusAttack(g, actor, 'combo');
  };
  finish(g, () => player.down > 0, 60);
  assert.equal(player.roseFromKnockdownAt, g.time);
  assert.equal(enemy.act, null);
  assert(N.Audit135.init(g).responseAt <= g.time);
  g.tick(1 / 60, { attack: true });
  assert(player.act);
  assert.equal(enemy.act?.name, 'marcusCombo');
});
