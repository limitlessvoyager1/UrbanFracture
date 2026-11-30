'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(418);
const H = N.Mall236;

function make(k = 0, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g, H.levels[k].id));
  assert.equal(H.section(g), k);
  g.player.hp = g.player.maxHp = 10000;
  return g;
}

function ticks(g, count, input = {}) {
  for (let i = 0; i < count; i++) g.tick(1 / 60, input);
}

function clear(g) {
  const k = H.section(g);
  for (let i = 0; i < 11000; i++) {
    for (const e of g.enemies) {
      if (e.hp <= 0 || e.dormant || e.entry) continue;
      e.inv = e.wakeInv = 0;
      g.damage(e, 99999, 1, true, { attacker: g.player, force: true });
    }
    g.player.inv = 10;
    const next = g.pending[0];
    g.tick(1 / 60, { right: !!next && (!N.LockedBattles222.active(g) || g.player.x < next.at + 8) });
    assert.equal(H.section(g), k);
    if (g.zoneClear && H.settled(g) && N.LockedBattles222.canAdvance(g)
        && (k < 8 || g.mall236.rooms[k]?.rewards)) return;
  }
  assert.fail('Could not clear ' + g.zoneDefinition.name + ' with ' + g.enemiesRemaining + ' remaining');
}

function enter(g, to) {
  const q = H.portals(g).find(item => item.to === to), p = g.player;
  assert(q, 'available native portal to ' + to);
  g.camera = Math.max(0, Math.min(g.zoneDefinition.end - 960, q.x - 350));
  p.x = p.prevX = q.x;
  p.y = p.prevY = q.y;
  ticks(g, 1, { [q.direction]: true });
  assert(g.transition?.mall236, 'directional input starts the transition');
  ticks(g, 84);
  assert.equal(H.section(g), to);
  assert(!g.transition);
}

function progression() {
  for (const [floor, opts, route] of [
    [1, [8, 9], [2, 3, 4]],
    [5, [10, 11], [6, 7]]
  ]) {
    const g = make(0, floor === 1 ? 'orion' : 'reina'), p = g.player, environment = g.environment156;
    assert.deepEqual(Array.from(H.portals(g), q => [q.to,q.direction]), [[5, 'up'], [1, 'right']]);
    enter(g, floor);
    assert.equal(H.portals(g).length, 0);
    clear(g);
    const { enemies, props, encounter222 } = g;

    for (const room of opts) {
      enter(g, room);
      assert(!H.travel(g, floor));
      clear(g);
      const { rewards } = g.mall236.rooms[room];
      assert.deepEqual(Array.from(rewards, it => [it.kind,it.value]), Array.from(H.loot[room], q => [...q]));
      for (const item of rewards) {
        p.x = p.prevX = item.x;
        p.y = p.prevY = item.y;
        g.camera = Math.max(0, Math.min(g.zoneDefinition.end - 960, p.x - 350));
        ticks(g, 4);
        assert(item.gone, 'the native room reward is collected');
      }
      const uncollected = g.items.filter(q => q.mallReward236 === room && !q.gone);
      assert.equal(uncollected.length, 0);
      enter(g, floor);
      assert.equal(g.enemies, enemies);
      assert.equal(g.props, props);
      assert.equal(g.encounter222, encounter222);
      assert(g.mall236.completed.has(room));
      assert(!H.portals(g).some(q => q.to === room));
    }
    for (const next of route) {
      enter(g, next);
      clear(g);
      if (next === 2) assert(g.props.every(q => q.solid), 'department reinforcements enter with the display intact');
    }
    assert(g.mall236.finalReady && g.zoneDefinition.outdoor);
    assert(!g.won && !g.levelClear && H.portals(g).length === 0);
    assert.equal(g.player, p);
    assert.equal(g.environment156, environment);
  }

  for (const [k, propName] of [[1, 'cologne'], [6, 'pinball']]) {
    const g = make(k);
    const q = g.props.find(p => p.model236 === propName);
    const p = g.player;
    p.x = q.x - 74;
    p.y = q.y;
    const attack = { reach: 100 };
    H.propContact(g, attack, 8);
    H.propContact(g, attack, 8);
    assert.equal(q.hp, 14, 'one contact per attack and prop');
    H.propContact(g, { reach: 100 }, 30);
    assert(!q.solid && q.lootChecked);
    const drops = g.items.filter(item => item.mallReward236 === 'prop');
    assert.equal(drops.length, q.dropped280 ? 1 : 0);
  }
  console.log('PASS Mall both routes, four optional shops, one-time rewards, restored encounters, destructibles and both parking finales');
}

