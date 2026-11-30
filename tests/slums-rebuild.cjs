'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { load } = require('../tools/qa242/runtime.cjs');
const { requireCanvas } = require('../tools/fighter-render/prerequisites.cjs');
const { N, sb } = load(420);
const F = N.Slums202;

function start(k, hero = 'reina') {
  const g = new N.Brawler();
  g.selectHero(hero);
  g.downtown345 = g.uptownReview = true;
  assert(sb.NeonScenes71.start(g, F.levels[k].id));
  assert.equal(F.section(g), k);
  g.player.hp = g.player.maxHp = 10000;
  return g;
}

function tick(g, input) {
  if (g.homeOffer327) N.Home327.resume(g);
  g.tick(1 / 60, input ?? {});
}

function until(g, expect, message, input, limit = 1500) {
  for (let i = 0; i < limit; i++) {
    if (expect()) return;
    tick(g, input?.());
  }
  assert.fail(message + ' at ' + g.zoneDefinition.id + ' ' + JSON.stringify({x:g.player.x,y:g.player.y,levelClear:g.levelClear,story:g.slumsStory204?.phase,clear:g.zoneClear,pending:g.pending.map(e=>e.at),alive:g.enemies.filter(e=>e.hp>0).map(e=>[e.type,e.x,!!e.entry,e.dormant]),progress:g.slumsState202?.progress, pit:g.player.pitFall202, arson:g.fireEscape203?.arson?.phase}));
}

function position(g, x, y) {
  g.player.x = g.player.prevX = x;
  g.player.y = g.player.prevY = y;
  g.camera = Math.max(0, Math.min(g.zoneDefinition.end - 960, x - 350));
}

function defeat(g, e) {
  e.inv = e.wakeInv = 0;
  g.damage(e, 99999, 1, true, { attacker:g.player, force:true, special:true });
}

function clear(g) {
  const d = g.zoneDefinition;
  until(g, () => g.zoneClear && g.settledDefeats() && !g.pending.length, 'Every combat wave must settle', () => {
    g.player.inv = 15;
    if (!g.slumsStory204 && !g.transition) {
      for (const e of g.enemies) if (e.hp > 0 && !e.entry && !e.dormant) defeat(g, e);
      const q = g.pending[0];
      if (q && g.enemies.every(e=>e.hp<=0) && F.state(g).progress < q.at && !g.player.pitFall202) {
        position(g, d.dir202 > 0 ? q.at + 8 : d.end - q.at - 8, 508);
      }
    }
    return {};
  }, 3800);
}

function enter(g, to) {
  clear(g);
  if (to === 13) {
    position(g, g.zoneDefinition.end - 162, 482);
    tick(g, { right:true });
    assert(g.transition?.slumsRoof203);
  } else {
    const exit = F.exit(g, to);
    const section = F.section(g);
    const input = exit.input || (section === 0 && to === 1 ? 'down' : 'up');
    position(g, exit.x, Math.min(509, Math.max(451, exit.y)));
    tick(g, { [input]:true });
    assert(g.transition?.slums202 && g.transition.to === to, 'Trigger at the real exit from ' + section + ' to ' + to);
  }
  until(g, () => F.section(g) === to && !g.transition, 'Route transfer completes', undefined, 300);
}

