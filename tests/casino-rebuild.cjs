'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(416);
const { Casino192: casino, PoolBoss193: bosses } = N;

function make(k, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g, casino.levels[k].id));
  assert.equal(casino.section(g), k);
  g.player.hp = g.player.maxHp = 10000;
  return g;
}

function ticks(g, count, input) {
  for (let i = 0; i < count; i++) g.tick(1 / 60, input ?? {});
}

function defeat(g, e) {
  e.inv = e.wakeInv = 0;
  g.damage(e, 99999, 1, true, { attacker: g.player, force: true });
}

function reach(g, ready) {
  for (let i = 0; i < 9500; i++) {
    for (const e of g.enemies) {
      if (e.hp > 0 && !e.dormant && !e.entry && !e.poolBoss193) defeat(g, e);
    }
    g.player.inv = 10;
    const next = g.pending[0];
    const x = next?.at ?? (casino.section(g) === 2 ? 1510 : 0);
    g.tick(1 / 60, { right: g.player.x < x + 8 });
    assert(g.casino192 && !g.transition);
    if (ready()) return;
  }
  assert.fail('Could not clear ' + g.zoneDefinition.name + ' with ' + g.enemiesRemaining + ' remaining');
}

function enter(g, k) {
  assert(!casino.travel(g, k), 'the exit requires the current room to be cleared');
  reach(g, () => g.zoneClear && g.settledDefeats());
  const p = g.player;
  g.camera = g.zoneDefinition.end - 960;
  p.x = p.prevX = g.zoneDefinition.end - 110;
  p.y = p.prevY = 451;
  ticks(g, 1, { up: true });
  assert(g.transition?.casino192, 'pressing Up starts the casino door transition');
  ticks(g, 220);
  assert.equal(casino.section(g), k);
  assert(!g.transition);
}

function progression() {
  const g = make(0, 'orion');
  assert.deepEqual(Array.from(g.props, q => q.x), [850, 2050, 3300, 2650]);
  assert(g.props.filter(q => q.slot192).every(q => q.hp === 18 && q.dropChance192 === .5));
  const p = g.player, environment = g.environment156;
  const slot = g.props[0];
  g.casinoLoot192 = { next: () => .1 };
  slot.hp = 0;
  g.revealFurniture(slot);
  g.revealFurniture(slot);
  assert.equal(g.items.filter(item => item.casino192).length, 1);
  enter(g, 1);
  assert.equal(g.player, p);
  assert.equal(g.environment156, environment);
  enter(g, 2);
  assert.equal(g.player, p);
  assert.equal(g.environment156, environment);
  const [ophelia, jameson] = bosses.pair(g);
  assert(ophelia.dormant && jameson.dormant);
  assert.equal(ophelia.hp, 160);
  assert.equal(jameson.hp, 225);
  reach(g, () => g.poolFight193.phase === 'active');
  assert.equal(g.camera, 1040);
  assert.deepEqual({...g.bounds}, {min: 1064, max: 1976});
  assert(!ophelia.dormant && !jameson.dormant);

  ophelia.x = ophelia.prevX = 1320;
  jameson.x = jameson.prevX = 1820;
  ophelia.y = jameson.y = 454;
  assert(bosses.inPool(g, ophelia));
  assert(bosses.inPool(g, jameson));
  for (const e of [ophelia, jameson]) {
    for (let i = 0; i < 41; i++) bosses.water(g, e, 1 / 60);
    assert.equal(e.poolState193.phase, 'float');
    assert.equal(e.poolState193.y, 390);
    for (let i = 0; i < (bosses.config.floatSeconds + 4) * 60 && e.poolState193; i++) {
      bosses.water(g, e, 1 / 60);
    }
    assert(!e.poolState193 && !e.dormant);
  }
  defeat(g, ophelia);
  ticks(g, 125);
  assert(jameson.enraged193);
  defeat(g, jameson);
  ticks(g, 300);
  assert.equal(g.poolFight193.phase, 'complete');
  assert(g.poolFight193.won);
}

