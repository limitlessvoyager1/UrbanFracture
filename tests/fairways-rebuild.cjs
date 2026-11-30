'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { load } = require('../tools/qa242/runtime.cjs');
const { createCanvas, Image } = requireCanvas();
const { N, sb } = load(404);
const backdrops = [];
const canvas = createCanvas(960, 540), c = canvas.getContext('2d');

sb.window = sb;
sb.document = { createElement: () => createCanvas(1, 1) };
sb.Image = class extends Image {
  get src() { return this.file; }
  set src(file) {
    this.file = file;
    super.src = fs.readFileSync('dist/' + file.split('?')[0]);
    if (file.includes('fairways-rebuild/')) backdrops.push(this);
  }
};
sb.PolishedSprites = { ready: Promise.resolve(), draw() {} };
for (const file of ['stage-panels.js', 'estates196-data.js', 'fairways-art-view.js',
  'estates-view196.js', 'scenery230.js', 'environment-view156.js', 'downtown345.js']) {
  vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, { filename: file });
}

function render(g, withWeather = false) {
  const draw = () => sb.EstatesView196.scene(c, g);
  c.clearRect(0, 0, 960, 540);
  if (withWeather) {
    sb.UrbanEnvironmentView156.background(c, g, draw);
    sb.UrbanEnvironmentView156.foreground(c, g, true);
  } else draw();
  return c.getImageData(0, 0, 960, 540).data;
}

function inspectPixels(pixels) {
  const top = new Set(), floor = new Set();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] !== 255) assert.fail('A Fairways panel leaves uncovered pixels');
    const colour = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
    if (i < 960 * 30 * 4) top.add(colour);
    if (i >= 960 * 490 * 4) floor.add(colour);
  }
  assert(top.size > 500, 'top edge retains art detail');
  assert(floor.size > 300, 'floor retains art detail');
}

(async () => {
  const V = sb.EstatesView196, F = N.Estates196, P = sb.FairwaysArt;
  await V.ready;
  assert.equal(backdrops.length, 12);
  for (const image of backdrops) {
    assert(image.naturalWidth >= 1120 && image.naturalHeight >= 540);
    assert.equal(image.naturalWidth * 540, image.naturalHeight * 1120);
  }

  let positions = 0, samples = 0, civilians = 0;
  for (const [k, level] of F.levels.entries()) {
    const g = new N.Brawler();
    g.downtown345 = g.uptownReview = true;
    assert(N.Downtown345.playtestScene({ id: level.id, zone: F.base + k }));
    assert(sb.NeonScenes71.start(g, level.id));
    assert.equal(F.section(g), k);
    const { start, end } = level, layout = P.layout(k);
    assert.equal(layout[0].x, start);
    assert.equal(layout.at(-1).x + 1120, end);
    for (let x = start; x <= end - 960; x++) {
      let filled = x;
      for (const tile of layout) {
        if (tile.x > filled) break;
        filled = Math.max(filled, tile.x + 1120);
      }
      assert(filled >= x + 960);
      positions++;
    }
    const cameras = new Set([start, end - 960, Math.round((start + end - 960) / 2)]);
    for (const tile of layout.slice(1)) {
      cameras.add(Math.max(start, Math.min(end - 960, Math.round(tile.x - 480))));
    }
    for (const x of cameras) {
      g.camera = x;
      inspectPixels(render(g));
      samples++;
    }
    g.camera = 0;
    const initial = JSON.stringify(g.estatesCitizens196);
    for (const actor of g.estatesCitizens196) {
      const state = V.citizenState(g, actor);
      if (!state.art) continue;
      assert(state.art.image.naturalWidth >= state.art.w);
      assert(state.art.image.naturalHeight >= state.art.h);
      assert(state.y >= 425 && state.y <= 434, 'civilian stands on the authored path');
      civilians++;
    }
    render(g);
    assert.equal(JSON.stringify(g.estatesCitizens196), initial);
    assert.equal(sb.UrbanEnvironment156.scene(g).outdoor, k !== 4);
  }

  const g = new N.Brawler();
  F.start(g, 5);
  g.environment156.setOverride({ weather: 'clear', windMph: 0, temperatureF: 65, hour: 13 });
  const clear = render(g, true);
  g.environment156.setOverride({ weather: 'heavyRain', windMph: 34, windDegrees: 90, hour: 18, temperatureF: 65 });
  g.environment156.advance(30);
  assert.notDeepEqual(render(g, true), clear, 'rain changes the outdoor render');
  const fairway = backdrops.find(image => image.src.endsWith('/golf.webp'));
  c.clearRect(0, 0, 960, 540);
  const source = createCanvas(fairway.naturalWidth, fairway.naturalHeight).getContext('2d');
  source.drawImage(fairway, 0, 0);
  const weather = sb.Scenery230.prepare(source.getImageData(0, 0, fairway.naturalWidth, fairway.naturalHeight),
    fairway.naturalWidth, fairway.naturalHeight, fairway.src, source.canvas);
  assert(weather.skyPixels > 1000 && weather.segments.length > 0, 'sky and foliage masks are populated');
  const leaves = weather.segments[0];
  assert(sb.Scenery230.displacement(leaves, { windMph: 28, windDegrees: 90, elapsed: 4 }, leaves.y).dx !== 0);

  F.start(g, 4);
  g.environment156.setOverride({ weather: 'clear', windMph: 0, temperatureF: 65, hour: 13 });
  const indoor = render(g, true);
  g.environment156.setOverride({ weather: 'heavySnow', windMph: 30, temperatureF: 20, hour: 21 });
  const winter = render(g, true);
  assert.notDeepEqual(winter, indoor, 'lounge exterior glass reflects the shared world state');
  assert.deepEqual(winter.slice(960 * 430 * 4), indoor.slice(960 * 430 * 4), 'outdoor weather stays off the lounge floor');
  console.log('PASS Fairways', positions, 'camera positions,', samples, 'native render samples,',
    civilians, 'civilian placements, 12 assets, outdoor weather and sheltered lounge');
})().catch(error => { console.error(error); process.exitCode = 1; });
