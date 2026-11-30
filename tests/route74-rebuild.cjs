'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(414);
const R = N.Route74197;

function route(k, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g, R.levels[k].id));
  assert.equal(R.section(g), k);
  return g;
}

function playRoute() {
  for (const k of [5, 7]) {
    const g = new N.Brawler();
    g.selectHero('forest');
    N.Estates196.start(g, k);
    g.enemies = []; g.pending = [];
    g.zoneClear = true;
    g.player.x = g.zoneDefinition.end - 60;
    g.player.hp = 57;
    const { environment156: environment, player: hero } = g;
    g.finishFinancialTick(1 / 60);
    assert(g.route74197 && R.section(g) === 0);
    assert.equal(g.player, hero);
    assert.equal(g.player.hp, 57);
    assert.equal(g.environment156, environment);
  }

  const g = route(0);
  g.player.hp = g.player.maxHp = 100000;
  const { environment156: environment, player: hero } = g;
  let count = 0, gusEncounters = 0;
  for (let k = 0; k < 3; k++) {
    assert.equal(R.section(g), k);
    assert.equal(g.pending.length, 7);
    assert.equal(g.props.filter(p => p.routeCar197).length, 3);
    g.player.y = 477;
    const enemies = new Set(), truckers = new Set();
    for (let i = 0; i < 24000 && g.route74197 && R.section(g) === k; i++) {
      if (g.transition?.phase === 'in') {
        g.tick(1 / 120, {});
        continue;
      }
      for (const e of g.enemies) {
        enemies.add(e.id);
        if (e.routeTruck197) truckers.add(e.id);
        if (e.hp <= 0 || e.entry || e.dormant) continue;
        e.inv = e.wakeInv = e.guarding = 0;
        g.damage(e, 9999, 1, true, { attacker: g.player, force: true });
      }
      g.tick(1 / 120, { right: true });
    }
    assert.equal(enemies.size, 7);
    assert(R.plans[k].some(([id]) => id === 'gus'));
    gusEncounters += truckers.size;
    count += enemies.size;
    assert.equal(g.environment156, environment);
    assert.equal(g.player, hero);
    assert(k === 2 ? g.slums202 : R.section(g) === k + 1, 'the full engine reaches the next zone');
  }
  assert.equal(count, 21);
  assert(gusEncounters > 0, 'Gus remains available to the encounter director');
  assert.equal(N.Slums202.section(g), 0);
}

function checkWrecks() {
  for (let k = 0; k < 3; k++) {
    const g = route(k);
    assert.equal(g.props.filter(p => p.routeCar197 && p.burning197).length, 1);
    for (const car of g.props) {
      g.player.x = car.x - 135;
      g.player.y = car.y;
      g.player.dir = 1;
      const receipt = g.events.filter(e => e.type === 'routeCarLoot197').length;
      R.carHits(g, { reach: 100 }, 100);
      assert.equal(car.hp, 0);
      assert(car.lootChecked && car.solid);
      R.carHits(g, { reach: 100 }, 100);
      assert.equal(g.events.filter(e => e.type === 'routeCarLoot197').length, receipt + 1);
    }
  }
}