function progression() {
  const apartments = start(0, 'orion'), p = apartments.player, clock = apartments.environment156;
  const initial = F.state(apartments);
  assert(initial.citizens.length >= 3 && initial.gang.length > 0);
  assert(apartments.props.some(q => q.slumsCar202));
  assert(!F.travel(apartments, 2));
  for (const stage of [2,3,4,5,6,7,13,14,15,16,17,18,11,19,20]) {
    enter(apartments, stage);
    assert.equal(apartments.player, p);
    assert.equal(apartments.environment156, clock);
    if (stage === 13) assert.equal(apartments.slumsJumpHistory203.length, 1);
    if (stage === 16) {
      const fire = apartments.fireEscape203;
      assert(fire.started && fire.remaining < 240 && fire.shots.length === 2 && fire.shots.every(q => q.hit));
    }
    if (stage === 11) assert(F.state(apartments).from203 === 'apartments' && apartments.fireEscape203.safe);
  }
  assert(apartments.enemies.filter(e => e.aidan204).length === 2);
  clear(apartments);
  until(apartments, () => apartments.prison224 && !apartments.transition, 'Tavern victory enters Prison');
  assert.equal(apartments.player, p);
  assert.equal(apartments.environment156, clock);

  for (const fork of [11,12]) {
    const store = start(0, 'reina');
    const player = store.player, environment = store.environment156;
    for (const stage of [1,8,9,10,fork,fork === 11 ? 19 : 21,fork === 11 ? 20 : 22]) enter(store, stage);
    assert.equal(store.slumsRoute203, 'store');
    if (fork === 11) {
      assert.equal(store.enemies.filter(e => e.aidan204).length, 2);
    } else {
      assert(store.slumsStory204?.phase === 'intro');
      assert(store.enemies.some(e => e.colt204 && e.dormant));
      assert(store.enemies.every(e => !e.aidan204));
      clear(store);
      until(store, () => store.subway238 && !store.transition, 'Colt outro enters Subway');
      assert(store.events.some(e => e.type === 'slumsStory204' && e.phase === 'outro'));
      assert.equal(store.player, player);
      assert.equal(store.environment156, environment);
      assert(sb.NeonScenes71.start(store,N.Subway238.sceneId(store)), 'Subway retry stays in the station');
      assert(N.Subway238.section(store) === 0);
    }
  }
  const route = new N.Brawler();
  route.selectHero('nova');
  N.Route74197.start(route, 2);
  route.pending.length = 0;
  route.enemies.length = 0;
  position(route, route.zoneDefinition.end - 70, 478);
  until(route, () => F.active(route) && !route.transition, 'Route 74 enters Rivermere Street');
  assert.equal(F.section(route), 0);

  const optional = start(2);
  optional.pending.length = 0;
  optional.enemies.length = 0;
  optional.zoneClear = true;
  position(optional, 1920, 450);
  assert(N.CacheRooms336.enter(optional,'rivermere-open'));
  assert(N.CacheRooms336.leave(optional));
  assert.equal(F.section(optional), 2);
  assert.equal(optional.player.x, 1920);
  console.log('PASS Slums Route 74 arrival, all apartment floors, both store forks, rooftop leap, timed fire escape, optional apartment and both campaign exits');
}

