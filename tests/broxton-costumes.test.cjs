'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup(preference, unavailable = null) {
  const state = {preference, preview: [], calls: []};
  const field = {addEventListener(_, change) { this.change = change; }};
  const panel = {hidden: true, querySelector: () => field};
  const ctx = {
    save() {}, restore() {}, translate() {}, scale() {}, clearRect() {},
    drawImage(image, ...args) { state.calls.push([image.src, ...args]); }
  };
  const preview = {width: 88, height: 112, getContext: () => ctx};
  const sandbox = vm.createContext({
    document: {getElementById: id => id === 'broxtonCostumeChoice' ? panel : preview},
    Image: class {set src(path) {
      this.path = path;
      queueMicrotask(() => path === unavailable ? this.onerror() : this.onload());
    } get src() { return this.path; }},
    localStorage: {
      getItem: () => state.preference,
      setItem: (key, value) => { assert.equal(key, 'urban-fracture-broxton-costume'); state.preference = value; }
    },
    NeonCombat: {actor: type => ({type})},
    PolishedSprites: {ready: Promise.resolve()}
  });
  for (const name of ['broxton359-data.js', 'broxton-costume-art.js', 'broxton-costume.js']) {
    vm.runInContext(fs.readFileSync('dist/' + name, 'utf8'), sandbox, {filename: name});
  }
  return {state, field, panel, ctx, ...sandbox};
}

test('Broxton starts in Navy Tank and can carry a saved alternate into play', async () => {
  const {BroxtonCostume: costume, state, field, panel} = setup();
  const game = {selectedHero: 'broxton', player: {type: 'broxton'}, playing: false};
  await costume.ready;
  costume.mount(game, (_, actor) => state.preview.push(actor.broxtonCostume));
  await Promise.resolve();
  assert.equal(panel.hidden, false);
  assert.equal(field.value, 'default');
  assert.equal(costume.hooded(game.player), false);
  costume.mount.toggle();
  assert.equal(state.preference, 'burgundy-hood');
  assert.equal(state.preview.at(-1), 'burgundy-hood');
  assert.equal(costume.hooded(game.player), true);
  assert.equal(costume.hooded({...game.player, broxtonCostume: 'default'}), false);
  assert.equal(costume.hooded({type: 'bruno'}), false);
  game.playing = true;
  costume.mount.sync();
  assert.equal(panel.hidden, true);
  costume.mount.toggle();
  assert.equal(state.preference, 'burgundy-hood');
  const fresh = setup(state.preference).BroxtonCostume;
  await fresh.ready;
  assert.equal(fresh.hooded(game.player), true);
  game.playing = false;
  costume.mount.sync();
  field.value = 'default';
  field.change();
  assert.equal(costume.hooded(game.player), false);
  game.selectedHero = 'reina';
  costume.mount.sync();
  assert.equal(panel.hidden, true);
});

test('every registered action, gait, call, and pin has an alternate pose with bounded source coordinates', async () => {
  const {BroxtonCostume: costume, BroxtonCostumeArt: art, Broxton359Data: data, state, ctx} = setup();
  assert(await costume.ready);
  function check(path, key) {
    const entry = art[path];
    const header = fs.readFileSync('dist/' + entry.path);
    assert.equal(header.toString('ascii', 12, 16), 'VP8X');
    const atlasWidth = 1 + header.readUIntLE(24, 3);
    const atlasHeight = 1 + header.readUIntLE(27, 3);
    const [[sx, sy, sw, sh], [ox, oy, ow, oh]] = entry.frames[key];
    assert.ok(sx >= 0 && sy >= 0 && sw > 0 && sh > 0, key);
    assert.ok(sx + sw <= atlasWidth && sy + sh <= atlasHeight, key);
    assert(costume.paint(ctx, path, key, 19, 23, .7, .9), key);
    assert.deepEqual(state.calls.at(-1), [entry.path, sx, sy, sw, sh, 19 + ox * .7, 23 + oy * .9, ow * .7, oh * .9]);
  }
  for (const [key, frame] of Object.entries(data.frames)) check(data.sheets[frame.sheet], key);
  for (const [mode, gait] of Object.entries(data.gaits)) gait.frames.forEach((_, i) => check(gait.src, mode + '/' + i));
  for (let i = 0; i < 24; i++) check('assets/broxton366/call.webp', i);
  for (const look of ['navy', 'burgundy']) check('assets/wrestling-arena/pin-heroes.avif', look);
});

test('incomplete alternate art safely keeps the primary costume available', async () => {
  const {BroxtonCostume: costume, field} = setup('burgundy-hood', 'assets/broxton-costumes/walk.webp');
  assert.equal(await costume.ready, false);
  const player = {type: 'broxton'};
  costume.mount({selectedHero: 'broxton', player, playing: false}, () => {});
  assert.equal(field.disabled, true);
  assert.equal(field.value, 'default');
  assert.equal(costume.hooded(player), false);
});
