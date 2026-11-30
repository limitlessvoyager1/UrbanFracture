'use strict';
const assert = require('node:assert/strict');
const { load } = require('../tools/qa242/runtime.cjs');
const { N } = load(401, { publishedDowntown: true });
const O = N.Orion205;

function stage(dir) {
  const g = new N.Brawler();
  g.selectHero('orion');
  N.Practice282.setup(g, { id: 'thug', scene284: 'restaurant' });
  g.ai = g.reinforce = g.reinforceFinancial = () => {};
  Object.assign(g, { enemies: [], pending: [], props: [], items: [], encounters222Enabled: false });
  const p = g.player;
  Object.assign(p, { x: 450, prevX: 450, y: 475, prevY: 475, dir, cd: 0, inv: 0, defense: 100 });
  const toward = dir > 0 ? { right: true } : { left: true };
  function enemy(type, distance, depth = 0) {
    const e = N.actor(type, p.x + dir * distance, p.y + depth);
    Object.assign(e, { hp: 500, maxHp: 500, activeAt: 0, inv: 0, wakeInv: 0, dir: -dir });
    g.enemies.push(e);
    return e;
  }
  return { g, p, toward, enemy };
}

for (const hz of [30, 60, 120]) for (const dir of [-1, 1]) {
  for (const start of [.04, .2, .31, .45]) {
    const { g, p, toward, enemy } = stage(dir);
    assert(g.command('jump', toward) !== false);
    for (let i = 0; i < Math.floor(start * hz); i++) g.tick(1 / hz, {});
    const target = enemy('thug', 115), wrongLane = enemy('thug', 100, 55);
    assert(g.command('attack', toward));
    const action = p.act;
    assert.equal(action.kind205, 'airKnee');
    let landingX;
    for (let i = 0; i < hz; i++) {
      g.tick(1 / hz, {});
      assert.equal(p.y, 475);
      if (!p.jump && p.act === action) {
        landingX ??= p.x;
        assert.equal(p.x, landingX, 'no drift during planted recovery');
        assert.equal(N.Orion384.pose(p, g.time).state, 'landing');
        assert.equal(N.Plane304.height(g, p), 0);
      }
    }
    assert.equal(target.hp, 488, 'one knee hit on the reachable target');
    assert.equal(wrongLane.hp, 500);
    assert(landingX != null && !p.act && !p.jump);
  }

  {
    const { g, p } = stage(dir);
    g.command('jump', {});
    for (let i = 0; i < Math.floor(hz * .46); i++) g.tick(1 / hz, {});
    assert(g.command('attack', {}));
    const a = p.act;
    assert.equal(a.kind205, 'airNeutral');
    for (let i = 0; i < hz && p.jump; i++) g.tick(1 / hz, {});
    assert.equal(p.act, a);
    assert.equal(N.Orion384.pose(p, g.time).state, 'landing');
    assert.equal(N.Plane304.height(g, p), 0);
    assert(Math.abs((a.total - a.t) * 60 - 8) < 1e-6);
  }

  {
    const { g, p, toward, enemy } = stage(dir);
    const marcus = enemy('thug', 170), bruno = enemy('enforcer', 240, -27);
    const cutoff = enemy('knifeThug', 320, 31), late = enemy('knifeThug', -100);
    const protectedEnemy = enemy('cop', 250);
    const originalProtected = g.bossProtected;
    g.bossProtected = function (e) { return e === protectedEnemy || originalProtected.call(this, e); };
    const begins = new Map();
    const nativeEvent = g.event;
    g.event = function (name, data) {
      if (name === 'orionBeamHit205') begins.set(data.enemy, (begins.get(data.enemy) || 0) + 1);
      return nativeEvent.call(this, name, data);
    };
    const from = [marcus.x, bruno.x];
    assert(g.command('special', toward));
    const a = p.act;
    assert.equal(a.def228.active, 19.8);
    const visor = O.visor(g, a);
    assert((visor.x - p.x) * dir > 0, 'beam originates at the forward-facing eye');
    let hitCount = 0, enabledLate = false;
    for (let i = 0; i < hz * 3; i++) {
      if (!enabledLate && a.t * 60 + 1e-7 >= 48) {
        late.x = p.x + dir * 280;
        enabledLate = true;
      }
      g.tick(1 / hz, {});
      if (a.beam228?.active) {
        hitCount++;
        assert.equal(a.beam228.radius, 19);
        assert.equal(a.beam228.depth, 30);
        assert.deepEqual(O.visor(g, a), visor, 'visor remains fixed with Orion upright');
      }
      if (p.act === a && a.t * 60 < 31) assert.equal(marcus.hp, 500);
    }
    assert(Math.abs(hitCount - 19.8 * hz / 60) < 1);
    const lastTickTarget = enemy('thug', 210);
    a.t = 51.7 / 60;
    O.advanceSpecial(g, p, a, 0);
    assert(a.beam228.active);
    assert.equal(lastTickTarget.hp, 477);
    a.t = 51.8 / 60;
    O.advanceSpecial(g, p, a, 0);
    assert(!a.beam228.active);
    for (const f of [marcus, bruno, late]) {
      assert.equal(f.hp, 471, f.type+' at '+hz+' Hz facing '+dir+': impact and three burn ticks');
      assert.equal(begins.get(f.id), 1, 'one impact per target');
    }
    assert((marcus.x - from[0]) * dir > 35);
    assert((bruno.x - from[1]) * dir > 20);
    assert.equal(cutoff.hp, 500);
    assert.equal(protectedEnemy.hp, 500);
    assert(!p.act && !a.beam228.active);
  }
}

console.log('PASS Orion aerial contacts, planted recovery, 19.8-frame upright beam, burn, recoil displacement and protection');
