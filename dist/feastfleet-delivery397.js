(function (root) {
  'use strict';

  const N = root.NeonCombat;
  const P = N.Brawler.prototype;
  const config = N.FeastFleetConfig;
  const M = N.MasterItems319;
  const D = N.PromptDrop325;
  const E = N.Energy316;
  const names = Object.freeze({
    pizza:'Whole Pizza', takeout:'Chinese Takeout', burger:'Burger & Fries',
    tacos:'Tacos', chicken:'Fried Chicken'
  });
  const couriers = Object.freeze(['amara','luis','jin','priya','malik']);
  const state = g => g.feastFleet397 ??= {serial:0, clock:0, due:0, cooldown:0, order:null, last:null};
  const clone = value => JSON.parse(JSON.stringify(value));
  const mission = g => E.mission(g);
  const busy = g => !!(g.environmentPaused156 || g.transition || g.finScene || g.alleyIntro ||
    g.bossEnding || g.destination183 || g.levelClear || g.feds316?.story ||
    g.feds316?.landing || g.hospital314?.menu || g.rooftop201 || g.slumsStory204 ||
    g.prisonStory224 || g.uptownFade || g.uptownEnd || N.Home327?.visiting(g) ||
    N.Lab149?.cinematic(g) || N.Sterling152?.locked(g));
  const hostile = e => e.hp > 0 && e.team370 !== 'friendly';
  const routeAt = g => !g.practice278 && N.FeastFleetTestRoutes.grandHotel(g);
  const safe = g => g.zoneClear && !g.enemies.some(hostile) && !g.pending.length &&
    !N.LockedBattles222.active(g) && !g.projectiles?.some(p => !p.gone && p.life > 0);
  const status = (g, message) => {
    g.feastFleetMessage397 = message;
    g.feastFleetMessageUntil397 = g.time + 3.5;
    g.event('notice', {text:message});
  };

  const save = M.save;
  M.save = function (g) {
    return {...save(g), feastFleet397:clone(state(g))};
  };
  const restore = M.restore;
  M.restore = function (g, snapshot) {
    const {feastFleet397: incoming, ...base} = snapshot;
    if (incoming) {
      if (!['serial','clock','due','cooldown'].every(k => Number.isFinite(incoming[k]) && incoming[k] >= 0)) {
        throw new Error('Invalid FeastFleet receipt');
      }
      for (const [receipt, expected] of [[incoming.order,'pending'],[incoming.last,'delivered']]) {
        if (receipt && (receipt.status !== expected || !Object.hasOwn(config.meals,receipt.meal) ||
            !Number.isSafeInteger(receipt.pricePaid) || receipt.pricePaid <= 0 ||
            typeof receipt.id !== 'string' || !couriers.includes(receipt.courier))) {
          throw new Error('Invalid FeastFleet order');
        }
      }
    }
    const orderId = g.feastFleet397?.order?.id;
    const result = restore(g, base);
    g.feastFleet397 = incoming ? clone(incoming) : null;
    if (g.feastCourier397 && orderId !== incoming?.order?.id) g.feastCourier397 = null;
    return result;
  };

  function commit(g, ledger, wallet) {
    const snapshot = D.snapshot(g);
    snapshot.economy.feastFleet397 = ledger;
    snapshot.economy.wallet = wallet;
    D.checked(snapshot);
    D.persist(g, snapshot);
    M.restore(g, snapshot.economy);
  }

  const closedMessage = 'No restaurants are open. Order from 9:00 AM until 1:00 AM (in-game time).';

  function restaurantsClosed(g) {
    const hour = g.environment156?.effective().hour;
    return hour >= 1 && hour < 9;
  }

  function orderReason(g) {
    const s = state(g);
    if (restaurantsClosed(g)) return closedMessage;
    if (!g.playing || !routeAt(g)) return config.deliveryLocation.unavailableMessage;
    if (s.order || g.feastCourier397) return 'A delivery is already in progress.';
    const remaining = Math.ceil(s.cooldown - s.clock);
    if (remaining > 0) return 'Order again in ' + Math.floor(remaining/60) + 'm ' + remaining%60 + 's.';
    if (effect(g)) return 'Your last meal bonus is still active.';
    return '';
  }

  function order(g, key) {
    if (!Object.hasOwn(config.meals, key)) throw new Error('Unknown meal');
    const reason = orderReason(g);
    if (reason) throw new Error(reason);
    const s = clone(state(g));
    const wallet = M.state(g);
    const pricePaid = config.meals[key].price;
    if (wallet.wallet < pricePaid) throw new Error('Insufficient funds.');
    const serial = ++s.serial;
    s.order = {id:'ff397:' + wallet.run + ':' + serial, status:'pending', meal:key,
      pricePaid, run:wallet.run, mission:mission(g), courier:couriers[(serial - 1) % couriers.length]};
    s.due = s.clock + config.deliverySeconds;
    s.cooldown = s.clock + config.orderCooldownSeconds;
    commit(g, s, wallet.wallet - pricePaid);
    status(g, 'FeastFleet order accepted.');
    return s.order;
  }

  function refund(g, message) {
    const s = clone(state(g));
    if (!s.order) return false;
    const price = s.order.pricePaid;
    s.order = null;
    commit(g, s, M.state(g).wallet + price);
    g.feastCourier397 = null;
    status(g, message);
    return true;
  }

  const restoreSavedSupplies = D.restoreSaved;
  function restoreSaved(g) {
    if (!D.allowed(g)) throw new Error('Cannot restore during a transition or practice.');
    if (state(g).order || g.feastCourier397) throw new Error('An order is already active.');
    const originalRun = M.state(g).run;
    const originalMission = mission(g);
    const snapshot = D.saved(g);
    if (!snapshot) throw new Error('No saved supplies checkpoint.');
    const ledger = snapshot.economy.feastFleet397;
    if (ledger?.order && (originalRun !== ledger.order.run ||
        originalMission !== ledger.order.mission)) {
      const amount = ledger.order.pricePaid;
      ledger.order = null;
      snapshot.economy.wallet += amount;
      D.checked(snapshot);
      D.persist(g,snapshot);
    }
    return restoreSavedSupplies(g);
  }

  D.restoreSaved = restoreSaved;

  function handoff(g, courier) {
    const s = clone(state(g));
    const outcome = N.FeastFleetTips.settleDelivery(s.order, s.last, M.state(g).wallet);
    s.order = null;
    s.last = outcome.delivery;
    commit(g, s, outcome.wallet);
    g.feastCourier397 = courier;
    activate(g, s.last);
    courier.phase = 'tip';
    courier.time = 0;
    g.feastTip397 = N.FeastFleetTips.tipQuote(s.last, outcome.wallet);
    if (g.feastTip397 === null) courier.phase = 'return';
    status(g, names[s.last.meal] + ' delivered' +
      (s.last.refund ? ' · $' + s.last.refund.toLocaleString() + ' refunded' :
      s.last.reward === 'mealBoost' ? ' · tip reward upgraded your meal' : '') + '.');
  }

  function answerTip(g, yes) {
    if (g.feastTip397 == null) return false;
    if (yes) {
      const s = clone(state(g));
      const outcome = N.FeastFleetTips.addTip(s.last, M.state(g).wallet);
      if (!outcome) throw new Error('There is not enough cash for this tip.');
      s.last = outcome.delivery;
      commit(g, s, outcome.wallet);
    }
    g.feastTip397 = null;
    if (g.feastCourier397) {
      g.feastCourier397.phase = 'return';
      g.feastCourier397.time = 0;
    }
    return true;
  }

  function effect(g) {
    const active = g.feastBonus397;
    return active?.owner === g.player ? active : null;
  }

  function finishEffect(g) {
    const active = g.feastBonus397;
    if (!active) return;
    const p = active.owner;
    if (active.baseHP) {
      p.hp = p.hp <= 0 ? 0 : Math.max(1, Math.min(active.baseHP,
        Math.round(p.hp * active.baseHP / p.maxHp)));
      p.maxHp = active.baseHP;
    }
    g.feastBonus397 = null;
  }

  function activate(g, delivery) {
    const p = g.player;
    const {seconds, bonus} = delivery.effectiveMeal;
    finishEffect(g);
    const active = {id:delivery.id, owner:p, key:delivery.meal, bonus,
      remaining:seconds, charges:bonus.specialCharges || 0, baseHP:null};
    if (bonus.maxHpMultiplier) {
      active.baseHP = p.maxHp;
      p.maxHp = Math.round(p.maxHp * bonus.maxHpMultiplier);
    }
    g.feastBonus397 = active;
    p.hp = p.maxHp;
    E.change(g, p.maxDefense - p.defense, 'FeastFleet refill');
    g.fx(p.x, p.y - 130, 'FEASTFLEET · FULL HP + ENERGY', '#f9d78d');
  }

  function advance(g, dt) {
    const s = state(g);
    const active = g.feastBonus397;
    if (active && (active.owner !== g.player || g.player.hp <= 0)) finishEffect(g);
    if (g.feastTip397 != null) return;
    const courier = g.feastCourier397;
    const route = routeAt(g);
    if (s.order && (s.order.run !== M.state(g).run || s.order.mission !== mission(g))) {
      refund(g, 'Undelivered FeastFleet order refunded.');
      return;
    }
    const offscreen = courier && (route?.handoff.x < g.camera ||
      route?.handoff.x > g.camera+960);
    if (courier && (!route || offscreen || !g.playing || g.player.hp <= 0 ||
        g.player.x < courier.left || g.player.x > courier.right)) {
      if (s.order) refund(g, 'You left the courier. Meal refunded.');
      else g.feastCourier397 = null;
      return;
    }
    if (busy(g) || !g.playing || g.player.hp <= 0 || g.practice278) return;
    const before = s.clock;
    s.clock += dt;
    if ((s.order || s.clock < s.cooldown) &&
        Math.floor(before/5) < Math.floor(s.clock/5)) D.checkpoint(g);
    if (active) {
      active.remaining -= dt;
      if (active.remaining <= 1e-8) finishEffect(g);
    }
    if (!courier) {
      if (route && s.order && s.clock >= s.due && safe(g) &&
          route.handoff.x > g.camera + 25 && route.handoff.x < g.camera + 935) {
        g.feastCourier397 = {route, id:s.order.courier, phase:'arrive', time:0,
          left:g.camera, right:g.camera+960};
        status(g, 'FeastFleet is here. Approach the courier.');
      }
      return;
    }
    if (g.enemies.some(hostile) || g.projectiles?.some(p => !p.gone && p.life > 0)) {
      if (s.order) refund(g, 'Delivery interrupted. Meal refunded.');
      else g.feastCourier397 = null;
      return;
    }
    const p = g.player;
    courier.time += dt;
    if (courier.phase === 'arrive' && courier.time >= 1.2) {
      courier.phase = 'dismount';
      courier.time = 0;
    } else if (courier.phase === 'dismount' && courier.time >= .55) {
      courier.phase = 'wait';
      courier.time = 0;
    } else if (courier.phase === 'wait' && Math.abs(p.x-route.handoff.x) <= 35 &&
        Math.abs(p.y-route.handoff.y) <= 25 && g.isFree(p) && !p.jump && !p.hold) {
      courier.phase = 'handoff';
      courier.time = 0;
    } else if (courier.phase === 'handoff' && courier.time >= .35) {
      if (Math.abs(p.x-route.handoff.x) > 45 || Math.abs(p.y-route.handoff.y) > 34) {
        courier.phase = 'wait';
        courier.time = 0;
      } else handoff(g, courier);
    } else if (courier.phase === 'return' && courier.time >= .65) {
      courier.phase = 'depart';
      courier.time = 0;
      courier.exitX = Math.max(courier.right,g.camera+960) + 100;
      courier.departSeconds = (courier.exitX-route.stop.x)/410;
    } else if (courier.phase === 'depart' && courier.time >= courier.departSeconds) {
      g.feastCourier397 = null;
    }
  }

  const tick = P.tick;
  P.tick = function (dt, input) {
    if (this.feastTip397 != null) return;
    if (this.feastCourier397 && (this.player.x < this.feastCourier397.left ||
        this.player.x > this.feastCourier397.right || this.transition)) {
      try { advance(this,0); } catch (error) {
        this.feastFleetMessage397 = error.message;
        return;
      }
    }
    const before = this.time;
    const result = tick.call(this, dt, input);
    if (this.feastFleet397 || this.feastCourier397 || this.feastBonus397) {
      try {
        advance(this, Math.max(0, Math.min(.04, this.time-before)));
      } catch (error) {
        this.feastFleetMessage397 = error.message;
        // An unsuccessful persistence write cannot charge, refund or deliver.
      }
    }
    return result;
  };
  const reinforce = P.reinforce;
  P.reinforce = function (...args) {
    if (!this.feastCourier397) return reinforce.apply(this, args);
  };
  const spawnZone = P.spawnZone;
  P.spawnZone = function (...args) {
    if (this.feastCourier397) {
      if (state(this).order) refund(this, 'You left the courier. Meal refunded.');
      this.feastCourier397 = null;
    }
    return spawnZone.apply(this, args);
  };
  const deployEnemy = P.deployEnemy;
  P.deployEnemy = function (...args) {
    if (this.feastCourier397) return null;
    return deployEnemy.apply(this, args);
  };

  const reset = P.reset;
  P.reset = function (...args) {
    this.feastTip397 = null;
    this.feastCourier397 = null;
    finishEffect(this);
    return reset.apply(this,args);
  };
  const command = P.command;
  P.command = function (...args) {
    if (this.feastTip397 == null) return command.apply(this,args);
  };

  const damage = P.damage;
  P.damage = function (target, amount, dir, knock, options = {}) {
    const bonus = effect(this)?.bonus;
    const attacker = options.attacker || this.damageSource135;
    const ordinary = !options.force && !options.grab && !options.stageHazard &&
      !options.labFire168 && !options.hazard179 && !options.statusTick257 &&
      !options.bullet255 && !options.airborne && !options.unblockable102;
    if (bonus?.outgoingMultiplier && target !== this.player && attacker === this.player &&
        !options.gunner125 && !options.gunner126 && !options.drone344 &&
        !options.action169?.drone344 && !options.stageHazard && !options.statusTick257) {
      amount *= bonus.outgoingMultiplier;
    }
    if (bonus?.damageReduction && target === this.player && hostile(attacker || {hp:0}) &&
        !target.blocking && !options.stageHazard && !options.grab && !options.force &&
        !options.labFire168 && !options.hazard179 && !options.statusTick257) {
      // Iron Will already provides strong native mitigation; keep its native
      // reduction rather than multiplying the two modifiers.
      if (!N.Broxton179?.armor(this)) amount *= 1 - bonus.damageReduction;
      if (ordinary && !knock && target.act && !options.weaponArmor249) {
        options = {...options, hypeArmor:true};
      }
    }
    return damage.call(this,target,amount,dir,knock,options);
  };

  const spend = P.spendDefense;
  P.spendDefense = function (amount) {
    if (effect(this)?.bonus.unlimitedEligibleEnergy) return amount;
    return spend.call(this,amount);
  };
  const pay = E.pay;
  E.pay = function (g, kind, move) {
    if (effect(g)?.bonus.unlimitedEligibleEnergy) {
      if (g.player.act) {
        g.player.act.energyClass316 = 'SPECIAL';
        g.player.act.energyAuto316 = false;
      }
      return true;
    }
    return pay.call(this,g,kind,move);
  };
  const energyChange = E.change;
  E.change = function (g, amount, reason, details) {
    if (amount < 0 && effect(g)?.bonus.unlimitedEligibleEnergy &&
        (reason?.startsWith('drone ') || reason === 'rolling throw missile' ||
        reason?.startsWith('Reina sword stance '))) return 0;
    return energyChange.call(this,g,amount,reason,details);
  };
  const can = E.can;
  E.can = function (g, ...args) {
    return !!effect(g)?.bonus.unlimitedEligibleEnergy || can.call(this,g,...args);
  };
  // Called by explicitly HP-only move handlers at their actual payment point.
  function waiveHP(g, consume = false) {
    const active = effect(g);
    if (!active?.bonus.waiveHpCost || active.charges <= 0) return false;
    if (consume) active.charges--;
    return true;
  }
  const holdAction = P.holdAction;
  P.holdAction = function (key, input = {}) {
    const p = this.player;
    const grip = p.hold;
    if (key === 'special' && input.down && p.type === 'broxton' && waiveHP(this) &&
        grip && !grip.counter && !grip.rear) {
      if (!p.down && !p.stun && !p.jump && !p.heldBy && grip.victim?.hp > 0 &&
          !grip.victim.down && !this.bossProtected(grip.victim)) {
        N.Powerbomb136.beginSpecial(this);
      }
      return true;
    }
    return holdAction.call(this,key,input);
  };
  const beforeAI = N.Director148.beforeAI;
  N.Director148.beforeAI = function (g, enemy, dt) {
    const meal = effect(g);
    if (meal && hostile(enemy) && ['thug','knifeThug','cop','biker'].includes(enemy.type) &&
        !enemy.act && !enemy.stun && !enemy.down && !enemy.heldBy && !enemy.hold &&
        !enemy.entry && !enemy.dormant && !enemy.fleeing && !enemy.flight &&
        Math.abs(enemy.x-g.player.x) < 210) {
      if (enemy.feastSeen397 !== meal.id) {
        enemy.feastSeen397 = meal.id;
        enemy.feastAvoid397 = ((enemy.id + meal.id.split(':').at(-1) * 3) % 5) === 0;
      }
      const dir = Math.sign(enemy.x - g.player.x) || -g.player.dir;
      const edge = dir < 0 ? Math.max(g.bounds.min,g.camera+30) :
        Math.min(g.bounds.max,g.camera+930);
      if (enemy.feastAvoid397 && (edge-enemy.x)*dir > 15) {
        enemy.prevX = enemy.x;
        enemy.x += dir * Math.min(73*dt, Math.abs(edge-enemy.x));
        enemy.walk = 1;
        enemy.walkPhase = ((enemy.walkPhase || 0) + 73*dt/95)%1;
        return true;
      }
    }
    return beforeAI.call(this,g,enemy,dt);
  };

  N.FeastFleet397 = Object.freeze({names, state, orderReason, order, answerTip, effect,
    advance, waiveHP, restoreSaved, checkpoint:g => g.feastFleet397 && D.checkpoint(g)});
})(globalThis);
