'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { resolve } = require('node:path');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { load } = require('../tools/qa242/runtime.cjs');

const { createCanvas, Image } = requireCanvas();
const { N, sb } = load(404);
const startIds = ['uptown', 'uptown-mall', 'uptown-park', 'uptown-woods', 'uptown-deep-woods',
  'uptown-lab-storage', 'uptown-lab-workroom', 'uptown-riverfront'];
const sources = new Map();
const feet = [];
sb.window = sb;
sb.document = { createElement: () => createCanvas(1, 1) };
sb.Image = class extends Image {
  get src() { return this.file; }
  set src(file) {
    this.file = file;
    super.src = fs.readFileSync(resolve('dist', file.split('?')[0]));
    sources.set(file, this);
  }
};
sb.PolishedSprites = {
  draw() {},
  drawCitizen(c) { feet.push(c.getTransform().f); }
};

for (const file of ['uptown-view113.js', 'stage-panels.js', 'uptown-art-view.js', 'park-visitors-view161.js', 'woods139.js',
  'lab-view149.js', 'river-traffic151-data.js', 'riverfront-view151.js', 'sterling152-data.js',
  'sterling-view152.js', 'scenery230.js', 'environment-view156.js', 'downtown345.js']) {
  vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
}

function render(c, g, weather = false) {
  c.clearRect(0, 0, 960, 540);
  const backdrop = () => sb.NeonUptown.drawWorld(c, g, true);
  if (weather) {
    sb.UrbanEnvironmentView156.background(c, g, backdrop);
    sb.UrbanEnvironmentView156.foreground(c, g, true);
  } else backdrop();
  return c.getImageData(0, 0, 960, 540).data;
}

function assertFilled(pixels, label) {
  const topColors = new Set();
  let blanks = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] !== 255) blanks++;
    if (i < 960 * 44 * 4) topColors.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]);
  }
  assert.equal(blanks, 0, label + ' has no uncovered pixels');
  assert(topColors.size > 500, label + ' has textured roofline or sky instead of a flat strip');
}

