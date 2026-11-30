'use strict';
const assert = require('node:assert/strict');
const { load } = require('../tools/qa242/runtime.cjs');
const { N } = load(399, { publishedDowntown: true });
const O = N.Orion205;
const move = O.config.moves.blast;

function start(dir, type = 'thug', hp = 500) {
  const g = new N.Brawler();
  g.selectHero('orion');
  N.Practice282.setup(g, { id: 'thug', scene284: 'restaurant' });
  g.ai = g.reinforce = g.reinforceFinancial = () => {};
  Object.assign(g, { pending: [], props: [], items: [], encounters222Enabled: false });
  const p = g.player;
  Object.assign(p, { x: 450, prevX: 450, y: 475, prevY: 475, dir, cd: 0, inv: 0, wakeInv: 0 });
  const e = N.actor(type, p.x + 32 * dir, p.y);
  Object.assign(e, { dir: -dir, hp, maxHp: type === 'enforcer' ? 5000 : hp, activeAt: 0, inv: 0, wakeInv: 0 });
  g.enemies = [e];
  assert(g.acquireGrab(e, false, false, true));
  g.command('attack', dir > 0 ? { right: true } : { left: true });
  assert.equal(p.act?.kind205, 'blast');
  return { g, p, e, a: p.act };
}

for (const hz of [30, 60, 120]) {
  for (const dir of [-1, 1]) {
    for (const type of ['thug', 'knifeThug', 'enforcer']) {
      const { g, p, e, a } = start(dir, type);
      const lane = p.y;
      const event = g.event;
      let bursts = 0;
      g.event = function (kind, ...args) {
        if (kind === 'orionElectricBurst205') bursts++;
        return event.call(this, kind, ...args);
      };
      let released = false;
      let heldShockFrames = 0;
      for (let i = 0; i < hz * 4; i++) {
        g.tick(1 / hz, {});
        assert.equal(e.y, lane);
        if (p.act === a && a.t * 60 >= move.shockAt && !a.released205) {
          assert.equal(e.pairVisual?.action, a);
          assert(lane - e.pairVisual.cy > 140, 'grip stays raised during shock');
          assert.equal(e.hp, 500, 'damage arrives on the release');
          assert.equal(bursts, 0);
          heldShockFrames += 60 / hz;
        }
        if (a.released205 && !released) {
          assert(e.flight?.startZ > 50, 'throw inherits the height of the lift');
          assert(Math.sign(e.flight.to - e.x) === dir, 'throw goes forward');
          assert.equal(e.pairVisual, null);
          assert.equal(e.heldBy, null);
          released = true;
        }
      }
      assert(heldShockFrames >= 45, 'shock has time to read at all tick rates');
      assert(released);
      assert.equal(bursts, 1);
      assert.equal(e.hp, 470);
      assert(!p.act && !p.hold && !e.pairVisual && !e.forestLock125);
      assert(!a.grappleSession119.active);
    }
  }
}

{
  const { g, p, e, a } = start(1, 'thug', 12);
  while (a.t * 60 + 1e-6 < move.release) g.tick(1 / 120, {});
  assert(e.flight, 'a finishing hit still launches the victim');
  for (let i = 0; i < 300; i++) g.tick(1 / 120, {});
  assert(e.hp <= 0 || !g.enemies.includes(e));
  assert(!p.hold && !e.heldBy && !e.pairVisual && !e.forestLock125);
}

{
  const { g, p, e, a } = start(1);
  while (a.t * 60 < 42) g.tick(1 / 120, {});
  O.clean(g, a, true);
  p.act = null;
  for (let i = 0; i < 180; i++) g.tick(1 / 120, {});
  assert(!a.blastBurst205 && !e.flight, 'interrupted hold cannot release later');
  assert(!p.hold && !e.heldBy && !e.pairVisual && !e.forestLock125);
}

