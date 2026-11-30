'use strict';
const assert = require('node:assert/strict');
const { load } = require('../tools/qa242/runtime.cjs');
const { N } = load(402, { publishedDowntown: true });
const O = N.Orion205;
const timing = O.boostSlam;

function scene(dir, rear, hp = 500) {
  const g = new N.Brawler();
  g.selectHero('orion');
  N.Practice282.setup(g, { id: 'thug', scene284: 'restaurant' });
  g.ai = g.reinforce = g.reinforceFinancial = () => {};
  Object.assign(g, { pending: [], props: [], items: [], encounters222Enabled: false });
  const p = g.player;
  Object.assign(p, { x: 450, prevX: 450, y: 475, prevY: 475, dir, cd: 0, inv: 0, defense: 100 });
  const target = N.actor('thug', p.x + dir * 32, p.y);
  Object.assign(target, { id: 'target', dir: rear ? dir : -dir, hp, maxHp: hp, inv: 0, wakeInv: 0, activeAt: 0 });
  g.enemies = [target];
  const forward = dir > 0 ? { right: true } : { left: true };
  return { g, p, target, forward };
}

for (const dir of [-1, 1]) for (const rear of [false, true]) {
  const { g, p, target } = scene(dir, rear);
  assert(g.acquireGrab(target, rear));
  for (let i = 0; i < 12; i++) g.tick(1 / 60, {});
  const grip = target.pairVisual;
  assert(grip?.orionChoke205);
  assert.equal(grip.anchor205[1], -109);
  assert.equal(N.Orion384.pose(p, g.time).state, 'neck-lift');
  const lift = p.y - grip.cy + grip.anchor205[1] * N.Forest125.scale(target);
  assert(lift > 30, 'boots visibly lift above the lane');
  assert.equal(grip.sourceDir, rear ? dir : -dir);
  assert.equal(grip.frontChoke205, !rear);
  if (!rear) {
    const hand = O.neckSocket(dir, true);
    const x = p.x + hand.x * N.Forest125.scale(p);
    const y = p.y + hand.y * N.Forest125.scale(p) * O.verticalScale(p);
    assert.equal(grip.cx, x);
    assert.equal(grip.cy, y);
    for (let i = 0; i < 8; i++) g.tick(1 / 60, {});
    assert.notEqual(target.pairVisual.angle, grip.angle, 'victim struggles around the grip');
    assert.equal(target.pairVisual.cx, x);
    assert.equal(target.pairVisual.cy, y);
  }
  g.release(p);
  assert(!target.pairVisual && !target.heldBy);
}

for (const hz of [30, 60, 120]) for (const dir of [-1, 1]) for (const hp of [500, 15]) {
  const { g, p, target } = scene(dir, true, hp);
  assert(g.acquireGrab(target, true));
  for (let i = 0; i < Math.ceil(hz * .15); i++) g.tick(1 / hz, {});
  assert(g.command('attack', dir>0?{left:true}:{right:true}));
  const a = p.act;
  assert.equal(a.kind205, 'piston');
  assert(a.grappleSession119.active);
  const events = [], nativeEvent = g.event;
  g.event = function(name, data) {
    if (name === 'orionBoostSlam205') events.push({ phase: data.phase, frame: a.t * 60, playerHeight: p.grappleZ });
    return nativeEvent.call(this, name, data);
  };
  let peak = 0, bounce = 0, lastGrip, hovered = false, impactX;
  for (let i = 0; i < hz * 4; i++) {
    g.tick(1 / hz, {});
    const f = a.t * 60;
    if (p.act !== a) continue;
    assert.equal(p.y, 475);
    assert.equal(target.y, 475);
    peak = Math.max(peak, p.grappleZ);
    if (!a.released205) {
      assert.equal(target.heldBy, p);
      assert.equal(target.pairVisual?.action, a);
      if (lastGrip) assert(Math.hypot(lastGrip.cx - target.pairVisual.cx, lastGrip.cy - target.pairVisual.cy) < 45);
      lastGrip = target.pairVisual;
    }
    if (f > timing.release + 1e-6 && f < timing.slam - 1e-6) {
      assert(target.flight && !target.heldBy && !target.pairVisual);
      assert.equal(p.grappleZ, timing.height);
    }
    if (f >= timing.slam && f < timing.stomp) {
      bounce = Math.max(bounce, N.Plane304.height(g, target));
      if (lastGrip) lastGrip = null;
    }
    if (a.grounded205) {
      impactX ??= target.x;
      assert(!target.flight && target.landed);
      assert.equal(target.x, impactX);
      if (f > timing.rebound + 5 && f < timing.land - 5) {
        hovered = true;
        assert(p.grappleZ > 0);
        assert((impactX - p.x) * dir > 0);
      }
    }
  }
  assert.equal(peak, timing.height);
  assert(bounce > 39 && bounce <= timing.bounce + 1e-6);
  assert(hovered);
  assert.deepEqual(events.map(e => e.phase), ['release', 'bounce', 'stomp', 'land']);
  for (const [i, name] of ['release','slam','stomp','land'].entries()) {
    assert(events[i].frame >= timing[name] - 1e-6 && events[i].frame <= timing[name] + 60 / hz + 1e-6);
  }
  assert.equal(events[0].playerHeight, timing.height, 'release leaves Orion suspended');
  assert.equal(events[3].playerHeight, 0, 'hover closes at the floor');
  assert.equal(p.grappleZ, 0);
  assert(!p.act && !p.hold && !target.heldBy && !target.forestLock125 && !a.grappleSession119.active);
  assert.equal(target.hp, Math.max(0, hp - 28));
}

