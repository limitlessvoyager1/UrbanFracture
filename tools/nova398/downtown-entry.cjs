'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {load} = require('../qa242/runtime.cjs');

const html = fs.readFileSync('dist/downtown360.html', 'utf8');
const heroIds = [...html.matchAll(/<button[^>]+data-hero="([^"]+)"/g)].map(match => match[1]);
const entry = html.match(/<script src="(game360\.js)\?v=[^"]+"/)[1];
const noop = () => {};

function boot(savedHero, savedCostume, savedReinaCostume) {
  const {sb} = load(398);
  const context = new Proxy({}, {get: (object, key) => object[key] ?? noop});
  function element() {
    return {
      attributes: {}, dataset: {}, options: [], style: {},
      replaceChildren(...children) { this.options = children; },
      setAttribute(key, value) { this.attributes[key] = value; },
      addEventListener: noop, append: noop, focus: noop, getContext: () => context
    };
  }
  const buttons = heroIds.map(hero => ({...element(), dataset: {hero}}));
  const elements = {};
  const listeners = {};
  const storage = new Map([
    ['neon-knuckle-hero', savedHero],
    ['urban-fracture-nova-costume', savedCostume],
    ['urban-fracture-reina-costume', savedReinaCostume]
  ]);
  let pads = [];
  Object.assign(sb, {
    Environment217: {...sb.Environment217, mount: noop},
    window: sb, document: {
      querySelector: selector => elements[selector] ??= element(),
      querySelectorAll: selector => selector === '[data-hero]' ? buttons : [],
      createElement: element, addEventListener: noop
    },
    addEventListener: (type, callback) => { listeners[type] = callback; },
    Image: class {},
    HTMLButtonElement: class {},
    localStorage: {
      getItem: key => storage.get(key),
      setItem: (key, value) => storage.set(key, value)
    },
    matchMedia: () => ({matches: true}),
    navigator: {getGamepads: () => pads},
    NovaCostume: {
      ready: Promise.resolve(true),
      available: true,
      selectPlayer(predicate) { this.selected = predicate; }
    },
    ReinaCostume: {
      ready: Promise.resolve(true),
      available: true,
      selectPlayer(predicate) { this.selected = predicate; }
    },
    PolishedSprites: {ready: new Promise(noop)},
    requestAnimationFrame: noop
  });
  function script(file) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, {filename: file});
  }
  for (const file of ['downtown-rooms350.js', 'downtown345.js', 'gamepad.js', entry]) script(file);
  const run = source => vm.runInContext(source, sb);
  run('ready = true');
  function pad(button, {id, mapping}) {
    pads = [{
      id, index: 0, mapping, connected: true, axes: [0, 0, 0, 0],
      buttons: Array.from({length: 18}, (_, index) => ({
        pressed: index === button, value: Number(index === button)
      }))
    }];
    run('pollGamepad()');
  }
  return {buttons, elements, listeners, pad, run, storage, game: sb.DowntownRuntime345};
}

const mouse = boot();
assert.deepEqual(mouse.buttons.filter(button => !button.hidden).map(button => button.dataset.hero),
  ['reina', 'broxton', 'nova', 'orion']);
