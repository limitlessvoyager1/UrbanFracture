'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(417);
const G = sb.Government182;

function make(k, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g, G.levels[k].id));
  assert.equal(G.section(g), k);
  g.player.hp = g.player.maxHp = 10000;
  return g;
}

function ticks(g, count, input = {}) {
  for (let i = 0; i < count; i++) g.tick(1 / 60, input);
}

function defeat(g, e) {
  e.inv = e.wakeInv = 0;
  g.damage(e, 99999, 1, true, { attacker: g.player, force: true });
}

function clear(g, onTick) {
  const k = G.section(g);
  for (let i = 0; i < 10000; i++) {
    for (const e of g.enemies) {
      if (e.hp > 0 && !e.dormant && !e.entry && !e.cellEmerging182) defeat(g, e);
    }
    g.player.inv = 10;
    const next = g.pending[0];
    g.tick(1 / 60, { right: !!next && g.player.x < next.at + 8 });
    onTick?.();
    assert.equal(G.section(g), k);
    if (g.zoneClear && g.settledDefeats() && N.LockedBattles222.canAdvance(g)) return;
  }
  assert.fail('Could not clear ' + g.zoneDefinition.name + ' with ' + g.enemiesRemaining + ' remaining');
}

function enter(g, k) {
  const q = G.markers(g).find(m => m.to === 14 + k), p = g.player;
  assert(q, 'the destination has an authored portal');
  g.camera = Math.max(0, Math.min(g.zoneDefinition.end - 960, q.x - 450));
  p.x = p.prevX = q.x;
  p.y = p.prevY = g.groundBounds.min;
  ticks(g, 2, { up: true });
  assert(g.transition?.government182);
  ticks(g, 190);
  assert.equal(G.section(g), k);
  assert(!g.transition);
}

function progression() {
  for (const branch of [1, 2]) {
    const g = make(0, branch === 1 ? 'reina' : 'orion');
    const environment = g.environment156, p = g.player;
    ticks(g, 200);
    assert(g.govTraffic182.serial > 0);
    assert(G.markers(g)[1].x - G.markers(g)[0].x === 380);
    clear(g);
    enter(g, branch);
    if (branch === 2) {
      const spawned = new Map();
      clear(g, () => {
        for (const e of g.enemies) if (e.cellDoor190 && !spawned.has(e.id)) spawned.set(e.id, e);
      });
      assert.equal(spawned.size, 7);
      assert.equal(new Set(Array.from(spawned.values(), e => e.cellDoor190)).size, 4);
      assert(Array.from(spawned.values()).some(e => e.type === 'flint'));
      enter(g, 3);
    }
    clear(g);
    enter(g, 4);
    const dirk = g.enemies.find(e => e.dirk182);
    assert(dirk && dirk.hp === 130);
    assert.equal(dirk.ammo, 6);
    assert.equal(g.enemies.length, 3);
    assert.equal(g.govDirkExit182, 0);
    assert.equal(G.markers(g).length, 0);
    ticks(g, 1);
    assert(N.LockedBattles222.active(g));
    defeat(g, dirk);
    ticks(g, 1);
    assert(g.govDirkExit182 > 0);
    assert(g.enemies.filter(e => e !== dirk).every(e => e.fleeing));
    ticks(g, 850);
    assert.equal(G.section(g), 5);
    assert.equal(g.player, p);
    assert.equal(g.environment156, environment);
    clear(g);
    enter(g, 6);
    clear(g);
    enter(g, 7);
    ticks(g, 20);
    assert.equal(g.enemies.length, 0);
    assert(!g.won && !g.levelClear);
    assert(N.Chinatown235.governmentReady(g));
    g.camera = 240;
    p.x = p.prevX = 1140;
    ticks(g, 115, { right: true });
    assert(g.casino192 && N.Casino192.section(g) === 0);
    assert.equal(g.player, p);
    assert.equal(g.environment156, environment);
  }
  console.log('PASS Government both entries, all seven cell reinforcements, Dirk locked arena and hatch, tunnels, Governor’s Office and Casino exit');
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
      if (file.startsWith('assets/government-rebuild/')) assets.set(file.split('/').pop(), this);
    }
  };
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  sb.PolishedSprites = { ready: Promise.resolve(true), draw: () => true };
  for (const file of ['stage-panels.js', 'scenery230.js', 'environment-view156.js',
    'government-art-view.js', 'government-view182.js', 'government190-data.js',
    'government-view190.js', 'downtown345.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const { GovernmentArt: art, NeonGovernmentView182: view, UrbanEnvironmentView156: weather } = sb;
  await sb.PolishedSprites.ready;
  assert.equal(assets.size, 16);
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
  for (const [k, level] of G.levels.entries()) {
    const g = make(k), plan = art.layout(k), max = level.end - 960;
    assert(N.Downtown345.playtestScene({ id: level.id, zone: 14 + k }));
    assert.equal(g.environmentLevel162.outdoor === true, k === 0);
    assert.equal(new Set(plan.map(tile => tile.name)).size, [3, 2, 2, 1, 1, 2, 2, 1][k]);
    for (const tile of plan) {
      const im = assets.get(tile.name + '-government.webp');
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
      const data = render(g), top = new Set(), floor = new Set();
      for (let i = 0; i < data.length; i += 4) {
        assert.equal(data[i + 3], 255, level.id);
        const color = data[i] * 65536 + data[i + 1] * 256 + data[i + 2];
        if (i < 960 * 40 * 4) top.add(color);
        if (i > 960 * 470 * 4) floor.add(color);
      }
      assert(top.size > 220 && floor.size > 220, level.id + ' has detailed upper and lower edges');
      frames++;
    }
  }
  const courtroom = make(4);
  courtroom.camera = 540;
  const closed = render(courtroom);
  courtroom.govDirkExit182 = 2;
  assert.notDeepEqual(render(courtroom), closed, 'Dirk reveals an open floor hatch');
  const street = make(0);
  street.camera = 1300;
  const parked = render(street);
  street.govTraffic182.vehicles = [{ kind: 0, dir: 1, x: 1790, distance: 25 }];
  assert.notDeepEqual(render(street), parked, 'an emergency vehicle passes through the painted street');
  street.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 65 });
  const day = render(street, true);
  street.environment156.setOverride({ hour: 20, weather: 'heavySnow', temperatureF: 18, windMph: 25 });
  street.environment156.advance(90);
  assert.notDeepEqual(render(street, true), day);
  assert(street.environment156.effective().snowCover > 0);
  for (const name of ['civic-plaza', 'civic-assembly', 'civic-court']) {
    const im = assets.get(name + '-government.webp');
    const sample = createCanvas(im.naturalWidth, im.naturalHeight).getContext('2d');
    sample.drawImage(im, 0, 0);
    const mask = sb.Scenery230.analyze(sample.getImageData(0, 0, im.naturalWidth, im.naturalHeight).data,
      im.naturalWidth, im.naturalHeight, im.src);
    if (name === 'civic-court') assert.equal(mask.skyPixels, 0, 'the wall fills the frame above the entrances');
    else assert(mask.skyPixels > 500, name + ' has moving sky');
    assert.equal(mask.sky[Math.floor(im.naturalHeight * .54) * im.naturalWidth + (im.naturalWidth >> 1)], 0);
  }
  console.log('PASS Government', positions, 'camera positions,', frames, 'render samples, open hatch, emergency traffic and outdoor weather');
}

(async () => {
  progression();
  if (!process.argv.includes('--routes-only')) await rendering();
})().catch(error => { console.error(error); process.exitCode = 1; });
