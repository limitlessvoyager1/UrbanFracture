'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { load } = require('../tools/qa242/runtime.cjs');
const { createCanvas, Image } = requireCanvas();
const { N, sb } = load(404);
const scenery = new Map();
const canvas = createCanvas(960, 540), c = canvas.getContext('2d');

sb.window = sb;
sb.matchMedia = () => ({ matches: false });
sb.document = { createElement: () => createCanvas(1, 1) };
sb.Image = class extends Image {
  get src() { return this.file; }
  set src(file) {
    this.file = file;
    super.src = fs.readFileSync('dist/' + file.split('?')[0]);
    if (file.includes('yacht-rebuild/')) scenery.set(file.split('/').at(-1), this);
  }
};
sb.PolishedSprites = { ready: Promise.resolve(), draw() {} };
for (const file of ['stage-panels.js', 'yacht195-data.js', 'yacht-art-view.js',
  'yacht-view195.js', 'scenery230.js', 'environment-view156.js', 'downtown345.js']) {
  vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
}

function render(g, weather = false) {
  c.clearRect(0, 0, 960, 540);
  c.save();
  sb.YachtView195.begin(c, g);
  const draw = () => sb.YachtView195.scene(c, g);
  if (weather) {
    sb.UrbanEnvironmentView156.background(c, g, draw);
    sb.UrbanEnvironmentView156.foreground(c, g);
  } else draw();
  c.restore();
  return c.getImageData(0, 0, 960, 540).data;
}

function inspectPixels(pixels) {
  let gaps = 0, key = 0;
  const floor = new Set(), top = new Set();
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], a = pixels[i + 3];
    if (a !== 255) gaps++;
    if (r > 170 && b > 165 && g < 70) key++;
    if (i < 960 * 22 * 4) top.add((r << 16) | (g << 8) | b);
    if (i >= 960 * 490 * 4) floor.add((r << 16) | (g << 8) | b);
  }
  assert.equal(gaps, 0, 'camera and rocking expose no blank pixels');
  assert(key < 30, 'openings have clear edges without chroma spill');
  assert(top.size > 150 && floor.size > 500, 'original texture on top edge and floor');
}

(async () => {
  const Y = N.Yacht195, V = sb.YachtView195;
  await V.ready;
  assert.equal(scenery.size, 5);
  for (const [name, image] of scenery) {
    assert(image.naturalWidth >= 1120 && image.naturalHeight >= 540);
    if (name === 'harbor.webp') continue;
    assert.equal(image.naturalWidth * 540, image.naturalHeight * 1120);
    const pen = createCanvas(image.naturalWidth, image.naturalHeight).getContext('2d');
    pen.drawImage(image, 0, 0);
    const pixels = pen.getImageData(0, 0, image.naturalWidth, image.naturalHeight).data;
    let transparent = 0, floorGaps = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparent++;
      if (i >= pixels.length * .84 && pixels[i] !== 255) floorGaps++;
    }
    assert(transparent > 18000, name + ' has genuine open windows or railings');
    assert.equal(floorGaps, 0, name + ' has an uninterrupted playable floor');
  }

  let samples = 0, cameraPositions = 0;
  for (const [k, level] of Y.levels.entries()) {
    const g = new N.Brawler();
    g.downtown345 = g.uptownReview = true;
    assert(N.Downtown345.playtestScene({ id: level.id, zone: Y.base + k }));
    assert(sb.NeonScenes71.start(g, level.id));
    assert.equal(Y.section(g), k);
    assert.equal(sb.UrbanEnvironment156.scene(g).outdoor, k === 0);
    const max = level.end - 960, plan = sb.YachtArt.layout(k);
    assert.equal(plan[0].x, 0);
    assert.equal(plan.at(-1).x + 1120, level.end);
    for (let x = 0; x <= max; x++) {
      let end = x;
      for (const tile of plan) {
        if (tile.x > end) break;
        end = Math.max(end, tile.x + tile.visibleWidth);
      }
      assert(end >= x + 960);
      cameraPositions++;
    }
    for (const x of [0, Math.round(max / 2), max]) {
      g.camera = x;
      for (const t of [1, 6.4, 11.9, 22.5]) {
        g.time = t;
        inspectPixels(render(g));
        samples++;
      }
    }
    g.camera = 0;
    g.environment156.setOverride({ weather: 'clear', hour: 13, windMph: 0, temperatureF: 58 });
    const calm = render(g, true);
    g.environment156.setOverride({ weather: 'heavyRain', hour: 21, windMph: 25, temperatureF: 58 });
    g.environment156.advance(34);
    const wet = render(g, true);
    assert.notDeepEqual(wet, calm, 'exterior or views through windows respond to the weather');
    if (k === 1) {
      const bottom = 960 * 480 * 4;
      let changed = 0;
      for (let i = bottom; i < wet.length; i++) if (Math.abs(wet[i] - calm[i]) > 2) changed++;
      assert.equal(changed, 0, 'lounge floor stays sheltered up to Canvas blending rounding');
    }
    const move = V.motion(g, false);
    assert(Math.abs(move.roll) > 0 && Math.abs(move.heave) > 0);
    const reduced = V.motion(g, true);
    assert.equal(reduced.roll + reduced.heave, 0);
  }
  const deck = new N.Brawler();
  Y.start(deck, 0);
  const x = Y.doorX(deck), env = deck.environment156;
  deck.camera = deck.zoneDefinition.end - 960;
  deck.player.x = deck.player.prevX = x;
  deck.player.y = deck.player.prevY = 450;
  assert(!Y.enterInterior(deck), 'the physical door is locked during deck combat');
  deck.enemies = []; deck.pending = [];
  deck.tick(1 / 60, { up: true });
  assert.equal(deck.transition?.doorX, x, 'pressing Up walks to the artwork door');
  for (let i = 0; i < 150 && deck.transition; i++) deck.tick(1 / 60, {});
  assert.equal(Y.section(deck), 1);
  assert.equal(deck.environment156, env, 'weather carries into the lounge');
  assert(sb.Yacht195Data.frames.every(f => f.image.naturalWidth >= f.w && f.image.naturalHeight >= f.h),
    'all Arthur poses decode in the active renderer');
  console.log('PASS yacht', cameraPositions, 'camera positions,', samples,
    'rendered samples, separate harbor, sheltered lounge, full Arthur sprite set');
})().catch(error => { console.error(error); process.exitCode = 1; });
