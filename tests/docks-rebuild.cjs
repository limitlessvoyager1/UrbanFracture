'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(412);
const H = N.Docks231;

function ticks(g, count, input) {
  for (let i = 0; i < count; i++) g.tick(1 / 60, input);
}

function make(section, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  H.start(g, section);
  g.player.hp = g.player.maxHp = 10000;
  return g;
}

function defeatEnemies(g) {
  for (const e of g.enemies) {
    if (e.hp <= 0 || e.dormant || e.entry) continue;
    e.inv = e.wakeInv = 0;
    g.damage(e, 5000, 1, true, { attacker: g.player, force: true });
  }
}

function clear(g) {
  for (let i = 0; i < 13500; i++) {
    defeatEnemies(g);
    g.player.inv = 10;
    const input = g.pending.length && !N.LockedBattles222.active(g) && !g.docks231.forklift
      ? { [g.zoneDefinition.reverse ? 'left' : 'right']: true } : {};
    g.tick(1 / 60, input);
    assert(!g.transition, 'combat clears before walking through a portal');
    if (g.zoneClear && !N.LockedBattles222.active(g) && g.settledDefeats() && !g.docks231.forklift) return;
  }
  assert.fail('Did not reach clear in ' + g.zoneDefinition.name);
}

function go(g, section) {
  const environment = g.environment156;
  const hero = g.player;
  assert(H.travel(g, section), g.zoneDefinition.name + ' has its expected portal to ' + section);
  ticks(g, 90);
  assert.equal(H.section(g), section);
  assert.equal(g.environment156, environment);
  assert.equal(g.player, hero);
}

function checkRoutes() {
  const g = make(0, 'forest');
  assert(g.player.dir < 0 && g.player.x > 3200);
  for (let i = 0; i < 1000 && !g.encounter222.completed; i++) {
    defeatEnemies(g);
    g.player.inv = 10;
    g.tick(1 / 60, {});
  }
  ticks(g, 120);
  assert(g.pending.length && !g.zoneClear);
  assert(H.portals(g).some(p => p.to === 2), 'early Shepard shortcut opens before the waterfront clears');
  clear(g);
  const waterfront = g.enemies;
  go(g, 1);
  clear(g);
  const loot = g.docks231.rooms[1]?.reward;
  assert(loot && loot.kind === 'jewelry');
  assert.equal(g.items.filter(it => it.docksReward231 === 'bar-last-thug').length, 1);
  loot.gone = true;
  ticks(g, 125);
  assert.equal(H.section(g), 0);
  assert.equal(g.enemies, waterfront);
  assert(!H.portals(g).some(p => p.to === 1));
  go(g, 2);
  clear(g);
  go(g, 3);
  clear(g);
  const district = g.enemies;
  go(g, 4);
  clear(g);
  assert.equal(H.portals(g).length, 0);
  for (const p of g.props) g.toppleProp(p);
  go(g, 3);
  assert.equal(g.enemies, district);
  assert(!H.portals(g).some(p => p.to === 4));
  go(g, 5);
  clear(g);
  go(g, 6);
  clear(g);
  assert(/ARENA/.test(H.status(g)) && !g.won);

  const q = make(0, 'reina');
  clear(q);
  go(q, 7);
  clear(q);
  const yard = q.enemies;
  go(q, 8);
  clear(q);
  for (const p of q.props) q.toppleProp(p);
  go(q, 7);
  assert.equal(q.enemies, yard);
  assert(!H.portals(q).some(p => p.to === 8));
  go(q, 9);
  clear(q);
  go(q, 10);
  clear(q);
  go(q, 11);
  clear(q);
  assert(/ARENA/.test(H.status(q)) && !q.won);

  const yacht = new N.Brawler();
  yacht.selectHero('nova');
  N.Yacht195.start(yacht, 1);
  const env = yacht.environment156, rider = yacht.player;
  yacht.pending = [];
  yacht.yachtFight195.phase = 'complete';
  yacht.startLevelClear(1, { finish: true });
  if (yacht.homeOffer327) N.Home327.resume(yacht);
  ticks(yacht, 360);
  assert(H.active(yacht) && H.section(yacht) === 0);
  assert.equal(yacht.player, rider);
  assert.equal(yacht.environment156, env);
  assert(!yacht.won);
}

function checkContainerJump() {
  const g = make(7);
  let actor;
  for (let i = 0; i < 60 && !actor; i++) {
    g.tick(1 / 60, {});
    actor = g.enemies.find(e => e.docksJump231);
  }
  assert(actor?.grappleZ > 0, 'container enemy appears above the lane');
  ticks(g, 75);
  assert(g.enemies.includes(actor) && actor.grappleZ === 0 && !actor.dormant,
    'the same enemy lands before entering ordinary combat');
}

function checkForklifts() {
  for (const index of [0, 1]) {
    const g = make(2), p = g.player;
    const config = H.forkliftConfig;
    g.pending = []; g.enemies = []; g.encounter222.active = null;
    if (index) g.docks231.forkliftDone.add(0);
    g.docks231.progress = config.triggers[index] + 10;
    p.x = 500; p.y = config.lanes[index]; p.inv = p.wakeInv = 0;
    H.hazard(g, 0);
    assert.equal(g.docks231.forklift?.phase, 'warning');
    assert.equal(g.docks231.forklift?.y, config.lanes[index]);
    assert(N.LockedBattles222.suspended(g));
    const hp = p.hp;
    for (let i = 0; i < 42; i++) H.hazard(g, 1 / 60);
    assert.equal(p.hp, hp);
    for (let i = 0; i < 240; i++) H.hazard(g, 1 / 60);
    assert.equal(p.hp, hp - config.damage);
    assert.equal(g.docks231.forklift, null);
  }
}