for (const at of [27, 51, 68, 91]) {
  const { g, p, target } = scene(1, true);
  assert(g.acquireGrab(target, true));
  assert(g.command('attack', {left:true}));
  const a = p.act;
  while (a.t * 60 < at) g.tick(1 / 120, {});
  O.clean(g, a, true);p.act = null;
  for (let i = 0; i < 180; i++) g.tick(1 / 120, {});
  assert(!p.hold && !p.grappleZ && !target.heldBy && !target.pairVisual && !target.flight && !target.forestLock125);
}

for (const hz of [30, 60, 120]) for (const dir of [-1, 1]) for (const hp of [500, 15]) {
  const {g,p,target,forward}=scene(dir,true,hp);
  const add=(distance,dy=0)=>{
    const e=N.actor('thug',p.x+dir*distance,p.y+dy);
    Object.assign(e,{hp:500,maxHp:500,dir:-dir,inv:0,wakeInv:0,activeAt:0});
    g.enemies.push(e);
    return e;
  };
  const first=add(100),second=add(234),otherLane=add(158,54),behind=add(-85),protectedEnemy=add(200);
  protectedEnemy.dormant=true;
  assert(g.acquireGrab(target,true));
  assert(g.command('attack',forward));
  const a=p.act,r=a.rush205,phases=[];
  assert.equal(a.kind205,'wallRush');
  assert(a.grappleSession119.active);
  const event=g.event;
  g.event=function(name,data){
    if(name==='orionWallRush205')phases.push(data);
    return event.call(this,name,data);
  };
  let previousX=p.x,carry=false,impact=false,braking=false;
  for(let tick=0;tick<hz*4;tick++){
    g.tick(1/hz,{});
    if(p.act!==a)break;
    assert.equal(g.camera,r.camera,'viewport stays pinned for the rush');
    if(!a.released205){
      assert.equal(target.heldBy,p);
      assert(target.pairVisual?.rushCarry205);
      assert.equal(target.pairVisual.cx,target.x);
      assert((p.x-previousX)*dir>=-1e-7);
      if(p.grappleZ>60&&(p.x-a.fromX)*dir>75)carry=true;
    }else{
      if(!impact){
        impact=true;
        assert(!p.hold&&!target.pairVisual&&target.flight);
        assert(Math.abs(target.x-r.edge)<=20,'release happens at the screen edge');
      }
      if(a.t*60>r.impact+8&&a.t*60<r.land-3){
        assert(p.grappleZ>0);
        assert((r.impactX-p.x)*dir>35);
        braking=true;
      }
    }
    previousX=p.x;
  }
  assert(carry&&impact&&braking);
  assert.equal(first.hp,492);
  assert.equal(second.hp,492);
  for(const e of [otherLane,behind,protectedEnemy])assert.equal(e.hp,500);
  assert.equal(target.hp,Math.max(0,hp-34));
  assert.deepEqual(phases.map(e=>e.phase),['collateral','collateral','impact','land']);
  assert(!p.act&&!p.hold&&!p.grappleZ&&!target.heldBy&&!target.forestLock125&&!a.grappleSession119.active);
}
for(const dir of [-1,1]){
  const {g,p,target,forward}=scene(dir,true);
  const edge=dir>0?g.bounds.max:g.bounds.min;
  p.x=p.prevX=edge-dir*51;
  target.x=target.prevX=p.x+dir*26;
  Object.defineProperty(g,'cameraBounds',{value:{min:0,max:900}});
  assert(g.acquireGrab(target,true));
  assert(g.command('attack',forward));
  const a=p.act,r=a.rush205;
  assert.equal(r.travel,0);
  while(!a.released205){
    g.tick(1/60,{});
    assert.equal(g.camera,r.camera);
    assert(Math.abs(p.x-(a.released205?r.impactX:a.fromX))<1e-4,'close impacts need no forward teleport');
  }
  assert.equal(target.hp,466);
  for(let i=0;i<95;i++)g.tick(1/60,{});
  assert(!p.act&&!p.grappleZ);
  if(dir>0)assert(g.camera>r.camera,'normal camera tracking resumes');
}
for(const afterImpact of [false,true]){
  const {g,p,target,forward}=scene(1,true);
  assert(g.acquireGrab(target,true));
  assert(g.command('attack',forward));
  const a=p.act;
  const at=afterImpact?a.rush205.impact+4:12;
  while(a.t*60<at)g.tick(1/60,{});
  O.clean(g,a,true);p.act=null;
  for(let i=0;i<120;i++)g.tick(1/60,{});
  assert(!p.hold&&!p.grappleZ&&!target.heldBy&&!target.pairVisual&&!target.flight&&!target.forestLock125);
  assert.equal(target.hp,afterImpact?466:500);
}
console.log('PASS Orion neck lift, rear-away Booster Slam, and mirrored rear-forward wall rush, swept knockdowns, rebound and cleanup');
