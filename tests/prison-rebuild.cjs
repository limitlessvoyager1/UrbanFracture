'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(415);
const H = N.Prison224;

function make(k, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g, H.levels[k].id));
  assert.equal(H.section(g), k);
  g.player.hp = g.player.maxHp = 10000;
  return g;
}

function ticks(g, count, input) {
  for (let i = 0; i < count; i++) g.tick(1 / 60, input);
}

function clear(g) {
  const k = H.section(g);
  for (let i = 0; i < 16000; i++) {
    for (const e of g.enemies) {
      if (e.hp <= 0 || e.dormant || e.entry) continue;
      e.inv = e.wakeInv = 0;
      g.damage(e, 99999, 1, true, { attacker: g.player, force: true });
    }
    g.player.inv = 10;
    const next = g.pending[0];
    const advance = next && (!N.LockedBattles222.active(g) || g.player.x < next.at + 8);
    g.tick(1 / 60, { right: !!advance });
    assert.equal(H.section(g), k);
    if (g.zoneClear && H.settled(g) && N.LockedBattles222.canAdvance(g)
        && (!(k >= 4 && k <= 6) || H.state(g).rooms[k]?.rewards)) return;
  }
  assert.fail('Could not clear ' + g.zoneDefinition.name + ' at x=' + Math.round(g.player.x) +
    ' with ' + g.enemiesRemaining + ' enemies remaining');
}

function go(g, to, opts) {
  const { environment156, player } = g;
  if (opts) assert(H.travel(g, to, opts), 'native prison exit to ' + to);
  else assert(H.travel(g, to), 'native prison exit to ' + to);
  ticks(g, 82);
  assert.equal(H.section(g), to);
  assert.equal(g.environment156, environment156);
  assert.equal(g.player, player);
}

function progression() {
  const g = make(0, 'forest'), p = g.player, env = g.environment156;
  for (let k = 0; k < 4; k++) {
    assert.equal(H.section(g), k);
    clear(g);
    if (k < 3) go(g, k + 1);
  }
  const hall = g.enemies;
  for (const facility of H.facilities) {
    assert(H.portals(g).some(q => q.key === facility.key));
    go(g, facility.section);
    clear(g);
    const room = H.state(g).rooms[facility.section];
    const item = room.rewards.find(q => q.prisonReward224 === facility.key);
    assert(item);
    for (const reward of room.rewards) {
      p.x = p.prevX = reward.x;
      p.y = p.prevY = reward.y;
      g.camera = Math.max(0, Math.min(g.zoneDefinition.end - 960, p.x - 350));
      ticks(g, 3);
      assert(reward.gone, 'prison supplies can be collected at full health');
    }
    ticks(g, 135);
    assert.equal(H.section(g), 3);
    assert.equal(g.enemies, hall);
    assert(!H.portals(g).some(q => q.key === facility.key));
  }
  go(g, 7);
  clear(g);
  assert(!H.state(g).gateOpen && g.bounds.max <= 1090);
  assert(!H.travel(g, 10));
  go(g, 8);
  clear(g);
  assert(g.enemies.some(e => e.casinoSecurity192 && e.maxHp === 130));
  assert(!H.travel(g, 7));
  g.camera = 680;
  p.x = p.prevX = 1110;
  p.y = p.prevY = 455;
  g.tick(1 / 60, { up: true });
  assert(p.act?.prisonSwitch224);
  ticks(g, 62);
  assert(H.state(g).gateOpen && g.prisonStory224);
  const x = p.x;
  ticks(g, 30, { right: true });
  assert.equal(p.x, x, 'briefing locks movement');
  assert(!H.travel(g, 7));
  ticks(g, 740);
  assert(!g.prisonStory224);
  const office = g.enemies;
  go(g, 9);
  clear(g);
  const rewards = [...g.items];
  assert.equal(rewards.filter(i => i.prisonReward224 === 'armory').length, 3);
  go(g, 8, { restore: true });
  assert.equal(g.enemies, office);
  go(g, 9, { restore: true });
  assert(rewards.every(i => g.items.includes(i)), 'armory supplies retain their identity on revisits');
  go(g, 8, { restore: true });
  go(g, 7, { restore: true });
  assert(H.state(g).gateOpen);
  go(g, 10);

  for (const k of [10, 11, 12, 13]) {
    assert.equal(H.section(g), k);
    clear(g);
    if (k < 13) {
      assert(g.encounter222.records.some(record => record.scripted));
      assert.equal(g.encounter222.locks, 2);
    }
    go(g, k + 1);
  }
  assert.equal(H.section(g), 14);
  assert.equal(g.enemies.length, 0);
  assert(!g.won && !g.levelClear);
  assert(N.Dialogue143.current(g) || g.dialogue143?.some(q => q.speaker === 'WARDEN'));
  assert.equal(g.player, p);
  assert.equal(g.environment156, env);
  assert(!H.portals(g).some(q => q.highway234), 'the highway exit waits for the Warden dialogue');
  ticks(g, 600);
  assert(H.portals(g).some(q => q.highway234));
  g.camera = 320;
  p.x = p.prevX = 1150;
  ticks(g, 2, { right: true });
  assert(N.Highway234.active(g) && N.Highway234.section(g) === 0);
  assert.equal(g.environment156, env);

  const prior = new N.Brawler();
  N.Slums202.start(prior, 23, true);
  assert(H.active(prior) && H.section(prior) === 0);
  N.Slums202.start(prior, 24, true);
  assert(!H.active(prior) && N.Subway238.active(prior) && N.Subway238.section(prior) === 0);

  const retry = make(10, 'orion');
  retry.downtown345 = false;
  const key = retry.zone;
  retry.reset(key);
  assert(H.active(retry) && H.section(retry) === 10);
  assert.equal(retry.player.type, 'orion');
}