function renderChecks() {
  const { Image, createCanvas } = requireCanvas();
  const assets = new Map();
  sb.window = sb;
  sb.Image = class extends Image {
    get src() { return this.file; }
    set src(file) {
      this.file = file;
      super.src = fs.readFileSync('dist/' + file.split('?')[0]);
      if (file.includes('/docks-rebuild/')) assets.set(file.split('/').at(-1), this);
    }
  };
  sb.document = { createElement: () => createCanvas(1, 1) };
  sb.matchMedia = () => ({ matches: false });
  sb.PolishedSprites = { draw() { return true; } };
  sb.NeonRoute167 = { paint() {} };
  for (const file of ['stage-panels.js', 'docks-art-view.js', 'docks-view231.js',
    'scenery230.js', 'environment-view156.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
  }
  const c = createCanvas(960, 540).getContext('2d');
  const V = sb.DocksView231, art = sb.DocksArt;
  function render(g, weather = false) {
    c.clearRect(0, 0, 960, 540);
    const draw = () => V.scene(c, g);
    if (weather) {
      sb.UrbanEnvironmentView156.background(c, g, draw);
      sb.UrbanEnvironmentView156.foreground(c, g, true);
    } else draw();
    return c.getImageData(0, 0, 960, 540).data;
  }
  return V.ready.then(() => {
    assert.equal(assets.size, 17);
    for (const [name, image] of assets) {
      if (!name.endsWith('-docks.webp')) continue;
      const tile=H.levels.flatMap((level,k)=>art.layout(k)).find(tile=>tile.name+'-docks.webp'===name);
      assert(image.naturalWidth >= tile.width && image.naturalHeight >= 540);
      assert.equal(image.naturalWidth * 540, image.naturalHeight * tile.width);
    }
    const marina = assets.get('arrival-docks.webp');
    const pen = createCanvas(marina.naturalWidth, marina.naturalHeight).getContext('2d');
    pen.drawImage(marina, 0, 0);
    const sample = pen.getImageData(0, 0, marina.naturalWidth, marina.naturalHeight);
    const mask = sb.Scenery230.analyze(sample.data, sample.width, sample.height, marina.src);
    assert(mask.skyPixels > 20000, 'exposed harbor sky still follows the time of day');
    for (const [x, y] of [[.94,.16],[.88,.24],[.96,.30],[.57,.34],[.66,.26]]) {
      const pixel = Math.floor(y * sample.height) * sample.width + Math.floor(x * sample.width);
      assert.equal(mask.sky[pixel], 0, 'white yacht and skyline are retained as solid scenery');
    }

    let positions = 0, samples = 0;
    for (const [k, level] of H.levels.entries()) {
      const g = make(k), max = level.end - 960, plan = art.layout(k);
      assert(sb.NeonScenes71.start(g, level.id));
      assert.equal(H.section(g), k);
      assert.equal(sb.UrbanEnvironment156.scene(g).outdoor, level.outdoor);
      for (let x = 0; x <= max; x++) {
        let covered = x;
        for (const tile of plan) {
          if (tile.x > covered) break;
          covered = Math.max(covered, tile.x + tile.visibleWidth);
        }
        assert(covered >= x + 960);
        positions++;
      }
      const cameras = new Set([0, Math.round(max / 2), max]);
      for (const tile of plan.slice(1)) cameras.add(Math.max(0, Math.min(max, Math.round(tile.x) - 480)));
      for (const x of cameras) {
        g.camera = x;
        const rgba = render(g), top = new Set(), floor = new Set();
        for (let i = 0; i < rgba.length; i += 4) {
          assert.equal(rgba[i + 3], 255, level.id + ' has no blank pixels');
          const color = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
          if (i < 960 * 25 * 4) top.add(color);
          if (i > 960 * 490 * 4) floor.add(color);
        }
        assert(top.size > 350 && floor.size > 250, level.id + ' has textured edges without gray bands');
        samples++;
      }
    }

    for (const k of [0, 2, 11]) {
      const g = make(k);
      g.environment156.setOverride({ weather: 'clear', hour: 13, temperatureF: 60, windMph: 0 });
      const calm = render(g, true);
      g.environment156.setOverride({ weather: 'heavyRain', hour: 22, temperatureF: 60, windMph: 30 });
      g.environment156.advance(30);
      const wet = render(g, true);
      assert.notDeepEqual(wet, calm, g.zoneDefinition.key + ' has changing outdoor weather');
      if (k) assert.deepEqual(wet.subarray(960 * 450 * 4), calm.subarray(960 * 450 * 4),
        'interior floor is dry with rain visible through glass');
    }
    const g = make(2);
    g.docks231.forklift = { phase: 'drive', x: 500, y: 458 };
    const back = render(g);
    g.docks231.forklift.y = 502;
    const front = render(g);
    V.foreground(c, g);
    assert.notDeepEqual(back, front, 'native forklift renders at its lane depth');
    const p = g.props.find(prop => prop.docksCrate231);
    assert(V.prop(c, g, p));
    p.hp = 0;
    assert(V.prop(c, g, p));
    console.log('PASS Docks', positions, 'camera positions,', samples, 'rendered samples,',
      'all 12 sections, 17 assets, indoor/outdoor weather and prop rendering');
  });
}

(async () => {
  checkContainerJump();
  checkRoutes();
  checkForklifts();
  console.log('PASS Docks yacht arrival, both full routes, three returned side rooms, all rewards, two forklift lanes');
  if (!process.argv.includes('--routes-only')) await renderChecks();
})().catch(error => { console.error(error); process.exitCode = 1; });