async function rendering() {
  const { createCanvas, Image } = requireCanvas();
  const images = new Map();
  sb.window = sb;
  sb.Image = class extends Image {
    get src() { return this.file; }
    set src(file) {
      this.file = file;
      super.src = fs.readFileSync('dist/' + file.split('?')[0]);
      if (file.startsWith('assets/casino-rebuild/')) images.set(file.split('/').pop(), this);
    }
  };
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  sb.PolishedSprites = { ready: Promise.resolve(true), draw: () => true };
  for (const file of ['stage-panels.js', 'scenery230.js', 'environment-view156.js',
    'casino192-data.js', 'casino-art-view.js', 'casino-view192.js',
    'pool-boss193-data.js', 'pool-boss-view193.js', 'downtown345.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const { CasinoArt: art, CasinoView192: view, UrbanEnvironmentView156: weather } = sb;
  await sb.PolishedSprites.ready;
  assert.equal(images.size, 14);
  const ctx = createCanvas(960, 540).getContext('2d');
  function render(g, environment = false) {
    ctx.clearRect(0, 0, 960, 540);
    const scene = () => view.scene(ctx, g);
    if (environment) {
      weather.background(ctx, g, scene);
      weather.foreground(ctx, g, true);
    } else scene();
    return ctx.getImageData(0, 0, 960, 540).data;
  }
  let positions = 0, frames = 0;
  for (const [k, level] of casino.levels.entries()) {
    const g = make(k), plan = art.layout(k), max = level.end - 960;
    assert(N.Downtown345.playtestScene({ id: level.id, zone: casino.base + k }));
    assert.equal(g.environmentLevel162.outdoor === true, k === 2);
    assert.equal(new Set(plan.map(tile => tile.name)).size, [4, 3, 2][k]);
    for (const tile of plan) {
      const im = images.get(tile.name + '-casino.webp');
      assert.equal(im.naturalWidth * 540, im.naturalHeight * tile.width);
      assert(im.naturalWidth >= tile.width && im.naturalHeight >= 540);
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
      const data = render(g), upper = new Set(), floor = new Set();
      for (let i = 0; i < data.length; i += 4) {
        assert.equal(data[i + 3], 255, level.id + ' has full coverage');
        const color = data[i] * 65536 + data[i + 1] * 256 + data[i + 2];
        if (i < 960 * 40 * 4) upper.add(color);
        if (i > 960 * 470 * 4) floor.add(color);
      }
      assert(upper.size > 220 && floor.size > 220);
      frames++;
    }
  }

  const floorScene = make(0);
  floorScene.camera = 480;
  const machine = floorScene.props.find(q => q.slot192 === 1);
  ctx.clearRect(0, 0, 960, 540);
  assert(view.prop(ctx, floorScene, machine));
  const base = ctx.getImageData(machine.x - floorScene.camera, machine.y - 22, 1, 1).data;
  assert(base[3] > 0, 'painted slot is rooted at its collision point');
  machine.hp = 0;
  ctx.clearRect(0, 0, 960, 540);
  assert(view.prop(ctx, floorScene, machine));
  assert.equal(ctx.getImageData(machine.x - floorScene.camera, machine.y - 22, 1, 1).data[3], 0);
  const suite = make(1);
  suite.camera = 820;
  suite.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 64 });
  const interiorDay = render(suite, true);
  suite.environment156.setOverride({ hour: 23, weather: 'heavyRain', temperatureF: 48 });
  suite.environment156.advance(10);
  const interiorRain = render(suite, true);
  for (const index of [4 * (480 * 960 + 480), 4 * (430 * 960 + 20)]) {
    assert.deepEqual(interiorDay.slice(index, index + 4), interiorRain.slice(index, index + 4),
      'outside weather stays off the suite floor');
  }
  assert.notDeepEqual(interiorDay, interiorRain);
  const terrace = make(2);
  terrace.camera = 1040;
  terrace.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 65 });
  const deck = render(terrace, true);
  terrace.environment156.setOverride({ hour: 20, weather: 'heavySnow', temperatureF: 20, windMph: 22 });
  terrace.environment156.advance(90);
  assert.notDeepEqual(render(terrace, true), deck);
  assert(terrace.environment156.effective().snowCover > 0);
  for (const name of ['terrace-bar', 'terrace-pool']) {
    const im = images.get(name + '-casino.webp');
    const sample = createCanvas(im.naturalWidth, im.naturalHeight).getContext('2d');
    sample.drawImage(im, 0, 0);
    const mask = sb.Scenery230.analyze(sample.getImageData(0, 0, im.naturalWidth, im.naturalHeight).data,
      im.naturalWidth, im.naturalHeight, im.src);
    assert(mask.skyPixels > 1000);
    assert.equal(mask.sky[Math.floor(im.naturalHeight * .72) * im.naturalWidth + (im.naturalWidth >> 1)], 0);
  }
  const [ophelia, jameson] = bosses.pair(terrace);
  for (const [e, x] of [[ophelia, 1330], [jameson, 1815]]) {
    e.poolState193 = { phase: 'float', t: 2, y: 390, x };
  }
  const water = render(terrace);
  delete ophelia.poolState193;
  delete jameson.poolState193;
  assert.notDeepEqual(render(terrace), water);
  console.log('PASS Casino', positions, 'camera positions,', frames, 'render samples, painted props, window weather and pool layers');
}

(async () => {
  progression();
  console.log('PASS Casino loot, full route, security gates, waiting duo, simultaneous pool recoveries, rage and completion');
  if (!process.argv.includes('--routes-only')) await rendering();
})().catch(error => { console.error(error); process.exitCode = 1; });
