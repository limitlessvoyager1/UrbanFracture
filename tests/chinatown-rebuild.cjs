'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(419);
const H = N.Chinatown235;

function make(k, hero = 'reina') {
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

function defeat(g, e) {
  e.inv = e.wakeInv = 0;
  g.damage(e, 99999, 1, true, { attacker: g.player, force: true });
}

function advanceUntil(g, ready, move = true) {
  const k = H.section(g);
  for (let i = 0; i < 11000; i++) {
    for (const e of g.enemies) {
      if (e.hp > 0 && !e.dormant && !e.entry && !e.chinatownPair235 && !e.poolBoss193) defeat(g, e);
    }
    g.player.inv = 10;
    const next = g.pending[0];
    g.tick(1 / 60, { right: move && !!next && (!N.LockedBattles222.active(g) || g.player.x < next.at + 8) });
    assert.equal(H.section(g), k);
    if (ready()) return;
  }
  assert.fail('Encounter did not settle in ' + g.zoneDefinition.name);
}

function enter(g, section) {
  assert(!H.travel(g, section), 'exits stay closed during combat');
  advanceUntil(g, () => H.portals(g).some(q => q.to === section));
  const q = H.portals(g).find(row => row.to === section), p = g.player;
  g.camera = Math.max(0, Math.min(g.zoneDefinition.end - 960, q.x - 350));
  p.x = p.prevX = q.x;
  p.y = p.prevY = q.y;
  g.tick(1 / 60, { [q.direction]: true });
  assert(g.transition?.chinatown235);
  ticks(g, 85);
  assert.equal(H.section(g), section);
  assert(!g.transition);
}

function finishDojo(g) {
  const { pair } = g.chinatown235;
  assert.deepEqual(Array.from(pair, e => [e.type,e.hp]), [['sato',90],['akari',72]]);
  assert.equal(g.pending.length + g.enemies.filter(e => !e.chinatownPair235).length, 4);
  for (const e of pair) {
    assert(e.dormant && e.chinatownWaiting235);
    defeat(g, e);
    assert(e.hp > 0);
  }
  advanceUntil(g, () => g.chinatown235.phase === 'duo', false);
  assert(N.LockedBattles222.active(g));
  assert.equal(g.chinatown235.pair, pair);
  for (const e of pair) {
    assert(!e.dormant && !e.chinatownWaiting235);
    assert.equal(N.Grab223.classify(e), 'REGULAR');
  }
  defeat(g, pair[0]);
  ticks(g, 95);
  assert.equal(g.chinatown235.phase, 'duo');
  assert(!g.levelClear);
  defeat(g, pair[1]);
  ticks(g, 105);
  assert.equal(g.chinatown235.phase, 'complete');
  assert(g.levelClear);
  assert.match(g.levelClear.title, /SAITO & AKARI/);
  assert.equal(g.events.filter(e => e.type === 'chinatownComplete235').length, 1);
  assert(g.encounter222.locks <= 2);
}

function progression() {
  const g = make(0, 'orion'), p = g.player, env = g.environment156;
  for (const section of [1,2,3]) {
    enter(g, section);
    assert.equal(g.player, p);
    assert.equal(g.environment156, env);
  }
  finishDojo(g);

  const prior = new N.Brawler();
  prior.selectHero('reina');
  prior.startGovernment182(7);
  const original = prior.player, world = prior.environment156;
  ticks(prior, 20);
  assert(H.leaveGovernment(prior));
  ticks(prior, 100);
  assert(prior.casino192 && N.Casino192.section(prior) === 0);
  N.Casino192.start(prior, 2, true);
  prior.pending.length = 0;
  prior.enemies = prior.enemies.filter(e => e.poolBoss193);
  original.x = original.prevX = 1600;
  original.inv = 10;
  prior.finishFinancialTick(1 / 60);
  assert.equal(prior.poolFight193.phase, 'active');
  for (const e of N.PoolBoss193.pair(prior)) defeat(prior, e);
  for (let i = 0; i < 600 && !H.active(prior); i++) {
    if (prior.homeOffer327) N.Home327.resume(prior);
    prior.tick(1 / 60, {});
  }
  assert(H.active(prior) && H.section(prior) === 0, JSON.stringify({level:prior.zone,playing:prior.playing,won:prior.won,phase:prior.poolFight193?.phase,pair:N.PoolBoss193.pair(prior).map(e=>({hp:e.hp,dormant:e.dormant,water:e.poolState193?.phase,down:e.down,x:e.x,y:e.y})), clear:prior.levelClear, transition:prior.transition}));
  assert.equal(prior.player, original);
  assert.equal(prior.environment156, world);
  assert(!prior.casino192 && !prior.won);
  assert.equal(prior.events.filter(e => e.type === 'casinoChinatown235').length, 1);
  console.log('PASS Chinatown all four sections, real Casino handoff, four-thug dojo warmup, protected waiting pair and two-defeat victory');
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
      if (file.startsWith('assets/chinatown-rebuild/')) assets.set(file.split('/').pop(), this);
    }
  };
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  sb.NeonRoute167 = { paint() {} };
  for (const file of ['stage-panels.js','scenery230.js','environment-view156.js',
    'chinatown-art-view.js','chinatown-view235.js','downtown345.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const { ChinatownArt: art, ChinatownView235: view, UrbanEnvironmentView156: weather } = sb;
  await view.ready;
  assert.equal(assets.size, 9);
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
    assert.equal(g.environmentLevel162.outdoor === true, k < 3);
    assert.equal(new Set(plan.map(tile => tile.name)).size, [2,3,2,1][k]);
    for (const tile of plan) {
      const im = assets.get(tile.name + '-chinatown.avif');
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
    const samples = new Set([0,max,Math.round(max / 2),...plan.slice(1)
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
  const lanes = make(1);
  lanes.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 63, windMph: 0 });
  const calm = render(lanes);
  lanes.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 63, windMph: 31, windDegrees: 90 });
  lanes.environment156.advance(12);
  assert.notDeepEqual(render(lanes), calm, 'wind moves the hanging lanterns');
  const day = render(lanes, true);
  lanes.environment156.setOverride({ hour: 22, weather: 'heavySnow', temperatureF: 14, windMph: 25 });
  lanes.environment156.advance(90);
  assert.notDeepEqual(render(lanes, true), day);
  assert(lanes.environment156.effective().snowCover > 0);
  const dojo = make(3);
  assert(art.windows().panes.length >= 2);
  dojo.environment156.setOverride({ hour: 12, weather: 'clear', temperatureF: 62 });
  const dojoDay = render(dojo, true);
  dojo.environment156.setOverride({ hour: 22, weather: 'heavyRain', temperatureF: 52 });
  dojo.environment156.advance(10);
  const dojoNight = render(dojo, true);
  assert.notDeepEqual(dojoNight, dojoDay);
  const floor = (485 * 960 + 490) * 4;
  assert.deepEqual(dojoNight.slice(floor,floor+4), dojoDay.slice(floor,floor+4), 'sky effects stay in the windows');
  console.log('PASS Chinatown', positions, 'camera positions,', frames, 'renders, animated lanterns, outdoor weather and dry dojo floor');
}

(async () => {
  progression();
  if (!process.argv.includes('--routes-only')) await rendering();
})().catch(error => { console.error(error); process.exitCode = 1; });