async function renderRoute() {
  const { createCanvas, Image } = requireCanvas(), assets = new Map();
  sb.window = sb;
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  sb.Image = class extends Image {
    get src() { return this.file; }
    set src(file) {
      this.file = file;
      super.src = fs.readFileSync('dist/' + file.split('?')[0]);
      if (file.includes('route74-rebuild/')) assets.set(file.split('/').at(-1), this);
    }
  };
  sb.PolishedSprites = { ready: Promise.resolve(), draw() { return false; } };
  sb.NeonRoute167 = { paint() {} };
  for (const file of ['stage-panels.js', 'route74197-data.js', 'route74-art-view.js',
    'route74-view197.js', 'scenery230.js', 'environment-view156.js', 'downtown345.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const c = createCanvas(960, 540).getContext('2d');
  const V = sb.Route74View197, art = sb.Route74Art;
  await V.ready;
  assert.equal(assets.size, 10);

  function render(g, withWeather = false) {
    c.clearRect(0, 0, 960, 540);
    const scene = () => V.scene(c, g);
    if (withWeather) {
      sb.UrbanEnvironmentView156.background(c, g, scene);
      sb.UrbanEnvironmentView156.foreground(c, g, true);
    } else scene();
    return c.getImageData(0, 0, 960, 540).data;
  }

  let positions = 0, samples = 0;
  for (const [k, level] of R.levels.entries()) {
    const g = route(k);
    const max = level.end - 960, plan = art.layout(k);
    assert(N.Downtown345.playtestScene({ id: level.id, zone: R.base + k }));
    assert(sb.UrbanEnvironment156.scene(g).outdoor);
    const cameraSamples = new Set([0, Math.round(max / 2), max]);
    for (const tile of plan) {
      const image = assets.get(tile.name + '-route74.webp');
      assert(image.naturalWidth >= 1120 && image.naturalHeight >= 540);
      assert.equal(image.naturalWidth * 540, image.naturalHeight * tile.width);
      cameraSamples.add(Math.max(0, Math.min(max, Math.round(tile.x) - 480)));
    }
    for (let x = 0; x <= max; x++) {
      let covered = x;
      for (const tile of plan) {
        if (tile.x > covered) break;
        covered = Math.max(covered, tile.x + tile.visibleWidth);
      }
      assert(covered >= x + 960);
      positions++;
    }
    for (const x of cameraSamples) {
      g.camera = x;
      const rgba = render(g), floor = new Set(), top = new Set();
      let missing = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        if (rgba[i + 3] !== 255) missing++;
        const color = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
        if (i < 960 * 30 * 4) top.add(color);
        if (i >= 960 * 485 * 4) floor.add(color);
      }
      assert.equal(missing, 0);
      assert(top.size > 250 && floor.size > 150, 'paint remains textured through both edges');
      samples++;
    }
    g.camera = 0;
    g.environment156.setOverride({ weather: 'clear', hour: 13, windMph: 0, temperatureF: 60 });
    const clear = render(g, true);
    g.environment156.setOverride({ weather: 'heavySnow', hour: 19, windMph: 29, temperatureF: 18 });
    g.environment156.advance(80);
    assert.notDeepEqual(render(g, true), clear, 'weather changes the painted road');
    assert(g.environment156.effective().snowCover > 0);
    const car = g.props[0];
    g.camera = Math.max(0, car.x - 480);
    c.clearRect(0, 0, 960, 540);
    assert(V.prop(c, g, car));
    const before = c.getImageData(0, 0, 960, 540).data;
    car.hp = 0;
    c.clearRect(0, 0, 960, 540);
    assert(V.prop(c, g, car));
    assert.notDeepEqual(before, c.getImageData(0, 0, 960, 540).data);
  }
  for (const file of ['woods', 'ridge', 'stop', 'service', 'homes', 'outskirts']) {
    const image = assets.get(file + '-route74.webp');
    const p = createCanvas(image.naturalWidth, image.naturalHeight).getContext('2d');
    p.drawImage(image, 0, 0);
    const rgba = p.getImageData(0, 0, image.naturalWidth, image.naturalHeight);
    const mask = sb.Scenery230.analyze(rgba.data, rgba.width, rgba.height, image.src);
    assert(mask && mask.skyPixels > 1000, file + ' exposes real sky');
    if (file === 'woods' || file === 'ridge') assert(mask.regions.length, file + ' reacts to wind');
    for (let x = 0; x < rgba.width; x++) assert.equal(mask.sky[Math.floor(rgba.height * .48) * rgba.width + x], 0);
  }
  const gus = R.spawnTruck(route(0), 'gus', 600);
  assert(gus.routeTruck197 && V.sheet(gus) === 'gus');
  assert(V.portrait(c, gus, 0, 0, 50));
  console.log('PASS Route 74', positions, 'camera positions,', samples, 'rendered samples,',
    'all three sections, both car families, original Gus sprite, and outdoor weather');
}

(async () => {
  playRoute();
  checkWrecks();
  console.log('PASS Route 74 all 21 enemies, both Fairways entrances, nine wrecks, and Slums handoff');
  if (!process.argv.includes('--routes-only')) await renderRoute();
})().catch(error => { console.error(error); process.exitCode = 1; });
