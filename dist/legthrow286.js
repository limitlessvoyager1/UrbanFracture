/* Front grab → Forward + Attack. The reaction and three contacts share the native pair clock. */
(function (N) {
  'use strict';
  const P = N.Brawler.prototype, K = N.Niko185, F = N.Forest125, clamp = N.clamp;
  const mix = (a, b, u) => a + (b - a) * u;
  const progress = (frame, start, end) => clamp((frame - start) / (end - start), 0, 1);
  const ease = u => u * u * (3 - 2 * u);
  const C = {
    frames: 190, cross: 21, impact: 70, snap: 119, release: 137, recover: 174,
    damage: 14, legChance: .65,
    stages: [0, 10, 21, 31, 40, 51, 63, 67, 70, 82, 99, 119, 137, 174],
    names: ['Front hold', 'Cross wind-up', 'Cross contact', 'Enemy turns', 'Catch and lift', 'Lift apex', 'Slam descent', 'Fast descent', 'Back impact', 'Move to the boot', 'Ankle hold', 'Ankle finish', 'Release', 'Guard'],
  };
  Object.assign(K.config.moves.throat, {
    frames: C.frames, impact: C.impact, recover: C.recover, damage: C.damage, status: [['leg', C.legChance]],
  });
  Object.assign(N.Niko283.config.throat, C);

  const handles = a => !!a?.niko185 && a.pair185 && a.kind185 === 'throat';
  function sample(a) {
    const frame = a.t * 60 + 1e-7;
    let stage = 0;
    while (stage + 1 < C.stages.length && frame >= C.stages[stage + 1]) stage++;
    const rise = ease(progress(frame, C.stages[4], C.stages[5]));
    const descent = progress(frame, C.stages[6], C.impact) ** 2;
    return {
      frame, stage, phase: C.names[stage],
      pose: stage === 12 && frame >= C.release + 24 ? 2 : [2, 0, 1, 2, 2, 3, 4, 5, 5, 6, 6, 6, 7, -1][stage],
      spin: progress(frame, C.cross, C.stages[4]),
      lift: 31 * rise * (1 - descent),
      turn: (Math.PI / 2) * progress(frame, C.stages[6], C.impact) ** 1.35,
      grounded: frame >= C.impact, released: frame >= C.release,
      snap: progress(frame, C.snap, C.snap + 10),
      pain: ease(progress(frame, C.release - 4, C.release + 6)),
    };
  }

  function valid(g, a) {
    return handles(a) && g.player.act === a && g.enemies.includes(a.victim)
      && g.player.hp > 0 && !g.transition && !g.finScene && !g.alleyIntro && !g.bossEnding;
  }

  // Authored source-body widths measured by the538 rendered opponent inventory.
  // These tune pair travel only; logical planes, damage and admission stay native.
  function ownsGround539(f){if(!(f.legGround286||f.reverseGround285||f.nikoGround283)||!f.down||f.flight)return false;if(f.hp<=0)return true;const span=f.type==='flint'?Math.min(.70,(f.downTotal||1.45)*.55):f.prisonGuard224?.46:f.baylor237?.40:N.PCBI316?.is(f)?.35:.42;return f.down>span+1e-7;}
  function sourceMirrored539(g,v){return !!(v.baylor237||v.prisonGuard224||v.type==='flint'||N.PCBI316?.is(v)||g.downtown345&&['thug','knifeThug','enforcer','boss','biker','cop','flint','sato','akari','bouncer'].includes(v.type)&&!v.npcIdentity&&!v.labWorker166&&!v.scientist166&&!v.ethan166&&!v.nora166&&!v.gus&&!v.sterlingBoss195&&!v.routeTruck197&&!v.docksJump231&&!v.prisonGuard224&&!v.casinoSecurity192&&!v.dirk182&&!v.poolBoss193&&!v.aidan204&&!v.colt204&&!v.chinatownPair235&&!N.Workers233?.is(v));}
  function groundReach538(v){const widths={talon:178,jaguar:213,sato:135,akari:136,flint:154,thug:137,enforcer:136,boss:136,biker:137,cop:138,knifeThug:136,bouncer:135,robber:150,security:138,gangster:137,dockWorker:136,heavyDockWorker:160};const w=v.baylor237?178:v.prisonGuard224?139:v.casinoSecurity192?198:v.gus?163:v.aidan204?170:v.colt204?161:widths[v.type]||136;return w*.4*1.10*N.Forest125.scale(v);}

  function visual(g, a) {
    if (!valid(g, a)) return;
    const p = g.player, v = a.victim, s = sample(a), d = a.dir185;
    const zoneScale = g.zone === 11 ? 1.12 : 1;
    const heroScale = F.scale(p) * zoneScale, scale = F.scale(v) * zoneScale;
    const halfSpan = 111 * scale;
    const landing = clamp(a.vx + d * 37, g.bounds.min + halfSpan, g.bounds.max - halfSpan);
    const inReach = landing - d * (groundReach538(v)*zoneScale + 49.5*1.10*heroScale);
    const holdX = mix(a.fromX, a.vx - d * 45, ease(progress(s.frame, C.cross, C.stages[5])));
    const windUp = ease(progress(s.frame, 3, C.cross)) * (1 - ease(progress(s.frame, C.cross, C.stages[4]-2)));
    const heroX = mix(holdX - d * 22 * windUp, inReach, ease(progress(s.frame, C.stages[6], C.stages[10]-4)));
    p.x = clamp(heroX - d * 10 * ease(progress(s.frame, C.release, C.recover)), g.bounds.min + 12, g.bounds.max - 12);
    p.y = a.groundY;
    p.dir = d;
    p.jump = p.jumpVx = p.jumpVy = p.grappleZ = p.walk = 0;
    p.running = false;
    p.niko283 = p.nikoPose185 = null;

    const recoil = ease(progress(s.frame, 2, C.cross)) * (1 - ease(progress(s.frame, C.stages[3], C.stages[5])));
    v.x = clamp(mix(a.vx, landing, ease(progress(s.frame, C.stages[6], C.impact))) + d * 77 * recoil,
      g.bounds.min + 12, g.bounds.max - 12);
    v.y = a.groundY;
    v.dir = s.spin < .5 ? -d : d;
    v.act = v.flight = v.niko283 = v.nikoGround283 = null;
    v.walk = v.grappleZ = v.grappleAngle = v.grapplePivot = 0;
    v.running = false;

    const head = {x: v.x + d * halfSpan * Math.sin(s.turn), y: v.y - (s.grounded ? 23 : 124 + s.lift) * scale};
    const ankle = {x: v.x - d * groundReach538(v)*zoneScale, y: v.y - 9 * scale};
    p.leg286 = {...s, action: a, head, ankle, scale: heroScale};
    v.leg286 = {...s, action: a, head, ankle, scale};
    v.pairVisual = {owner: p, action: a, leg286: true, cx: v.x, cy: v.y, groundY: v.y, pivot: 0, angle: 0, sourceDir: v.dir};

    if (s.grounded && Number.isFinite(a.land286)) {
      v.prevX = v.fallFrom = v.fallTo = a.land286;
      v.downTotal = Math.max(1.8, v.downTotal || 0);
      v.downAge = .4;
      v.down = v.downTotal - .4;
      v.noBounce = v.reapGround119 = v.landed = true;
      v.recoveryNotBefore119 = Math.max(v.recoveryNotBefore119 || 0, g.time + .3);
    }
    a.diagnostic286 = {frame: s.frame, phase: s.phase, heroPose: s.pose, heroPlane: p.y, enemyPlane: v.y, ankle, head, sharedClock: true, legChance: C.legChance};
  }

  function once(a, key, frame, contact) {
    if (a.t * 60 + 1e-7 < frame || a.events185.has(key)) return;
    a.events185.add(key);
    contact();
  }

  const advance = P.advanceHeroAction;
  P.advanceHeroAction = function (p, a, dt) {
    if (p !== this.player || !handles(a)) return advance.call(this, p, a, dt);
    if (!valid(this, a)) {
      K.clean(this, a, true);
      if (p.act === a) p.act = null;
      return;
    }

    visual(this, a);
    const v = a.victim;
    once(a, 'cross286', C.cross, () => {
      K.hit(this, a, v, 3, 'front-cross286', {paired: true});
    });
    once(a, 'land286', C.impact, () => {
      K.hit(this, a, v, 7, 'front-slam286', {paired: true});
      a.land286 = v.x;
      F.floor(this, a, a.land286);
      if (p.hold?.victim === v) this.release(p);
      v.forestLock125 = a;
      this.shake = Math.max(this.shake || 0, 12);
      this.event('nikoLegLanding286', {enemy: v.id, frame: C.impact});
    });
    once(a, 'snap286', C.snap, () => {
      K.hit(this, a, v, 4, 'leg-snap286', {paired: true, ground: true, statuses: K.config.moves.throat.status, statusLabel: 'LEG BREAK'});
      this.event('nikoLegSnap286', {enemy: v.id, frame: C.snap});
    });
    visual(this, a);
    if (p.leg286.grounded) {
      v.legGround286 = {dir: a.dir185, head: p.leg286.head, ankle: p.leg286.ankle, scale: v.leg286.scale, pain: p.leg286.pain};
    }
  };

  const owns = N.Niko283.ownsVisual;
  N.Niko283.ownsVisual = function (e) {
    const pair = e.pairVisual;
    return !!pair?.leg286 && handles(pair.action) && pair.owner?.act === pair.action || owns(e);
  };

  function clearPair(p, a, game) {
    if(p.leg286?.action===a)p.leg286=null;
    if(p.niko283?.action===a)p.niko283=null;
    const v = a.victim;
    if(v.legGround286&&v.down&&sourceMirrored539(game,v))v.dir=-a.dir185;
    v.leg286 = v.niko283 = v.nikoGround283 = null;
    if (v.pairVisual?.leg286) v.pairVisual = null;
  }
  const finish = P.finishHeroAction;
  P.finishHeroAction = function (p, a) {
    const result = finish.call(this, p, a);
    if (handles(a)) {
      clearPair(p, a, this);
      a.victim.dir = sourceMirrored539(this,a.victim)?-a.dir185:a.dir185;
    }
    return result;
  };
  const tick = P.tick;
  P.tick = function (dt, input = {}) {
    const before = this.player.act;
    const result = tick.call(this, dt, input);
    const p = this.player;
    if (handles(before) && before !== p.act) clearPair(p, before, this);
    if (handles(p.act)) visual(this, p.act);
    else p.leg286 = null;
    for (const v of this.enemies) {
      if (v.leg286 && v.leg286.action !== p.act) clearPair(p,v.leg286.action,this);
      if (v.legGround286 && !v.down && v.hp > 0) v.legGround286 = null;
    }
    return result;
  };

  const report = N.Audit135.report;
  N.Audit135.report = g => ({...report(g), frontLegThrow286: g.player.act?.diagnostic286 || null});
  N.LegThrow286 = {ownsGround539,sourceMirrored539,groundReach538,config: C, handles, sample, visual, valid};
})(globalThis.NeonCombat);
