'use strict';

const { load } = require('../qa242/runtime.cjs');

// Native spawn templates, drops, destructibles and collection. This is a loot
// replay, not a combat playthrough. Each section is one encounter-equivalent.
const routes = {
  'Downtown · main': ['restaurant','retail','hotel-street','condos','nightlife','velvet','jackal-alley'],
  'Downtown · hotel': ['restaurant','retail','hotel-street','hotel-lobby','hotel-kitchen','hotel-alley','hotel-club','hotel-vip'],
  'Financial · streets': ['financial','investment','bank-front'],
  'Financial · bank': ['bank','elevator','vault-corridor','leroy'],
  'Later · Chinatown': ['chinatown-gate','chinatown-market','chinatown-approach','chinatown-dojo'],
  'Later · industrial sample': ['industrial-outskirts','industrial-power','industrial-storage','industrial-factory-road'],
  'Later · mall optional finds': ['mall-jewelry','mall-electronics','mall-italian']
};
const trials = 600;
const stats = values => {
  const sorted = [...values].sort((a,b) => a-b);
  return { mean: Math.round(values.reduce((a,b) => a+b, 0) / values.length),
    p10: sorted[Math.floor(sorted.length * .1)], median: sorted[Math.floor(sorted.length * .5)],
    p90: sorted[Math.floor(sorted.length * .9)] };
};
// Remove only the candidate entrypoint tag for a reproducible baseline run.
const fs = require('node:fs');
const originalRead = fs.readFileSync;
let runtime;
try {
  if (process.argv.includes('--baseline')) {
    fs.readFileSync = function (path, ...args) {
      const result = originalRead.call(this, path, ...args);
      if (path !== 'dist/index.html') return result;
      return result.replace('<script src="feastfleet-economy396.js?v=396"></script>', '');
    };
  }
  runtime = load(471);
} finally {
  fs.readFileSync = originalRead;
}
const { N, sb } = runtime;
const vm = require('node:vm');
for (const file of ['downtown-rooms350.js','downtown345.js']) {
  vm.runInContext(fs.readFileSync('dist/'+file,'utf8'), sb, {filename:file});
}
const M = N.MasterItems319;
const rng = sb.Math;
const catalog = N.PromptDrop325.catalog().map(({kind,price}) => ({kind,price}));
const outcomes = {};
for (const [route, scenes] of Object.entries(routes)) {
  const samples = [];
  const byScene = scenes.map(() => []);
  const partial = [];
  const collected = { enemy: 0, furniture: 0, found: 0 };
  let template;
  for (let trial = 0; trial < trials; trial++) {
    let seed = Math.imul(trial + 1, 0x9e3779b1) >>> 0;
    let collectionSeed = (seed ^ 0xa5a5a5a5) >>> 0;
    const pickup = (items, probability) => items.reduce((sum,item) => {
      const value = M.resolve(item)?.wallet || 0;
      if (!value) return sum;
      collectionSeed = (Math.imul(collectionSeed,1664525) + 1013904223) >>> 0;
      return sum + (collectionSeed / 4294967296 < probability ? value : 0);
    }, 0);
    rng.random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
    const g = new N.Brawler();
    let earned = 0, partiallyEarned = 0, dropBudget = 0;
    const current = [];
    for (const [i, scene] of scenes.entries()) {
      if (!sb.NeonScenes71.start(g, scene)) throw Error('Scene unavailable: '+scene);
      g.enemyDrops = dropBudget;
      g.finScene = null;
      g.transition = null;
      const director = N.LockedBattles222.init(g);
      const encounters = scene === 'elevator' ? 3 : Math.max(1,
        (director?.groups.length || 0) + (director?.config.scriptedSlots || 0));
      const enemies = [...g.enemies.map(e => e.type), ...g.pending.map(e => e.type)];
      if (scene.includes('vip') || scene === 'jackal-alley') enemies.push('thug','knifeThug');
      if (scene === 'elevator') enemies.push('thug','knifeThug','thug','thug','enforcer','knifeThug','cop','thug');
      const props = g.props.filter(p => p.hp > 0);
      const walletValue = items => items.reduce((s,item) => s + (M.resolve(item)?.wallet || 0),0);
      if (route.startsWith('Downtown')) {
        g.downtown345 = true;
        const camera = g.camera;
        for (const window of N.Downtown345.windows.filter(window => window.zone === g.zone)) {
          g.camera = window.x - 480;
          N.Downtown345.update(g);
        }
        g.camera = camera;
        g.downtown345 = false;
      }
      if (route.startsWith('Later · mall')) {
        const mall = N.Mall236;
        const section = mall.section(g);
        for (const [i,[kind,value]] of mall.loot[section].entries()) {
          mall.reward(g,section,520+i*240,485,kind,value);
        }
      }
      N.WalletLoot396?.placeFinds(g);
      const found = walletValue(g.items);
      partiallyEarned += pickup(g.items, .75);
      const foundCash = walletValue(g.items.filter(item => item.id?.startsWith('campaign-wallet396-')));
      let enemy = 0, furniture = 0;
      for (const type of enemies) {
        const start = g.items.length;
        const e = N.actor(type, g.player.x + 40, g.player.y);
        e.hp = 0;
        g.enemyDrop(e);
        enemy += walletValue(g.items.slice(start));
        partiallyEarned += pickup(g.items.slice(start), .75);
      }
      for (const prop of props) {
        const start = g.items.length;
        prop.hp = 0;
        g.revealFurniture(prop);
        furniture += walletValue(g.items.slice(start));
        partiallyEarned += pickup(g.items.slice(start), .5);
      }
      dropBudget = g.enemyDrops;
      const gross = enemy + furniture + found;
      earned += gross;
      byScene[i].push(gross);
      collected.enemy += enemy; collected.furniture += furniture; collected.found += found;
      current.push({ scene, enemies: enemies.length, destructibles: props.length, newFoundCash: foundCash, encounters });
    }
    template ??= current;
    samples.push(earned);
    partial.push(partiallyEarned);
  }
  const affordability = values => Object.fromEntries([6000,6500,7500,9000,10000,15000].map(price =>
    [price, Math.round(100 * values.filter(n => n >= price).length / values.length)]));
  outcomes[route] = {
    fullPickup: stats(samples), partialPickup: stats(partial),
    encounterCount: template.reduce((count,row) => count + row.encounters,0),
    perEncounterMean: Math.round(stats(samples).mean / template.reduce((count,row) => count + row.encounters,0)),
    sourcesMean: Object.fromEntries(Object.entries(collected).map(([k,v])=>[k,Math.round(v/trials)])),
    affordabilityPct: affordability(samples), partialAffordabilityPct: affordability(partial),
    sections: template.map((row,i) => ({ ...row, ...stats(byScene[i]) }))
  };
}
const recovery = [];
for (const [hpRatio, energyRatio] of [[.75,.75],[.4,.25],[.1,0]]) {
  const items = {};
  for (const {kind} of catalog) {
    const g = new N.Brawler();
    g.playing = true;
    const p = g.player;
    p.hp = p.maxHp * hpRatio;
    p.defense = p.maxDefense * energyRatio;
    const hp = p.hp, energy = p.defense;
    const life = g.lives;
    M.collect(g,M.create(g,kind,p.x,p.y));
    items[kind] = { hp: +(p.hp-hp).toFixed(2), energy: +(p.defense-energy).toFixed(2), lives: g.lives-life };
  }
  recovery.push({ hpRatio, energyRatio, items });
}
// Compare full refill for an identical starting deficit. Multiple supplies need
// multiple reserve trips/slots; this is a price floor, not a portability claim.
const refs = Object.fromEntries(catalog.map(item => [item.kind,item.price]));
const comparisons = recovery.map(({hpRatio,energyRatio,items}) => {
  let best = {price:refs.fullHeal, items:['fullHeal']};
  for (let slices=0; slices <= 4; slices++) for (let packs=0; packs <= 2; packs++) {
    for (let batteries=0; batteries <= 2; batteries++) for (let canisters=0; canisters <= 1; canisters++) {
      const hp = slices * items.pizza.hp + packs * items.healthPack.hp;
      const energy = batteries * items.energyBattery.energy + canisters * items.energyCanister.energy;
      if (hp + .001 < items.fullHeal.hp || energy + .001 < items.fullHeal.energy) continue;
      const price = slices*refs.pizza + packs*refs.healthPack +
        batteries*refs.energyBattery + canisters*refs.energyCanister;
      if (price < best.price) best = {price, items:[
        ...Array(slices).fill('pizza'), ...Array(packs).fill('healthPack'),
        ...Array(batteries).fill('energyBattery'), ...Array(canisters).fill('energyCanister')
      ]};
    }
  }
  return {hpRatio,energyRatio, restore:items.fullHeal, cheapestFullRefill:best,
    mealDeltaFromPromptDrop: Object.fromEntries([6000,6500,7500,9000,10000].map(price =>
      [price, price-best.price]))};
});
console.log(JSON.stringify({ trials, catalog, routes: outcomes, recovery, comparisons }, null, 2));
