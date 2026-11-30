'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const {load} = require('../tools/qa242/runtime.cjs');
const {N, sb} = load(396);
const catalog = N.FeastFleetConfig;
const M = N.MasterItems319;

function scene(id) {
  const g = new N.Brawler();
  assert.ok(sb.NeonScenes71.start(g,id));
  g.playing = true;
  g.finScene = null;
  return g;
}

const plain = value => JSON.parse(JSON.stringify(value));
assert.deepEqual(Object.values(catalog.meals).map(meal => [meal.price,meal.seconds]),
  [[6000,90],[6500,25],[7500,75],[9000,20],[10000,15]]);
assert.equal(catalog.deliverySeconds,45);
assert.equal(catalog.orderCooldownSeconds,600);
assert.equal(catalog.maxPendingOrders,1);
assert.equal(catalog.maxActiveBonuses,1);
assert.equal(catalog.ordinaryDamageReductionCap,.6);
assert.deepEqual(plain(catalog.meals.burger.bonus), {
  specialCharges: 2,
  waiveHpCost: true,
  waiveEnergyCost: false,
  eligibleSpecials: 'hpOnly',
  consumeOn: 'specialStart'
});
assert.deepEqual(plain(catalog.orderRecovery), {
  sameRunAndMission: 'resumeWaiting',
  differentRunOrMission: 'refundOnce'
});
assert.equal(catalog.deliveryLocation.requiresReviewedZone,true);
assert.equal(catalog.deliveryLocation.outdoorByDefault,true);
assert.match(catalog.deliveryLocation.unavailableMessage,/can’t deliver here/);

assert.deepEqual(plain(N.PromptDrop325.catalog().map(item => item.price)),
  [1500,2500,3500,5000,9000,15000]);

assert.equal(catalog.bonusClock.pauseDuringCutscenes,true);
assert.equal(catalog.bonusClock.pauseDuringMenus,true);
assert.equal(catalog.enemyResponse.resumeNormalPatternOnExpiry,true);

{
  const hotel = scene('hotel-street');
  const locate = N.FeastFleetTestRoutes.grandHotel;
  const route = locate(hotel);
  assert.equal(route,catalog.deliveryLocation.testZones[0]);
  assert.equal(route.testOnly,true);
  assert.equal(route.handoff.x,hotel.zoneDefinition.start + 305);
  assert.ok(route.handoff.y > 445,'handoff is clear of the lobby input lane');
  assert.equal(locate(scene('hotel-lobby')),null);
  assert.equal(locate(scene('retail')),null);
  hotel.props.push({x:3550,y:500,hp:10,solid:true});
  assert.equal(locate(hotel),null,'road obstruction rejects the route');
  hotel.props.at(-1).hp = 0;
  assert.equal(locate(hotel),route);
  hotel.transition = {};
  assert.equal(locate(hotel),null);
}

{
  const tips = N.FeastFleetTips;
  const order = (id, meal) => ({id, meal, pricePaid: catalog.meals[meal].price, status: 'pending'});
  const mustNotRoll = () => assert.fail('untipped or already completed delivery rolled');
  const first = tips.settleDelivery(order('first', 'pizza'), null, 4_000, mustNotRoll);
  assert.equal(first.wallet, 4_000);
  assert.equal(tips.tipQuote(first.delivery, 599), null);
  assert.equal(tips.tipQuote(first.delivery, 600), 600);
  assert.equal(tips.tipQuote(order('pending', 'pizza'), 1_000), null);
  const tipped = tips.addTip(first.delivery, first.wallet);
  assert.equal(tipped.wallet, 3_400);
  assert.equal(tipped.delivery.tipPaid, 600);
  assert.equal(tips.addTip(tipped.delivery, tipped.wallet), null);
  const cases = [
    ['pizza', 90, 'maxHpMultiplier', 1.30],
    ['takeout', 25, 'damageReduction', .4],
    ['burger', 75, 'specialCharges', 3],
    ['tacos', 20, 'unlimitedEligibleEnergy', true],
    ['chicken', 25, 'outgoingMultiplier', 1.25]
  ];
  for (const [key, seconds, field, value] of cases) {
    const next = tips.settleDelivery(order(key, key), tipped.delivery, 2_000, () => .1);
    assert.equal(next.delivery.reward, 'mealBoost');
    assert.equal(next.delivery.effectiveMeal.seconds, seconds);
    assert.equal(next.delivery.effectiveMeal.bonus[field], value);
    assert.equal(tips.tipQuote(next.delivery, next.wallet), null);
    const following = tips.settleDelivery(order('later', key), next.delivery, 2_000, mustNotRoll);
    assert.equal(following.delivery.reward, 'none');
    assert.equal(following.delivery.effectiveMeal, catalog.meals[key]);
  }
  for (const [key, refund] of Object.entries({
    pizza: 1200, chicken: 1300, burger: 1500, takeout: 1800, tacos: 2000
  })) {
    const result = tips.settleDelivery(order('discount-'+key, key), tipped.delivery, 200, () => .5);
    assert.equal(result.delivery.reward, 'refund');
    assert.equal(result.delivery.refund, refund);
    assert.equal(result.wallet, 200 + refund);
    assert.equal(result.delivery.effectiveMeal, catalog.meals[key]);
    assert.equal(tips.tipQuote(result.delivery, result.wallet), null);
  }
  const discounted = tips.settleDelivery(order('discount', 'takeout'), tipped.delivery, 200, () => .5);
  assert.equal(discounted.wallet, 2_000);
  assert.equal(discounted.delivery.refund, 1_800);
  assert.equal(discounted.delivery.effectiveMeal, catalog.meals.takeout);
  assert.equal(tips.tipQuote(discounted.delivery, discounted.wallet), null);
  assert.equal(tips.settleDelivery(plain(discounted.delivery), tipped.delivery,
    discounted.wallet, mustNotRoll).wallet, 2_000, 'persisted reward cannot be refunded twice');
  const noReward = tips.settleDelivery(order('no-reward', 'burger'), tipped.delivery, 2_000, () => .9);
  assert.equal(noReward.delivery.reward, 'none');
  assert.equal(tips.tipQuote(noReward.delivery, noReward.wallet), 750);
  assert.throws(() => tips.settleDelivery({...order('canceled','pizza'), status:'refunded'},
    tipped.delivery, 0, mustNotRoll), /not pending/);
}