assert.equal(mouse.game.selectedHero, 'orion');
assert.equal(mouse.elements['#novaCostumeChoice'].hidden, true);
const nova = mouse.buttons.find(button => button.dataset.hero === 'nova');
nova.onclick();
assert.equal(mouse.elements['#novaCostumeChoice'].hidden, false);
assert.equal(mouse.elements['#novaCostume'].value, 'default');
mouse.elements['#novaCostume'].value = 'tracksuit';
mouse.elements['#novaCostume'].onchange();
assert.equal(mouse.storage.get('urban-fracture-nova-costume'), 'tracksuit');
assert.equal(nova.attributes['aria-pressed'], 'true');
assert.equal(mouse.elements['#heroChoice'].textContent, 'Skylar Nova selected · 115 HP');
assert.equal(mouse.run('images.novaPortrait.src'), 'assets/nova-portrait398.webp');
assert.ok(fs.existsSync('dist/' + mouse.run('images.novaPortrait.src')));
assert.equal(mouse.game.playing, false);
mouse.elements['#play'].onclick();
assert.equal(mouse.game.player.type, 'nova');
assert.equal(mouse.game.zone, 0);
assert.ok(mouse.game.playing && mouse.game.downtown345);
assert.equal(mouse.elements['#novaCostumeChoice'].hidden, true);
assert.equal(mouse.run('NovaCostume.selected(game.player)'), true);
assert.equal(mouse.run('NovaCostume.selected({...game.player})'), true);
const startX = mouse.game.player.x;
mouse.listeners.keydown({key: 'd', target: {}, preventDefault: noop});
mouse.run('simulationFrame265({...held})');
mouse.listeners.keyup({key: 'd', target: {}, preventDefault: noop});
assert.ok(mouse.game.player.x > startX, 'Nova can walk in the opening scene');
mouse.listeners.keydown({key: 'j', target: {}, preventDefault: noop});
assert.equal(mouse.game.player.act?.name, 'combo', 'Nova can start her native combo');

const keyboard = boot('forest');
keyboard.listeners.keydown({key: 'ArrowLeft', target: {}, preventDefault: noop});
assert.equal(keyboard.game.selectedHero, 'nova');
keyboard.elements['#sceneSelect'].value = 'hotel-street';
keyboard.elements['#play'].onclick();
assert.equal(keyboard.game.player.type, 'nova');
assert.equal(keyboard.game.zone, 2);
keyboard.elements['#retry'].onclick();
assert.equal(keyboard.game.player.type, 'nova');
assert.equal(keyboard.game.zone, 2);
const restored = boot('nova', 'tracksuit');
assert.equal(restored.game.selectedHero, 'nova');
assert.equal(restored.elements['#novaCostume'].value, 'tracksuit');

const reina = boot('reina', 'tracksuit');
assert.equal(reina.elements['#reinaCostumeChoice'].hidden, false);
assert.equal(reina.elements['#novaCostumeChoice'].hidden, true);
const reinaSelect = reina.elements['#reinaCostume'];
assert.equal(reinaSelect.value, 'default');
reinaSelect.value = 'royal-uniform';
reinaSelect.onchange();
assert.equal(reina.storage.get('urban-fracture-reina-costume'), 'royal-uniform');
assert.equal(reina.storage.get('urban-fracture-nova-costume'), 'tracksuit');
reina.elements['#play'].onclick();
assert.equal(reina.game.player.type, 'reina');
assert.equal(reina.run('ReinaCostume.selected({...game.player})'), true);
assert.equal(reina.elements['#reinaCostumeChoice'].hidden, true);
assert.equal(boot('reina', null, 'royal-uniform').elements['#reinaCostume'].value, 'royal-uniform');

for (const device of [
  {id: 'DualSense Wireless Controller', mapping: 'standard', left: 14, start: 9},
  {id: 'Wireless Controller 054c', mapping: '', left: 17, start: 9},
  {id: 'Xbox 360 Controller (DSX)', mapping: 'standard', left: 14, start: 9}
]) {
  const controller = boot();
  controller.pad(-1, device);
  controller.pad(device.left, device);
  assert.equal(controller.game.selectedHero, 'nova', device.id);
  controller.pad(-1, device);
  controller.pad(5, device);
  assert.equal(controller.elements['#novaCostume'].value, 'tracksuit', device.id);
  controller.pad(-1, device);
  controller.pad(device.start, device);
  assert.ok(controller.game.playing, device.id);
  assert.equal(controller.game.player.type, 'nova', device.id);
  const reinaController = boot('reina');
  reinaController.pad(-1, device);
  reinaController.pad(5, device);
  assert.equal(reinaController.elements['#reinaCostume'].value, 'royal-uniform', device.id);
}

console.log('PASS Downtown Nova and Reina costumes, selection, start, retry and three controller mappings');