async function renderPrison() {
  const { createCanvas, Image } = requireCanvas();
  const assets = new Map();
  sb.window = sb;
  sb.Image = class extends Image {
    get src() { return this.file; }
    set src(file) {
      this.file = file;
      super.src = fs.readFileSync('dist/' + file.split('?')[0]);
      if (file.includes('/prison-rebuild/')) assets.set(file.split('/').at(-1), this);
    }
  };
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  let guardDraws = 0;
  sb.PolishedSprites = { draw() { guardDraws++; return true; } };
  sb.NeonRoute167 = { paint() {} };
  for (const file of ['stage-panels.js', 'prison-art-view.js', 'prison-view224.js',
    'scenery230.js', 'environment-view156.js', 'downtown345.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const { PrisonView224: V, PrisonArt: art } = sb;
  await V.ready;
  assert.equal(assets.size, 20);
  const c = createCanvas(960, 540).getContext('2d');
  function scene(g, weather = false) {
    c.clearRect(0, 0, 960, 540);
    const draw = () => V.scene(c, g);
    if (weather) {
      sb.UrbanEnvironmentView156.background(c, g, draw);
      sb.UrbanEnvironmentView156.foreground(c, g, true);
    } else draw();
    return c.getImageData(0, 0, 960, 540).data;
  }

  let positions = 0, renders = 0;
  for (const [k, level] of H.levels.entries()) {
    const g = make(k);
    const max = level.end - 960, plan = art.layout(k);
    assert(N.Downtown345.playtestScene({ id: level.id, zone: H.base + k }));
    assert.equal(sb.UrbanEnvironment156.scene(g).outdoor, k < 2);
    const img = assets.get(level.key + '-prison.webp');
    assert(img.naturalWidth >= plan[0].width && img.naturalHeight >= 540);
    assert.equal(img.naturalWidth * 540, img.naturalHeight * plan[0].width);
    for (let x = 0; x <= max; x++) {
      let end = x;
      for (const tile of plan) {
        if (tile.x > end) break;
        end = Math.max(end, tile.x + tile.visibleWidth);
      }
      assert(end >= x + 960);
      positions++;
    }
    const samples = new Set([0, max, Math.round(max / 2)]);
    for (const tile of plan) samples.add(Math.max(0, Math.min(max, Math.round(tile.x - 480))));
    for (const x of samples) {
      g.camera = x;
      const pixels = scene(g), top = new Set(), floor = new Set();
      let missing = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] !== 255) missing++;
        const color = pixels[i] * 65536 + pixels[i + 1] * 256 + pixels[i + 2];
        if (i < 960 * 30 * 4) top.add(color);
        if (i >= 960 * 482 * 4) floor.add(color);
      }
      assert.equal(missing, 0, level.id);
      assert(top.size > 220 && floor.size > 150, level.id + ' has textured edges and floor');
      renders++;
    }
  }
  assert(guardDraws > 0, 'background guards and inmates still render');
  const cells = make(10);
  const riot = scene(cells), actorsBeforeClear = guardDraws;
  cells.zoneClear = true;
  assert.notDeepEqual(scene(cells), riot);
  assert.equal(guardDraws, actorsBeforeClear, 'the background riot ends once the block is secured');
  const hall = make(3);
  const openHall = scene(hall);
  H.state(hall).completed.add('infirmary');
  assert.notDeepEqual(scene(hall), openHall, 'the infirmary entrance closes after the visit');
  const checkpoint = make(7);
  checkpoint.camera = checkpoint.zoneDefinition.end - 960;
  const locked = scene(checkpoint);
  H.state(checkpoint).gateOpen = true;
  assert.notDeepEqual(scene(checkpoint), locked);
  const office = make(8);
  office.camera = 220;
  assert.equal(art.monitorAreas.length, 3);
  const [monitorX, monitorY, monitorWidth, monitorHeight] = art.monitorAreas[1];
  const feed = () => c.getImageData(monitorX - office.camera, monitorY, monitorWidth, monitorHeight).data;
  scene(office);
  const firstFrame = feed();
  office.time += .8;
  scene(office);
  assert.notDeepEqual(feed(), firstFrame, 'cell block feed animates within the painted monitor');
  H.state(office).briefed = true;
  scene(office);
  assert.notDeepEqual(feed(), firstFrame);
  const table = make(2);
  const prop = table.props[0];
  table.camera = 230;
  c.clearRect(0, 0, 960, 540);
  assert(V.prop(c, table, prop));
  const tablePixels = c.getImageData(0, 0, 960, 540).data;
  table.toppleProp(prop);
  c.clearRect(0, 0, 960, 540);
  assert(V.prop(c, table, prop));
  assert.notDeepEqual(c.getImageData(0, 0, 960, 540).data, tablePixels);

  for (const [k, name] of [[0, 'yard'], [1, 'recreation']]) {
    const g = make(k);
    g.environment156.setOverride({ weather: 'clear', hour: 12, windMph: 0, temperatureF: 65 });
    const calm = scene(g, true);
    g.environment156.setOverride({ weather: 'heavySnow', hour: 19, windMph: 27, temperatureF: 19 });
    g.environment156.advance(85);
    assert.notDeepEqual(scene(g, true), calm);
    assert(g.environment156.effective().snowCover > 0);
    const im = assets.get(name + '-prison.webp');
    const sample = createCanvas(im.naturalWidth, im.naturalHeight).getContext('2d');
    sample.drawImage(im, 0, 0);
    const pixels = sample.getImageData(0, 0, im.naturalWidth, im.naturalHeight);
    const mask = sb.Scenery230.analyze(pixels.data, pixels.width, pixels.height, im.src);
    assert(mask.skyPixels > 1000);
    assert.equal(mask.sky[Math.floor(pixels.height * .49) * pixels.width + Math.floor(pixels.width * .5)], 0);
  }
  console.log('PASS Prison', positions, 'camera positions,', renders, 'rendered samples, 15 distinct rooms, painted table, gate, monitors and yard weather');
}

(async () => {
  progression();
  console.log('PASS Prison full route, all three optional rooms, one-time rewards, security switch, armory, block finales, Warden dialogue and highway exit');
  if (!process.argv.includes('--routes-only')) await renderPrison();
})().catch(error => { console.error(error); process.exitCode = 1; });