{
  const { g, p, e, a } = start(1);
  const neighbor = N.actor('thug', e.x + 90, p.y);
  Object.assign(neighbor, { hp: 500, maxHp: 500, activeAt: 0, inv: 0 });
  g.enemies.push(neighbor);
  while (a.t * 60 + 1e-6 < move.release) g.tick(1 / 120, {});
  assert.equal(neighbor.hp, 491, 'existing nearby electrical chain still applies');
  assert(e.flight && !neighbor.flight, 'blast releases only the grabbed opponent');
}
console.log('PASS Orion electric grab, 18 rate / facing / enemy combinations and release, knockout, chain and interruption cases');

function addEnemy(g, x, y, dir) {
  const e = N.actor('knifeThug', x, y);
  Object.assign(e, { dir, hp: 500, maxHp: 500, activeAt: 0, inv: 0, wakeInv: 0 });
  g.enemies.push(e);
  return e;
}

for (const hz of [30, 60, 120]) for (const dir of [-1, 1]) {
  const { g, p, e, a } = start(dir);
  for (let i = 0; i < hz * 2 && !a.released205; i++) g.tick(1 / hz, {});
  assert(e.flight?.orionElectric205, 'released enemy carries the discharge');
  const finishX = e.flight.to;
  const recipient = addEnemy(g, finishX - dir * 43, e.y, -dir);
  const second = addEnemy(g, finishX - dir * 18, e.y, -dir);
  const offLane = addEnemy(g, recipient.x, e.y + 32, -dir);
  const protectedEnemy = addEnemy(g, recipient.x, e.y, -dir);
  const bossProtected = g.bossProtected;
  g.bossProtected = function (target) {
    return target === protectedEnemy || bossProtected.call(this, target);
  };
  const transfers = [];
  const event = g.event;
  g.event = function (name, data) {
    if (name === 'orionFlightTransfer205') transfers.push(data);
    return event.call(this, name, data);
  };
  for (let i = 0; i < hz; i++) g.tick(1 / hz, {});
  assert(e.landed && !e.flight, 'shock ends with native flight');
  assert.equal(recipient.hp, 490, '4 impact damage and 6 electrical damage');
  assert.equal(second.hp, 490, 'each touched actor is shocked once');
  assert.equal(offLane.hp, 500);
  assert.equal(protectedEnemy.hp, 500);
  assert(recipient.orionHitShock205 && !recipient.orionHitShock205.contact);
  assert.equal(transfers.length, 2);
  assert.equal(transfers[0].from, e.id);
}

for (const dir of [-1, 1]) {
  const { g, p, e, a } = start(dir, 'knifeThug', 80);
  O.clean(g, a, true);
  Object.assign(p, { act: null, cd: 0 });
  Object.assign(e, { x: p.x + dir * 109, down: 0, stun: 0, inv: 0, wakeInv: 0, grabImmune: 0 });
  N.Weapons248.equip(g, 'pipe');
  assert(g.command('attack', {}));
  for (let i = 0; i < 120 && e.hp === 80; i++) g.tick(1 / 120, {});
  assert(e.hp < 80 && !e.landed && e.down > 0, 'real electrified pipe hit starts a fall');
  assert.equal(e.orionHitShock205.fall, e.knockSerial);
  assert(e.orionHitShock205.contact);
  const recipient = addEnemy(g, e.x + dir * 46, e.y, -dir);
  // Isolate the transfer from the weapon sweep that is still in its active window.
  p.act.hits.add(recipient.id);
  const offLane = addEnemy(g, recipient.x, e.y + 32, -dir);
  for (let i = 0; i < 120 && !e.landed; i++) g.tick(1 / 120, {});
  assert(e.landed, 'weapon fall ends at a native landing');
  assert.equal(recipient.hp, 494, 'a weapon knockdown can transfer its remaining charge');
  assert.equal(offLane.hp, 500);
  const afterLanding = addEnemy(g, e.x, e.y, -dir);
  for (let i = 0; i < 20; i++) g.tick(1 / 120, {});
  assert.equal(afterLanding.hp, 500, 'grounded victim can no longer transfer');
}

console.log('PASS Orion charge transfers once per contact, respects depth and protection, and stops at landing');
