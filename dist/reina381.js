/* Reina sword stance combat and native suplex registration. */
(function (root) {
  'use strict';
  const N = root.NeonCombat;
  const P = N.Brawler.prototype;
  const T = N.SwordStance378;
  const moves = {
    rise: { cost: 15, damage: 14, reach: 155, startup: 11, active: 5, hit: 15, block: 19, miss: 23 },
    sweep: { cost: 10, damage: 12, reach: 145, startup: 16, active: 7, hit: 21, block: 24, miss: 27 },
    spin: { cost: 30, damage: 32, reach: 160, startup: 12, active: 5, hit: 16, block: 19, miss: 23 },
    crescent: { cost: 50, health: 15, damage: 28, reach: 155, startup: 25, active: 7, total: 86 }
  };
  const normalMoves = {
    ...moves,
    rise: { ...moves.rise, cost: 10, damage: 16, startup: 9, hit: 12 },
    spin: { ...moves.spin, damage: 38 },
    crescent: { ...moves.crescent, cost: 40, damage: 42, startup: 22, total: 0, hit: 34, block: 42, miss: 42 }
  };
  function cancelRemaining(action) {
    const move = action.stanceMove381 || moves[action.stanceAttack381];
    return Math.max(0, (move.total || move.startup + move.active + move[action.result381]) / 60 - action.t);
  }
  const chargeSeconds = 1;
  const insufficient = '#f5ce47';

  function tapMove(p, input) {
    const horizontal = Number(!!input.right) - Number(!!input.left);
    return horizontal * p.dir > 0 ? 'sweep' : 'rise';
  }

  function attackReady(stance) {
    return stance.phase === 'ready' || stance.phase === 'turn';
  }

  function begin(g, key) {
    const p = g.player;
    const stance = T.state(p);
    if (!attackReady(stance) || !N.Weapons248.free(g)) return false;

    const move = (!g.difficulty || g.difficulty === 'normal' ? normalMoves : moves)[key];
    if (p.defense < move.cost) {
      g.fx(p.x, p.y - 130, 'NEED ' + move.cost + ' ENERGY', insufficient);
      return false;
    }
    if (move.health && p.hp <= move.health) {
      g.fx(p.x, p.y - 130, 'NEED MORE THAN ' + move.health + ' HP', insufficient);
      return false;
    }

    g.cancelCharge();
    g.buffer = null;
    p.attackGesture = null;
    p.blocking = false;
    p.running = false;
    p.runDir = 0;
    stance.press381 = null;
    g.start(p, 'stanceSword381', (move.total || move.startup + move.active + move.miss) / 60, 999, {
      stanceAttack381: key, stanceMove381: move, dir381: p.dir, plane381: p.y, from381: p.x, done: true,
      hits381: new Set(), result381: 'miss', energyClass316: 'SPECIAL'
    });
    if (p.act?.stanceAttack381 !== key) return false;

    stance.phase = 'attack';
    stance.exitRequested = false;
    N.Energy316.change(g, -move.cost, 'Reina sword stance ' + key, { healthCost: move.health || 0 });
    if (move.health) p.hp -= move.health;
    g.event('sword');
    return true;
  }

  function attack(g, input = {}) {
    return begin(g, tapMove(g.player, input));
  }

  function attackInput(g, held, input) {
    const p = g.player;
    const stance = T.state(p);
    if (held === !!stance.attackHeld381) return false;
    stance.attackHeld381 = held;

    if (held) {
      if (attackReady(stance) && g.playing && !g.transition && p.hp > 0) {
        stance.press381 = { at: g.time, move: tapMove(p, input) };
      }
      return false;
    }

    const press = stance.press381;
    stance.press381 = null;
    if (!press) return false;
    const charged = g.time - press.at + 1e-7 >= chargeSeconds;
    return begin(g, charged ? 'spin' : press.move);
  }

  const start = P.start;
  P.start = function (p, ...args) {
    const out = start.call(this, p, ...args);
    const a = p.act;
    if (p === this.player && p.type === 'reina' && a?.name === 'blitzKick' && (!this.difficulty || this.difficulty === 'normal')) {
      a.whiffRecovery381 = true;
    }
    if (p === this.player && p.type === 'reina' && a?.german123) {
      N.Grapples301.clear(p, a);
      delete a.grapple301;
      delete a.pair.pose301;
      a.restored381 = true;
    }
    return out;
  };

  function shift(g, p, x) {
    const to = {
      x: N.clamp(x, Math.max(g.bounds.min, g.combatBounds.min), Math.min(g.bounds.max, g.combatBounds.max)),
      y: p.y
    };
    if (N.Companion126.clearPath(g, p, to)) p.x = to.x;
  }

  function contact(g, p, a, move) {
    const key = a.stanceAttack381;
    const A = { x: p.x + p.dir * 8, y: p.y - 85 };
    const B = { x: p.x + p.dir * move.reach, y: p.y - 95 };
    a.blade381 = { A, B, frame: a.t * 60 };

    for (const e of g.enemies) {
      if (p.act !== a) break;
      if (a.hits381.has(e.id) || e.hp <= 0 || e.down || e.flight || e.heldBy ||
          e.inv || e.wakeInv || e.entry || e.dormant || g.bossProtected(e) ||
          Math.abs(e.y - p.y) > 26 || (e.x - p.x) * p.dir < 0 ||
          !N.Companion126.clearPath(g, p, e)) continue;
      if (!N.DragonTail121.contact(A, B, N.Combat134.box(e, g), 12)) continue;

      a.hits381.add(e.id);
      if ((e.blocking || e.guarding) && (p.x - e.x) * e.dir >= 0) {
        e.blockFlash = .15;
        if (a.result381 !== 'hit') a.result381 = 'block';
        continue;
      }

      const hp = e.hp;
      const ordinary = N.Grab223.classify(e) === 'REGULAR' && !N.Audit135.strongArmor(e) && !e.act?.unbreakable;
      g.damage(e, move.damage, p.dir, key === 'crescent' && ordinary, { attacker: p, action169: a });
      if (e.hp >= hp) continue;

      a.result381 = 'hit';
      if (e.hp > 0 && ordinary && !e.down) {
        const push = key === 'sweep' ? 30 : 10;
        const to = { x: N.clamp(e.x + p.dir * push, g.combatBounds.min + 20, g.combatBounds.max - 20), y: e.y };
        if (N.Companion126.clearPath(g, e, to)) e.x = to.x;
      }
      g.effects.push({ kind: 'spark', x: e.x, y: e.y - 80, life: .12 });
      g.event('stanceContact381', { move: key, enemy: e.id, frame: a.t * 60 });
    }
  }

  const damage = P.damage;
  P.damage = function (target, ...args) {
    const action = this.player.act;
    const hp = target.hp;
    const flash = target.blockFlash || 0;
    const out = damage.call(this, target, ...args);
    if (action?.whiffRecovery381 && this.enemies.includes(target) && args[3]?.attacker === this.player &&
        (target.hp < hp || target.blockFlash > flash)) action.connectedBlitz381 = true;
    return out;
  };

  const advance = P.advanceHeroAction;
  P.advanceHeroAction = function (p, a, dt) {
    if (p !== this.player || !a.stanceAttack381) {
      if (p === this.player && a.whiffRecovery381 && !a.connectedBlitz381 && a.t >= 48 / 60) a.total = 60 / 60;
      return advance.call(this, p, a, dt);
    }
    const key = a.stanceAttack381;
    const move = a.stanceMove381 || moves[key];
    const frame = a.t * 60 + 1e-7;
    const activeEnd = move.startup + move.active;
    p.dir = a.dir381;
    p.y = a.plane381;
    p.running = false;
    p.walk = 0;
    p.blocking = false;

    if (key === 'sweep' && frame >= activeEnd) {
      const progress = N.clamp((frame - activeEnd) / 15, 0, 1);
      shift(this, p, a.from381 - a.dir381 * 120 * progress);
    }
    if (key === 'crescent' && frame <= move.startup + 1e-7) {
      shift(this, p, a.from381 + a.dir381 * 40 * N.clamp((frame - 8) / (move.startup - 8), 0, 1));
    }
    if (frame >= move.startup && frame < activeEnd) contact(this, p, a, move);
    else a.blade381 = null;
    if (!move.total && frame >= activeEnd) a.total = (activeEnd + move[a.result381]) / 60;
  };

  const finish = P.finishHeroAction;
  P.finishHeroAction = function (p, a) {
    if (p !== this.player || !a.stanceAttack381) return finish.call(this, p, a);
    const stance = T.state(p);
    p.dir = a.dir381;
    if (a.stanceAttack381 === 'crescent') {
      stance.phase = 'off';
      stance.hitUntil = 0;
    } else {
      stance.phase = 'ready';
      stance.pendingExit381 = !!stance.exitRequested || p.defense < moves.sweep.cost;
    }
    stance.exitRequested = false;
    p.cd = Math.max(p.cd, .06);
  };

  const command = P.command;
  P.command = function (key, input = {}) {
    const p = this.player;
    if (p.type === 'reina' && T.state(p).phase === 'attack' && key === 'unique') {
      const stance = T.state(p);
      if (!stance.held) {
        stance.held = true;
        stance.exitRequested = true;
      }
      return false;
    }
    return command.call(this, key, input);
  };

  const tick = P.tick;
  P.tick = function (dt, input = {}) {
    const p = this.player;
    if (p.type !== 'reina') return tick.call(this, dt, input);
    const stance = T.state(p);
    const ownsAttack = T.active(p) || stance.attackHeld381;
    if (ownsAttack) attackInput(this, !!input.attack, input);
    const time = this.time;
    const out = tick.call(this, dt, ownsAttack ? { ...input, attack: false } : input);
    if (p !== this.player || this.time === time) return out;

    if (stance.phase === 'attack' && !p.act?.stanceAttack381) T.interrupt(this, 'replaced attack', false);
    if (stance.phase === 'ready' && (stance.pendingExit381 || p.defense < moves.sweep.cost) && N.Weapons248.free(this)) {
      stance.pendingExit381 = false;
      stance.press381 = null;
      T.transition(this, 'sheath');
    }
    return out;
  };

  N.SwordCombat381 = { moves: normalMoves, originalMoves: moves, attack, begin, attackInput, chargeSeconds, contact, cancelRemaining };
})(globalThis);