async function rendering() {
  const { createCanvas, Image } = requireCanvas();
  const assets = new Map();
  sb.window = sb;
  sb.Image = class extends Image {
    get src() { return this.file; }
    set src(file) {
      this.file = file;
      super.src = fs.readFileSync('dist/' + file.split('?')[0]);
      if (file.startsWith('assets/mall-rebuild/')) assets.set(file.split('/').pop(), this);
    }
  };
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  sb.NeonRoute167 = { paint() {} };
  sb.PolishedSprites = { ready: Promise.resolve(true), draw: () => true };
  for (const file of ['stage-panels.js', 'scenery230.js', 'environment-view156.js',
    'mall-art-view.js', 'mall-view236.js', 'downtown345.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const { MallArt: art, MallView236: view, UrbanEnvironmentView156: weather } = sb;
  await sb.PolishedSprites.ready;
  assert.equal(assets.size, 24);
  const c = createCanvas(960, 540).getContext('2d');
  function render(g, environment = false) {
    c.clearRect(0, 0, 960, 540);
    const scene = () => view.scene(c, g);
    if (environment) {
      weather.background(c, g, scene);
      weather.foreground(c, g, true);
    } else scene();
    return c.getImageData(0, 0, 960, 540).data;
  }
  let positions = 0, frames = 0;
  for (const [k, level] of H.levels.entries()) {
    const g = make(k), plan = art.layout(k), max = level.end - 960;
    assert(N.Downtown345.playtestScene({ id: level.id, zone: H.base + k }));
    assert.equal(g.environmentLevel162.outdoor === true, k === 4 || k === 7);
    assert.equal(new Set(plan.map(tile => tile.name)).size, [1,3,2,2,2,4,2,2,1,1,1,1][k]);
    for (const tile of plan) {
      const image = assets.get(tile.name + '-mall.avif');
      assert.equal(image.naturalWidth * 540, image.naturalHeight * tile.width);
      assert(image.naturalWidth >= tile.width && image.naturalHeight >= 540);
    }
    for (let x = 0; x <= max; x++) {
      let edge = x;
      for (const tile of plan) {
        if (edge < tile.x) break;
        edge = Math.max(edge, tile.x + tile.visibleWidth);
      }
      assert(edge >= x + 960);
      positions++;
    }
    const samples = new Set([0, max, Math.round(max / 2), ...plan.slice(1)
      .map(tile => Math.round(Math.max(0, Math.min(max, tile.x - 450))))]);
    for (const x of samples) {
      g.camera = x;
      const data = render(g), top = new Set(), floor = new Set();
      for (let i = 0; i < data.length; i += 4) {
        assert.equal(data[i + 3], 255, level.id);
        const color = data[i] * 65536 + data[i + 1] * 256 + data[i + 2];
        if (i < 960 * 40 * 4) top.add(color);
        if (i > 960 * 470 * 4) floor.add(color);
      }
      assert(top.size > 170 && floor.size > 170, level.id + ' has textured edges');
      frames++;
    }
  }
  for (const [id, d] of Object.entries(H.doors)) {
    const floor = make(d.parent), defined = art.storefronts[id];
    assert(Math.abs(defined.x - d.x) < 78, 'closing shutter covers the walk-up portal');
    floor.camera = Math.max(0, d.x - 480);
    const open = render(floor);
    floor.mall236.completed.add(Number(id));
    assert.notDeepEqual(render(floor), open, 'the storefront shutters after leaving the shop');
  }
  for (const k of [4, 7]) {
    const g = make(k);
    g.camera = 840;
    g.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 64 });
    const day = render(g, true);
    g.environment156.setOverride({ hour: 20, weather: 'heavySnow', temperatureF: 18, windMph: 24 });
    g.environment156.advance(90);
    assert.notDeepEqual(render(g, true), day);
    assert(g.environment156.effective().snowCover > 0);
    for (const tile of art.layout(k)) {
      const im = assets.get(tile.name + '-mall.avif');
      const sample = createCanvas(im.naturalWidth, im.naturalHeight).getContext('2d');
      sample.drawImage(im, 0, 0);
      const mask = sb.Scenery230.analyze(sample.getImageData(0, 0, im.naturalWidth, im.naturalHeight).data,
        im.naturalWidth, im.naturalHeight, im.src);
      assert(mask.skyPixels > 500 && mask.sky[Math.floor(im.naturalHeight * .55) * im.naturalWidth + (im.naturalWidth >> 1)] === 0);
    }
  }
  console.log('PASS Mall', positions, 'camera positions,', frames, 'render samples, shop shutters and both outdoor weather layers');
}

(async () => {
  progression();
  if (!process.argv.includes('--routes-only')) await rendering();
})().catch(error => { console.error(error); process.exitCode = 1; });