(async () => {
  const U = sb.NeonUptown;
  await U.ready;
  const renderCivilian = sb.PolishedSprites.drawCitizen;
  sb.PolishedSprites.drawCitizen = function (c, actor, ...args) {
    feet.push(c.getTransform().f);
    assert(renderCivilian.call(this, c, actor, ...args), 'pedestrian uses a loaded production sprite');
  };
  const { rows } = sb.ParkVisitors161;
  assert.equal(rows.length, 2);
  for (const { frames } of rows) {
    assert.equal(frames.length, 5);
    for (const { image, anchor, bottom } of frames) {
      assert(anchor > 0 && anchor < image.width);
      assert(bottom > image.height / 2 && bottom < image.height, 'frame includes the feet inside the source cell');
    }
  }
  const art = [...sources].filter(([url]) => url.startsWith('assets/uptown-rebuild/'));
  assert.equal(art.length, 14);
  for (const [url, image] of art) {
    assert(image.naturalWidth >= 1120 && image.naturalHeight >= 540, url);
    assert.equal(image.naturalWidth * 540, image.naturalHeight * 1120, url + ' uses uniform scale');
  }

  const canvas = createCanvas(960, 540), c = canvas.getContext('2d');
  let viewportCount = 0;
  for (const [zone, id] of startIds.entries()) {
    const g = new N.Brawler();
    g.downtown345 = true;
    g.uptownReview = true;
    assert(sb.NeonScenes71.start(g, id), id + ' launches through Scene Select');
    assert.equal(g.zone, zone);
    assert(g.uptown);
    const { start, end } = g.zoneDefinition;
    const plan = U.rebuilt.layout(zone);
    assert.equal(plan[0].x, start);
    assert.equal(plan.at(-1).x + 1120, end);
    for (let camera = start; camera <= end - 960; camera++) {
      let covered = camera;
      for (const tile of plan) {
        if (tile.x > covered) break;
        covered = Math.max(covered, tile.x + 1120);
      }
      assert(covered >= camera + 960, id + ' covers viewport at ' + camera);
      viewportCount++;
    }
    const cameras = new Set([start, end - 960, Math.round((start + end - 960) / 2)]);
    for (const tile of plan.slice(1)) if (tile.x - 480 >= start && tile.x - 480 <= end - 960) {
      cameras.add(Math.round(tile.x - 480));
    }
    for (const camera of cameras) {
      g.camera = camera;
      assertFilled(render(c, g), id + '@' + camera);
    }
    if (zone < 3) {
      g.camera = start;
      g.uptownPeds = [{ x: start + 200, y: 378, dir: zone % 2 ? -1 : 1, pose: zone % 2, uptown: true,
        fleeing: zone === 1, runPhase: .5 }];
      const before = JSON.stringify(g.uptownPeds);
      feet.length = 0;
      render(c, g);
      assert.deepEqual(feet, [U.rebuilt.civilianSole(zone)], id + ' plants civilian feet');
      assert.equal(JSON.stringify(g.uptownPeds), before, 'render preserves civilian state');
    }
    assert.equal(sb.UrbanEnvironment156.scene(g).outdoor, ![5, 6].includes(zone), id);
    if (zone === 5) {
      g.camera = end - 960;
      const locked = render(c, g);
      g.zoneClear = true;
      g.lab149.phase = 'StorageExitReady';
      assert.notDeepEqual(render(c, g), locked, 'storage door opens after clear');
      g.enemies = []; g.pending = [];
      const door = N.Lab149.door(g);
      g.player.x = g.player.prevX = door.x - 28;
      g.player.y = g.player.prevY = door.y;
      g.tick(1 / 60, { right: true });
      assert.equal(g.lab149.phase, 'EnteringWorkroom');
      for (let i = 0; i < 82; i++) g.tick(1 / 60, {});
      assert.equal(g.zone, 6, 'storage exit connects to the workroom');
      assert.equal(g.player.x, N.Lab149.door(g).x + 55, 'workroom left is the arrival door');
    }
    if (zone === 6) {
      const unlit = render(c, g);
      g.lab149.fireAt = g.time - 5;
      g.lab149.phase = 'FireFight';
      assert.notDeepEqual(render(c, g), unlit, 'fire changes the cabin during the story');
      g.lab149.camera = start;
      assert(N.Lab149.victory(g));
      const exit = N.Lab149.exit(g);
      const event = g.event.bind(g);
      let escapePosition;
      g.event = (type, ...args) => {
        if (type === 'labEscape149') escapePosition = { x: g.player.x, y: g.player.y };
        return event(type, ...args);
      };
      for (let i = 0; i < 115 && !escapePosition; i++) g.tick(1 / 60, {});
      assert.deepEqual(escapePosition, { x: exit.x, y: exit.y }, 'escape ends at the visible workroom exit');
      assert(g.estates196, 'escape continues to Estates through the campaign handoff');
    }
    if (zone === 7) {
      g.camera = end - 960;
      const approach = render(c, g);
      g.sterling152.phase = 'DockReady';
      assert.notDeepEqual(render(c, g), approach, 'dock approach reacts to the confrontation ending');
    }
  }

  const g = new N.Brawler();
  sb.NeonScenes71.start(g, 'uptown-park');
  g.environment156.setOverride({ weather: 'clear', windMph: 0, temperatureF: 65, hour: 13 });
  const clear = render(c, g, true);
  g.environment156.setOverride({ weather: 'heavyRain', windMph: 34, windDegrees: 90, hour: 18, temperatureF: 65 });
  g.environment156.advance(30);
  assert.notDeepEqual(render(c, g, true), clear, 'weather changes the rendered stage');
  assert(g.environment156.effective().rain > 0);
  g.environment156.setOverride({ weather: 'heavySnow', windMph: 23, windDegrees: 270, hour: 21, temperatureF: 20 });
  g.environment156.advance(120);
  assert(g.environment156.effective().snowCover > 0, 'snow accumulates on the outdoor route');
  assertFilled(render(c, g, true), 'park in snow');

  const foliage = sb.Scenery230;
  for (const [url, image] of art.filter(([url]) => !/\/(storage|workroom)\.webp$/.test(url))) {
    const p = createCanvas(image.naturalWidth, image.naturalHeight).getContext('2d');
    p.drawImage(image, 0, 0);
    const data = p.getImageData(0, 0, image.naturalWidth, image.naturalHeight).data;
    const result = foliage.analyze(data, image.naturalWidth, image.naturalHeight, url);
    const tree = result?.regions?.find(q => q.kind === 'foliage' || q.kind === 'branch');
    assert(tree, 'wind has artwork to move in ' + url);
    const wx = deg => foliage.displacement({ ...tree, h: tree.bottom - tree.y, phase: 0 },
      { windMph: 32, windDegrees: deg, elapsed: 1 }, tree.y).x;
    assert(wx(90) < 0 && wx(270) > 0, 'foliage reacts to both wind directions in ' + url);
  }
  console.log('PASS Uptown', viewportCount, 'camera positions, 14 backgrounds, all eight sections, civilian placement, story cues and outdoor weather.');
})().catch(error => { console.error(error); process.exitCode = 1; });