for (const file of ['index.html','downtown360.html']) {
  const html = fs.readFileSync('dist/'+file,'utf8');
  const hook = '<script src="financial.js?v=316"></script><script src="feastfleet-economy396.js?v=396"></script>';
  assert.equal(html.split(hook).length,2,'economy hook owns only the native generic loot paths');
}

sb.Math.random = () => .001;
{
  const g = scene('restaurant');
  g.items.length = 0;
  const defeated = N.actor('thug',g.player.x,g.player.y);
  defeated.hp = 0;
  g.enemyDrop(defeated);
  g.enemyDrop(defeated);
  const find = g.items.find(item => item.kind === 'money');
  assert.equal(g.items.filter(item => item.kind === 'money').length,1);
  assert.equal(g.items.filter(item => item.kind === 'oneUp').length,1);
  assert.equal(M.state(g).wallet,0,'defeat does not auto-credit wallet');
  assert.equal(M.collect(g,find),true);
  assert.equal(M.collect(g,find),false);
  assert.equal(M.state(g).wallet,500);
  assert.equal(g.enemyDrops,1,'only recovery uses the native five-drop budget');
  const ally = N.actor('thug',g.player.x,g.player.y);
  ally.team370 = 'friendly';
  ally.hp = 0;
  const count = g.items.length;
  g.enemyDrop(ally);
  assert.equal(g.items.length,count);
}
{
  const g = scene('bank');
  g.items.length = 0;
  g.revealFurniture({x:620,y:456,hp:10});
  assert.equal(g.items.length,0,'live furniture cannot be farmed');
  const prop = {x:620,y:456,hp:0};
  g.revealFurniture(prop);
  g.revealFurniture(prop);
  assert.deepEqual(plain(g.items.map(item => item.kind)),['money','pizza']);
  g.revealFurniture({x:630,y:456,hp:0,fixedItem:'fullHeal'});
  assert.deepEqual(plain(g.items.map(item => item.kind)),['money','pizza','fullHeal']);
}
{
  const g = scene('retail');
  const cash = g.items.find(item => item.id === 'campaign-wallet396-1');
  assert.equal(cash?.kind,'money');
  assert.equal(N.WalletLoot396.placeFinds(g),null);
  assert.ok(M.collect(g,cash));
  g.items = g.items.filter(item => item !== cash);
  assert.equal(N.WalletLoot396.placeFinds(g),null,'claimed cache cannot reappear after item cleanup');
  const next = scene('retail');
  next.practice278 = {};
  assert.equal(N.WalletLoot396.placeFinds(next),null);
  next.practice278 = null;
  assert.ok(next.items.some(item => item.id === cash.id),'campaign spawn places the find');
  assert.ok(scene('investment').items.some(item => item.id === 'campaign-wallet396-8'),
    'native financial spawn places the find');
}
{
  const g = scene('chinatown-market');
  g.items.length = 0;
  const enemy = N.actor('thug',g.player.x,g.player.y);
  enemy.hp = 0;
  sb.Math.random = () => .10;
  g.enemyDrop(enemy);
  assert.equal(g.items.filter(item => item.kind === 'money').length, 1,
    'later route uses its separately calibrated enemy wallet rate');
}
console.log('PASS396 economy data, fixed pickups, native routes, wallet receipts and loot exclusions');
