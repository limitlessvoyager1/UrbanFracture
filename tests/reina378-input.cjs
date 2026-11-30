'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { load } = require('../tools/qa242/runtime.cjs');
const { Reader } = require('../dist/gamepad.js');

function fixture(entry) {
  const { N, sb } = load(378);
  const g = new N.Brawler();
  g.selectHero('reina');
  N.Practice282.setup(g, { id: 'thug', scene284: 'restaurant' });
  g.enemies = [];
  g.ai = g.reinforce = () => {};
  g.player.defense = 100;
  g.player.dir = 1;
  g.player.cd = 0;
  let pads = [];
  Object.assign(sb, {
    game: g,
    held: {},
    padReader: new Reader(),
    navigator: { getGamepads: () => pads },
    document: { hidden: false, querySelector: () => null, hasFocus: () => true },
    started: true, paused: false, windowFocused: true, ready: true,
    padNeutral: false, padConnected: false, padUsed: false, sceneMenuOpen: false,
    cityCampaignUI: null, devRelease268: false, devChord268: false, tacticsMenu173: null,
    $1: null, $7: true, $35: 0, $30: 0
  });
  const source = fs.readFileSync('dist/' + entry, 'utf8');
  const poll = source.slice(source.indexOf('function pollGamepad('), source.indexOf('const images={}'));
  const key = source.match(/^function key\(.*$/m)[0];
  vm.runInContext('function getControllerProfiles(){} function controllerNotice(){}\n' + poll + '\n' + key, sb);
  return {
    g, N, key: sb.key,
    sample(buttons, axes, mapping, id) {
      pads = [{
        index: 0, id, mapping, connected: true, axes,
        buttons: Array.from({ length: 18 }, (_, i) => ({ pressed: buttons.includes(i), value: buttons.includes(i) ? 1 : 0 }))
      }];
      const input = sb.pollGamepad();
      g.tick(1 / 60, input);
      return input;
    }
  };
}

for (const entry of ['game.js', 'game360.js']) {
  for (const [mapping, id] of [['standard', 'DualSense USB'], ['', 'Sony Wireless Controller'], ['standard', 'Xbox 360 Controller (DSX)']]) {
    const { g, sample } = fixture(entry);
    const p = g.player;
    const attack = mapping === '' ? 0 : 2;
    const send = (buttons, x = 0) => sample(buttons,
      mapping === '' ? [x, 0, 0, 0, 0, 0, 0, 0, 0, 1.28] : [x, 0], mapping, id);
    send([]);
    send([7]);
    assert.equal(p.act?.name, 'swordDraw378', entry + ' ' + id);
    assert.equal(p.defense, 90);
    for (let frame = 0; frame < 65; frame++) send([]);
    const x = p.x;
    for (let frame = 0; frame < 18; frame++) {
      assert.equal(send([4], -.9).block, true);
      assert.equal(p.dir, 1);
      assert.equal(p.blocking, false);
    }
    assert.ok(p.x < x);
    send([]);
    send([attack], .9);
    send([], .9);
    assert.equal(p.act?.stanceAttack381, 'sweep');
    for (let frame = 0; frame < 75; frame++) send([]);
    for (const [button, input] of [[5, 'counter'], [6, 'grab']]) {
      assert.equal(send([button])[input], true);
      assert.equal(p.act, null);
      send([]);
    }
    for (let frame = 0; frame < 62; frame++) send([attack]);
    send([]);
    assert.equal(p.act?.stanceAttack381, 'spin');
    assert.equal(p.defense, 50);
    send([mapping === '' ? 2 : 1]);
    assert.equal(p.act?.name, 'stanceRecovery381');
    assert.equal(g.player.defense, 50);
    assert.equal(g.player.swordStance378.phase, 'off');
  }
  const { g, key } = fixture(entry);
  key('unique', true);
  key('unique', false);
  for (let frame = 0; frame < 65; frame++) g.tick(1 / 60, {});
  key('attack', true);
  key('attack', false);
  assert.equal(g.player.act?.stanceAttack381, 'rise');
  assert.equal(g.player.defense, 80);
  key('dodge', true);
  assert.equal(g.player.swordStance378.phase, 'off');
  assert.equal(g.player.act?.name, 'stanceRecovery381');
}
console.log('PASS378 input: keyboard and simulated DualSense standard, raw Sony and DSX on both entry points');
