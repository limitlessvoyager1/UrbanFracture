(function (root) {
  'use strict';

  const N = root.NeonCombat;
  const P = N.Brawler.prototype;
  const meal = (price, seconds, bonus) => Object.freeze({price, seconds, bonus: Object.freeze(bonus)});
  const point = (x, y) => Object.freeze({x, y});
  const grandHotel = Object.freeze({
    id: 'grand-hotel-frontage',
    scene: 'hotel-street',
    testOnly: true,
    entrance: point(3392, 500),
    stop: point(3600, 500),
    handoff: point(3665, 480)
  });

  N.FeastFleetConfig = Object.freeze({
    meals: Object.freeze({
      pizza: meal(6000, 90, {maxHpMultiplier: 1.25}),
      chicken: meal(6500, 25, {outgoingMultiplier: 1.2}),
      burger: meal(7500, 75, {
        specialCharges: 2,
        waiveHpCost: true,
        waiveEnergyCost: false,
        eligibleSpecials: 'hpOnly',
        consumeOn: 'specialStart'
      }),
      takeout: meal(9000, 20, {damageReduction: .4, ordinaryArmor: true}),
      tacos: meal(10000, 15, {unlimitedEligibleEnergy: true})
    }),
    deliverySeconds: 45,
    orderCooldownSeconds: 600,
    maxPendingOrders: 1,
    driverTip: Object.freeze({percent: 10, refundPercent: 20}),
    maxActiveBonuses: 1,
    ordinaryDamageReductionCap: .6,
    bonusClock: Object.freeze({
      pauseDuringCutscenes: true,
      pauseDuringMenus: true
    }),
    enemyResponse: Object.freeze({
      mayAvoidActiveBonus: true,
      oncePerEnemyPerActivation: true,
      resumeNormalPatternOnExpiry: true
    }),
    orderRecovery: Object.freeze({
      sameRunAndMission: 'resumeWaiting',
      differentRunOrMission: 'refundOnce'
    }),
    deliveryLocation: Object.freeze({
      requiresReviewedZone: true,
      outdoorByDefault: true,
      testZones: Object.freeze([grandHotel]),
      unavailableMessage: 'FeastFleet can’t deliver here. Try an eligible outdoor area.'
    })
  });

  const {meals, driverTip} = N.FeastFleetConfig;

  function tipQuote(delivery, wallet) {
    if (!Number.isSafeInteger(wallet) || wallet < 0 ||
        delivery?.status !== 'delivered' || delivery.reward !== 'none' ||
        delivery.tipPaid || !validOrder(delivery)) return null;
    const amount = percentOf(delivery.pricePaid, driverTip.percent);
    return amount > 0 && wallet >= amount ? amount : null;
  }

  function percentOf(price, percent) {
    return Math.round(price * (percent / 100));
  }

  function validOrder(order) {
    return typeof order.id === 'string' && order.id.length > 0 &&
      Object.hasOwn(meals, order.meal) &&
      Number.isSafeInteger(order.pricePaid) && order.pricePaid > 0;
  }

  function addTip(delivery, wallet) {
    const tipPaid = tipQuote(delivery, wallet);
    if (tipPaid === null) return null;
    return {delivery: {...delivery, tipPaid}, wallet: wallet - tipPaid};
  }

  function boostedMeal(key) {
    const {price, seconds, bonus} = meals[key];
    switch (key) {
      case 'pizza': return meal(price, seconds, {...bonus, maxHpMultiplier: 1.30});
      case 'chicken': return meal(price, seconds, {...bonus, outgoingMultiplier: 1.25});
      case 'burger': return meal(price, seconds, {...bonus, specialCharges: bonus.specialCharges + 1});
      default: return meal(price, seconds + 5, bonus);
    }
  }

  // The scheduler supplies the immediately preceding successful delivery.
  // Commit the returned delivery and wallet together before showing the result.
  function settleDelivery(order, previousDelivery, wallet, random = Math.random) {
    if (!order || !validOrder(order) || !Number.isSafeInteger(wallet) || wallet < 0) {
      throw new TypeError('Invalid FeastFleet order or wallet');
    }
    if (order.status === 'delivered') return {delivery: order, wallet};
    if (order.status !== 'pending') throw new Error('Order is not pending delivery');

    let reward = 'none';
    if (previousDelivery?.status === 'delivered' && previousDelivery.id !== order.id &&
        validOrder(previousDelivery) && previousDelivery.reward === 'none' && previousDelivery.tipPaid > 0 &&
        previousDelivery.tipPaid === percentOf(previousDelivery.pricePaid, driverTip.percent)) {
      const roll = random();
      if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
        throw new RangeError('Invalid FeastFleet reward roll');
      }
      if (roll < 1 / 3) reward = 'mealBoost';
      else if (roll < 2 / 3) reward = 'refund';
    }

    const refund = reward === 'refund' ? percentOf(order.pricePaid, driverTip.refundPercent) : 0;
    const balance = wallet + refund;
    if (!Number.isSafeInteger(balance)) throw new RangeError('FeastFleet refund exceeds wallet limit');
    return {
      delivery: {
        ...order,
        status: 'delivered',
        reward,
        refund,
        tipPaid: 0,
        effectiveMeal: reward === 'mealBoost' ? boostedMeal(order.meal) : meals[order.meal]
      },
      wallet: balance
    };
  }

  N.FeastFleetTips = Object.freeze({tipQuote, addTip, settleDelivery});

  // Geometry probe for the courier test. The delivery scheduler will still
  // need to check encounter clearance, hero state and order eligibility.
  function grandHotelTestHandoff(g) {
    if (g.zone !== 2 || g.zoneDefinition !== N.ZONES[2] || g.hotelRoute ||
        g.uptown || g.transition || g.zoneDefinition.interior) return null;
    const route = [grandHotel.entrance, grandHotel.stop, grandHotel.handoff];
    const {min, max} = g.groundBounds;
    if (route.some(p => p.x < g.zoneDefinition.start + 22 ||
        p.x > g.zoneDefinition.end - 22 || p.y < min || p.y > max)) return null;
    if (g.props.some(prop => prop.solid && prop.hp !== 0 &&
        prop.x >= grandHotel.entrance.x - 24 && prop.x <= grandHotel.handoff.x + 24 &&
        prop.y >= grandHotel.handoff.y - 20 && prop.y <= grandHotel.entrance.y + 20)) return null;
    return grandHotel;
  }

  N.FeastFleetTestRoutes = Object.freeze({grandHotel: grandHotelTestHandoff});

  // Preserve native recovery frequencies and give wallet finds a separate roll.
  // The recovery budget is still shared by generic enemies and destructibles.
  const recoveryRates = {
    sato:.13, akari:.13, flint:.17, thug:.045, knifeThug:.065, cop:.15,
    biker:.21, enforcer:.28, bouncer:.60, boss:.75, robber:.11, security:.60, gangster:.75
  };
  const walletRates = {
    thug:[.13,'money'], knifeThug:[.18,'money'], cop:[.27,'phone'],
    biker:[.32,'phone'], enforcer:[.4,'phone'], robber:[.25,'phone'],
    sato:[.25,'phone'], akari:[.25,'phone'], flint:[.35,'phone'],
    dockWorker:[.24,'money'], heavyDockWorker:[.38,'phone'],
    bouncer:[.85,'jewelry'], boss:[1,'jewelry'],
    security:[.9,'jewelry'], gangster:[1,'jewelry']
  };
  const streetWalletRateScale = .72;
  const laterWalletRateScale = 1.30;
  const findZones = new Set([1, 4, 8, 12]);

  function laterRoute(g) {
    const id = g.zoneDefinition?.id;
    return typeof id === 'string' && /^(chinatown|industrial)-/.test(id);
  }

  function campaign(g) {
    if (g.practice278 || g.uptown || N.DowntownRooms345?.active(g) ||
        N.CacheRooms336?.active(g)) return false;
    return laterRoute(g) || (g.zone >= 0 && g.zone <= 13 &&
      g.zoneDefinition === N.ZONES[g.zone]);
  }

  function put(g, source, kind) {
    g.items.push({x:source.x, y:source.y, kind});
  }

  const nativeEnemyDrop = P.enemyDrop;
  P.enemyDrop = function (enemy) {
    if (!campaign(this)) return nativeEnemyDrop.call(this, enemy);
    if (enemy.dropRolled || enemy.hp > 0 || enemy.team370 === 'friendly') return;
    enemy.dropRolled = true;
    const rate = walletRates[enemy.type];
    if (rate) {
      const scale = rate[1] === 'jewelry' ? 1 : laterRoute(this) ? laterWalletRateScale : streetWalletRateScale;
      if (Math.random() < rate[0] * scale) put(this, enemy, rate[1]);
    }
    if (this.enemyDrops >= 5) return;
    const recovery = Math.random();
    const chance = recoveryRates[enemy.type] || 0;
    if (recovery < chance * .45) {
      this.enemyDrops++;
      put(this, enemy, recovery < chance * .05 ? 'oneUp' : 'pizza');
    }
  };

  const nativeReveal = P.revealFurniture;
  P.revealFurniture = function (prop) {
    if (!campaign(this) || prop.fixedItem) return nativeReveal.call(this, prop);
    if (prop.lootChecked || prop.hp > 0) return;
    prop.lootChecked = true;
    const roll = Math.random();
    if (roll < .20) put(this, prop, roll < .16 ? 'money' : 'phone');
    if (this.enemyDrops < 5 && Math.random() < .09) {
      this.enemyDrops++;
      put(this, prop, 'pizza');
    }
  };

  function placeFinds(g) {
    if (!campaign(g) || !findZones.has(g.zone)) return null;
    const id = 'campaign-wallet396-' + g.zone;
    const M = N.MasterItems319;
    if (g.items.some(item => item.id === id) || !M) return null;
    const anchor = g.items.find(item => item.kind === 'pizza' && !item.gone);
    if (!anchor || anchor.y < g.groundBounds.min || anchor.y > g.groundBounds.max) return null;
    for (const offset of [64, -64]) {
      const x = anchor.x + offset;
      if (x < g.zoneDefinition.start + 48 || x > g.zoneDefinition.end - 48 ||
          x < g.bounds.min + 24 || x > g.bounds.max - 24) continue;
      if (g.props.some(prop => prop.solid && Math.abs(prop.x - x) < 64 &&
          Math.abs(prop.y - anchor.y) < 30)) continue;
      return M.create(g, 'money', x, anchor.y, id);
    }
    return null;
  }

  // Financial transitions call spawnFinancial directly; ordinary route
  // transitions use spawnZone. The stable pickup receipt handles nested calls.
  for (const name of ['spawnZone','spawnFinancial']) {
    const spawn = P[name];
    P[name] = function (...args) {
      const result = spawn.apply(this,args);
      placeFinds(this);
      return result;
    };
  }
  N.WalletLoot396 = Object.freeze({placeFinds});
})(globalThis);