async function rendering() {
  const { createCanvas, Image } = requireCanvas();
  const assets = new Map();
  sb.window = sb;
  sb.Image = class LocalImage extends Image {
    set src(file) {
      this.path = file;
      super.src = fs.readFileSync('dist/' + file.split('?')[0]);
      assets.set(file, this);
    }
    get src() { return this.path; }
  };
  sb.document = {
    createElement: () => createCanvas(1,1),
    documentElement: { hasAttribute: name => name === 'data-bundled-scenery' }
  };
  sb.matchMedia = () => ({matches:false});
  sb.PolishedSprites = { draw() {}, ready:Promise.resolve() };
  sb.NeonRoute167 = { paint() {} };
  for (const file of ['stage-panels.js','scenery230.js','environment-view156.js','slums-art-view.js','slums-view202.js',
    'slums-view203.js','slums204-data.js','slums-view204.js','slums-view337.js','subway-view238.js']) {
    vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), sb, {filename:file});
  }
  await Promise.all([sb.PolishedSprites.ready,sb.SubwayView238.ready]);
  const art = sb.SlumsArt;
  assert.equal([...assets.keys()].filter(k=>k.startsWith('assets/slums-rebuild')).length,17);
  const canvas = createCanvas(960,540), c = canvas.getContext('2d');
  const weather = sb.UrbanEnvironmentView156;
  function render(g, lighting = false) {
    c.clearRect(0,0,960,540);
    const scene = () => sb.SlumsView202.scene(c,g);
    if (lighting) weather.background(c,g,scene);
    else scene();
    return c.getImageData(0,0,960,540).data;
  }
  function inspect(data, label) {
    const tops = new Set(), floors = new Set();
    for (let i=0;i<data.length;i+=4) {
      if(data[i+3]!==255)assert.fail(label+' must be opaque at '+((i/4)%960)+','+Math.floor(i/4/960)+' (alpha '+data[i+3]+')');
      const pixel = data[i]*65536+data[i+1]*256+data[i+2];
      if (i<960*38*4) tops.add(pixel);
      if (i>960*465*4) floors.add(pixel);
    }
    assert(tops.size>145 && floors.size>145,label+' must have textured art at the top and floor');
  }
  let positions=0, frames=0;
  for (const [k,level] of F.levels.slice(0,23).entries()) {
    const g=start(k), plan=art.layout(k), max=level.end-960;
    assert.equal(sb.EnvironmentController162.enroll(g).outdoor,[0,7,10,11,12,13,19,21].includes(k));
    for (const tile of plan) {
      const im=assets.get('assets/slums-rebuild/'+tile.name+'-slums.avif');
      assert(im.naturalWidth>=tile.width && im.naturalHeight>=540);
    }
    for (let x=0;x<=max;x++) {
      let edge=x;
      for (const tile of plan) {
        if (edge<tile.x-.00001) break;
        edge=Math.max(edge,tile.x+tile.visibleWidth);
      }
      assert(edge>=x+960-.00001);
      positions++;
    }
    for (const x of new Set([0,max,Math.round(max/2),...plan.slice(1).map(q=>Math.round(Math.max(0,Math.min(max,q.x-420))))])) {
      g.camera=x;
      inspect(render(g),level.id+' camera '+x);
      frames++;
    }
  }
  const roof=start(7);
  for (const phase of ['run','jump','land']) {
    roof.camera=roof.zoneDefinition.end-455;
    roof.transition={slumsRoof203:true,phase,end:roof.zoneDefinition.end};
    inspect(render(roof),'roof '+phase);
  }
  c.clearRect(0,0,960,540);
  assert(art.cacheApartment(c));
  inspect(c.getImageData(0,0,960,540).data,'optional apartment');
  const street=start(0);
  street.environment156.setOverride({hour:12,weather:'clear',temperatureF:64,windMph:0});
  const day=render(street,true);
  street.environment156.setOverride({hour:22,weather:'heavySnow',temperatureF:15,windMph:27});
  street.environment156.advance(90);
  assert(street.environment156.effective().snowCover>0);
  assert.notDeepEqual(render(street,true),day);
  const tavern=start(20);
  tavern.environment156.setOverride({hour:12,weather:'clear',temperatureF:64});
  tavern.camera=640;
  const calm=render(tavern,true);
  tavern.environment156.setOverride({hour:22,weather:'heavyRain',temperatureF:51,windMph:25});
  tavern.environment156.advance(10);
  const wet=render(tavern,true);
  const floor=(493*960+480)*4;
  assert.deepEqual(wet.slice(floor,floor+4),calm.slice(floor,floor+4));
  const lookout=(201*960+565)*4;
  assert.notDeepEqual(wet.slice(lookout,lookout+4),calm.slice(lookout,lookout+4),'weather shades Tavern windows');
  const station=new N.Brawler();
  N.Subway238.start(station,0);
  c.clearRect(0,0,960,540);
  sb.SubwayView238.scene(c,station);
  const layers = sb.SubwayView238.art;
  assert(layers.track247.naturalWidth>960 && layers.departure.naturalWidth && layers['train-closed'].naturalWidth);
  assert(c.getImageData(460,205,100,70).data.some(value=>value>100));
  assert.equal([...assets.keys()].filter(name=>name.startsWith('assets/subway/')&&name.includes('.avif')).length,10);
  console.log('PASS Slums',positions,'camera positions,',frames+4,'render samples, roof gap, interior shelter and outdoor weather');
}

(async()=>{
  progression();
  if (!process.argv.includes('--routes-only')) await rendering();
})().catch(e=>{ console.error(e); process.exitCode=1; });
