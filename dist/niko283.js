/* Native Niko pair owner: fixed-plane wrist control, staged falls and impact-only damage. */
(function(r){'use strict';const N=r.NeonCombat,P=N.Brawler.prototype,K=N.Niko185,F=N.Forest125,E=u=>{u=N.clamp(u,0,1);return u*u*(3-2*u)},M=(a,b,u)=>a+(b-a)*u;
const away = {
  frames: 124, impact: 34, contact: 77, release: 90, recover: 103,
  stages: [0, 10, 20, 27, 34, 43, 52, 64, 77, 90, 103],
  names: ['Front hold', 'Pull backward', 'Seated descent', 'Turn in the fall', 'Back-first landing',
    'Rock back', 'Sit up', 'Raise shoulder', 'Arm finish', 'Let go', 'Step back to guard'],
};
const inPhase = (f, start, end) => N.clamp((f-start)/(end-start),0,1);

function awaySample(a) {
  const frame=a.t*60+1e-7;
  let stage=0;
  while(stage+1<away.stages.length&&frame>=away.stages[stage+1])stage++;
  const descent=E(inPhase(frame,away.stages[2],away.impact));
  const rise=E(inPhase(frame,away.stages[6],away.stages[7]))*(1-E(inPhase(frame,away.contact,away.release)));
  return {frame,stage,phase:away.names[stage],descent,rise,grounded:frame>=away.impact,
    released:frame>=away.release,recover:frame>=away.recover,away:true,hero:stage,victim:stage};
}

function awayVisual(g,a) {
  const p=g.player,v=a.victim,d=a.dir185,s=awaySample(a);
  const scale=F.scale(p)*(g.zone===11?1.12:1);
  const margin=Math.min(153*scale,(g.bounds.max-g.bounds.min)/2);
  const aim=N.clamp(a.fromX-d*37*scale,g.bounds.min+(d>0?12:margin),g.bounds.max-(d>0?margin:12));
  const retreat=E(inPhase(s.frame,away.release,away.frames));
  const step=E(inPhase(s.frame,4,away.impact));
  const land=N.clamp(aim+d*87*scale,g.bounds.min+12,g.bounds.max-12);
  p.x=N.clamp(M(a.fromX,aim,step)-d*11*scale*retreat,g.bounds.min+12,g.bounds.max-12);
  p.y=v.y=a.groundY;
  p.dir=d;
  v.dir=-d;
  p.walk=v.walk=p.jump=p.jumpVx=p.jumpVy=p.grappleZ=v.grappleZ=v.grappleAngle=v.grapplePivot=0;
  p.running=v.running=false;
  v.act=v.flight=null;
  v.x=s.grounded?land:M(a.vx,land,E(inPhase(s.frame,8,away.impact)));
  const ordinary=v.type==='thug'&&N.Street209.armorless(v)&&!v.npcIdentity&&!v.weapon&&!v.heldWeapon248;
  p.niko283={...s,action:a,ordinary};
  v.niko283={...s,action:a,ordinary};
  v.pairVisual={niko283:true,owner:p,action:a,cx:v.x,cy:v.y,pivot:0,angle:0,sourceDir:d,groundY:v.y};
  if(s.grounded&&a.grounded125){
    v.prevX=v.fallFrom=v.fallTo=v.x;
    v.noBounce=v.reapGround119=v.landed=true;
    v.downTotal=Math.max(1.8,v.downTotal||0);
    v.downAge=.4;
    v.down=v.downTotal-v.downAge;
    v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.2);
    v.nikoGround283={dir:d,away:true,at:g.time,ordinary};
  }
  a.diagnostic283={...s,heroX:p.x,victimX:v.x,plane:a.groundY,contact:!s.released,synchronized:true};
}

function advanceAway(g,a) {
  awayVisual(g,a);
  const v=a.victim;
  once(a,'awayLand283',away.impact,()=>{
    K.hit(g,a,v,4,'away-backfall',{paired:true});
    F.floor(g,a,v.x);
    v.nikoFloor185=a;
    if(g.player.hold?.victim===v)g.release(g.player);
    v.forestLock125=a;
    g.shake=Math.max(g.shake||0,8);
    g.event('nikoGround283',{kind:a.kind185,enemy:v.id});
  });
  once(a,'awayFinish283',away.contact,()=>{
    K.hit(g,a,v,8,'away-arm-finish',{paired:true,ground:true,statuses:K.config.moves.armbar.status,statusLabel:'ARM BREAK'});
  });
  awayVisual(g,a);
}
const cfg={throat:{frames:88,impact:48,recover:72,stages:[0,8,16,24,34,48,62,72],names:['Shoulder control','Wrist capture','Raise arm','Pivot under wrist','Rotational descent','Ground contact','Release','Recovery']},armbar:away};
for(const[k,q]of Object.entries(cfg))Object.assign(K.config.moves[k],{frames:q.frames,impact:q.impact,recover:q.recover});
const handles=a=>!!a?.niko185&&a.pair185&&!!cfg[a.kind185];
function sample(a){if(a.kind185==='armbar')return awaySample(a);const q=cfg[a.kind185],f=a.t*60,away=a.kind185==='armbar';let stage=0;for(let i=1;i<q.stages.length;i++)if(f+1e-7>=q.stages[i])stage=i;const t=q.stages[stage],end=q.stages[stage+1]??q.frames,u=E((f-t)/(end-t));return{frame:f,stage,phase:q.names[stage],u,hero:(away?8:0)+stage,victim:away?[0,8,9,10,11,11,12,11][stage]:[0,0,2,3,4,6,7,7][stage],away,grounded:f+1e-7>=q.impact,recover:f+1e-7>=q.recover};}
function valid(g,a){return handles(a)&&g.player.act===a&&g.enemies.includes(a.victim)&&g.player.hp>0&&!g.transition&&!g.finScene&&!g.alleyIntro&&!g.bossEnding;}
function ownsVisual(e){const a=e.pairVisual?.action;return !!e.pairVisual?.niko283&&handles(a)&&e.pairVisual.owner?.act===a;}
function visual(g,a){if(!valid(g,a))return;if(a.kind185==='armbar')return awayVisual(g,a);a.zone283=g.zone;const p=g.player,v=a.victim,s=sample(a),d=a.dir185,dir=s.away?-d:d,S=F.scale(v),PS=F.scale(p)*(g.zone===11?1.12:1),VS=S*(g.zone===11?1.12:1);p.dir=d;p.y=a.groundY;p.jump=p.jumpVx=p.jumpVy=p.grappleZ=0;p.walk=0;p.running=false;p.niko283={...s,action:a};v.y=a.groundY;v.dir=s.stage<2?-d:dir;v.act=null;v.walk=0;v.running=false;v.flight=null;v.grappleZ=v.grappleAngle=v.grapplePivot=0;
 const travel=s.away?-36*E(s.frame/44):90*E(s.frame/48);p.x=N.clamp(a.fromX+d*travel,g.bounds.min+12,g.bounds.max-12);
 const baseReach=s.away?M(a.vx-a.fromX,-30*d,E((s.frame-10)/34)):M(a.vx-a.fromX,75*d,E((s.frame-16)/32));let x=a.fromX+baseReach,cy=a.groundY,angle=0;
 const data=r.Niko283Data,h=data?.niko[s.hero],body=data?.marcus[s.victim];
 // In-flight wrists share an exact world contact. Grounded bodies use their opaque source sole.
 if(h&&body&&s.stage<6&&!s.grounded&&N.Street209.armorless(v)){
  const hd=s.hero===12?-d:d,vd=s.stage<2?-d:dir,face=body.facing;
  const hx=p.x+hd*(h.grip||h.hand)[0]*PS,hy=a.groundY+(h.grip||h.hand)[1]*PS;
  const localX=body.hand[0]*face,localY=body.hand[1];x=hx-vd*localX*VS;cy=hy-localY*VS;
  cy=Math.min(a.groundY,cy);if(s.stage<2)cy=a.groundY; // grounded shoulder capture, no vertical shift of the floor
 }
 if(s.grounded){x=a.landX283??x;cy=a.groundY;}
 v.x=N.clamp(x,g.bounds.min+12,g.bounds.max-12);v.niko283={...s,action:a,dir};if(h&&body&&!s.recover){const hd=s.hero===12?-d:d;v.niko283.contactWorld={x:p.x+hd*(h.grip||h.hand)[0]*PS,y:a.groundY+(h.grip||h.hand)[1]*PS};}
 if(s.away&&s.stage===6&&body?.head){p.niko283.stompTarget=[(v.x+dir*body.head[0]*VS-p.x)/(d*PS),body.head[1]*VS/PS];}
 if(!s.recover){v.pairVisual={niko283:true,owner:p,action:a,cx:v.x,cy,pivot:0,angle:0,sourceDir:s.stage<2?-d:dir,groundY:a.groundY,stage:s.stage,sourceFrame:s.victim};}
 else{v.pairVisual=null;}
 a.diagnostic283={...s,heroX:p.x,victimX:v.x,plane:a.groundY,contact:!s.recover,synchronized:true};
}
function impact(g,a){const v=a.victim,s=sample(a);a.landX283=N.clamp(a.fromX+a.dir185*(s.away?-30:75),g.bounds.min+12,g.bounds.max-12);v.x=a.landX283;F.floor(g,a,a.landX283);v.dir=s.away?-a.dir185:a.dir185;v.nikoGround283={dir:v.dir,away:s.away,pose:s.away?11:7,at:g.time};v.nikoFloor185=a;v.forestLock125=a;if(g.player.hold?.victim===v)g.release(g.player);g.event('nikoGround283',{kind:a.kind185,enemy:v.id});}
function once(a,key,at,fn){if(a.t*60+1e-7<at||a.events185.has(key))return;a.events185.add(key);fn();}
function advance(g,p,a,dt){const v=a.victim,s=sample(a);if(!valid(g,a))return;if(a.kind185==='armbar')return advanceAway(g,a);visual(g,a);once(a,'fall283',cfg[a.kind185].impact,()=>{if(a.kind185==='throat')K.hit(g,a,v,14,'throat',{paired:true,statuses:K.config.moves.throat.status});impact(g,a);});

 if(s.grounded){v.x=v.prevX=v.fallFrom=v.fallTo=a.landX283;v.y=a.groundY;v.noBounce=true;v.reapGround119=true;v.landed=true;v.downTotal=Math.max(1.8,v.downTotal||0);v.downAge=.4;v.down=v.downTotal-.4;v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.2);}
 visual(g,a);
}
// Idle grips are sized from visible shoulders, not the old generic 32-unit root offset.
function hold(g){const p=g.player,h=p.hold,v=h?.victim;if(p.type!=='niko'||!h||h.counter||h.rear||p.act||!v||v.hp<=0)return;const target=74*F.scale(p)/1.46515635;v.x=N.clamp(p.x+p.dir*target,g.bounds.min+12,g.bounds.max-12);v.y=p.y;v.dir=-p.dir;v.prevX=v.x;v.prevY=v.y;p.grip283={reach:target,plane:p.y};}
const tick=P.tick;P.tick=function(dt,i={}){const before=this.player.act,r=tick.call(this,dt,i),p=this.player,a=p.act;if(handles(a)){if(valid(this,a))visual(this,a);}else{p.niko283=null;hold(this);}for(const e of this.enemies){if(e.niko283&&!ownsVisual(e))e.niko283=null;if(e.nikoGround283&&!e.down&&e.hp>0)e.nikoGround283=null;}if(before&&handles(before)&&before!==a){p.niko283=null;if(before.victim){before.victim.niko283=null;if(before.victim.pairVisual?.niko283)before.victim.pairVisual=null;}}return r;};
const finish=P.finishHeroAction;P.finishHeroAction=function(p,a){const r=finish.call(this,p,a);if(handles(a)){p.niko283=null;const v=a.victim;v.niko283=null;if(v.pairVisual?.niko283)v.pairVisual=null;if(v.nikoGround283)v.dir=v.nikoGround283.dir;}return r;};
const enemyHit=P.enemyHit;P.enemyHit=function(e,a){if(N.Street209.is(e)&&(e.act!==a||e.hp<=0||e.heldBy||e.down||e.stun>0||e.forestLock125)){e.contactRejected283={reason:'stale or incapacitated attack',at:this.time,move:a?.name};return;}return enemyHit.call(this,e,a);};
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),niko283:g.player.act?.diagnostic283||g.player.grip283||null};};
N.Niko283={config:cfg,handles,sample,advance,visual,valid,ownsVisual,hold};
})(globalThis);

/* Rear Grab → Forward + Attack uses the recorded pair poses and one native grapple clock. */
(function(N){
  'use strict';
  const P=N.Brawler.prototype,K=N.Niko185,F=N.Forest125,clamp=N.clamp;
  const C={
    frames:132,knee:17,turn:62,kick:86,impact:95,recover:115,
    stages:[0,17,27,39,58,62,66,77,86,95,115],
    names:['Rear hold','Low kick','Double knee drop','Pause','Turn starts','Turn contact',
      'Recoil','Knee lift','Back kick','Face-down landing','Guard'],
  };
  const move=K.config.moves.rearLeg;
  Object.assign(move,{frames:C.frames,impact:C.impact,recover:C.recover});
  const handles=a=>a?.niko185&&a.pair185&&a.kind185==='rearLeg';
  const spread=(f,from,to)=>clamp((f-from)/(to-from),0,1);
  const smooth=u=>u*u*(3-2*u);
  const mix=(a,b,u)=>a+(b-a)*u;

  function sample(a){
    const frame=a.t*60+1e-7;
    let stage=0;
    while(stage+1<C.stages.length&&frame>=C.stages[stage+1])stage++;
    return {frame,stage,phase:C.names[stage],kneel:smooth(spread(frame,C.knee,30)),
      turn:smooth(spread(frame,58,66)),fall:smooth(spread(frame,C.kick,C.impact)),grounded:frame>=C.impact};
  }

  function valid(g,a){
    return handles(a)&&g.player.act===a&&g.enemies.includes(a.victim)&&g.player.hp>0
      &&!g.transition&&!g.finScene&&!g.alleyIntro&&!g.bossEnding;
  }

  function visual(g,a){
    if(!valid(g,a))return;
    const p=g.player,v=a.victim,d=a.dir185,s=sample(a);
    const zone=g.zone===11?1.12:1,ps=F.scale(p)*zone;
    const margin=Math.min(151*ps,(g.bounds.max-g.bounds.min)/2);
    const ready=clamp(a.fromX,g.bounds.min+(d<0?margin:12),g.bounds.max-(d>0?margin:12));
    const back=smooth(spread(s.frame,C.impact,C.recover));
    p.x=clamp(mix(a.fromX,ready,smooth(spread(s.frame,0,16)))-d*8*back,g.bounds.min+12,g.bounds.max-12);
    p.y=v.y=a.groundY;
    p.dir=v.dir=d;
    p.jump=p.jumpVx=p.jumpVy=p.grappleZ=p.walk=0;
    v.grappleZ=v.grappleAngle=v.grapplePivot=v.walk=0;
    p.running=v.running=false;
    v.act=v.flight=null;
    const land=clamp(ready+d*92*ps,g.bounds.min+12,g.bounds.max-12);
    const kneeling=clamp(ready+d*66*ps,g.bounds.min+12,g.bounds.max-12);
    v.x=a.rearLand533??mix(mix(a.vx,kneeling,s.kneel),land,s.fall);
    const ordinary=v.type==='thug'&&N.Street209.armorless(v)&&!v.npcIdentity&&!v.weapon&&!v.heldWeapon248;
    p.rear533={...s,action:a,ordinary};
    v.rear533={...s,action:a,ordinary};
    v.pairVisual={owner:p,action:a,rear533:true,cx:v.x,cy:v.y,angle:0,pivot:0,sourceDir:d,groundY:v.y,rear:true};
    if(s.grounded&&Number.isFinite(a.rearLand533)){
      v.prevX=v.fallFrom=v.fallTo=a.rearLand533;
      v.noBounce=v.reapGround119=v.landed=true;
      v.downTotal=Math.max(1.8,v.downTotal||0);
      v.downAge=.4;
      v.down=v.downTotal-v.downAge;
      v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.24);
      v.rearGround533={dir:d,ordinary};
    }
    a.rearDiagnostic533={...s,heroX:p.x,victimX:v.x,plane:a.groundY};
  }

  function once(a,key,frame,fn){
    if(a.t*60+1e-7>=frame&&!a.events185.has(key)){
      a.events185.add(key);
      fn();
    }
  }

  const advance=P.advanceHeroAction;
  P.advanceHeroAction=function(p,a,dt){
    if(p!==this.player||!handles(a))return advance.call(this,p,a,dt);
    if(!valid(this,a)){
      K.clean(this,a,true);
      if(p.act===a)p.act=null;
      return;
    }
    visual(this,a);
    const v=a.victim;
    once(a,'rearKnee533',C.knee,()=>{
      K.hit(this,a,v,4,'rear-knee533',{paired:true,statuses:move.status.filter(([key])=>key==='leg'),statusLabel:'LEG BREAK'});
    });
    once(a,'rearTurn533',C.turn,()=>{
      K.hit(this,a,v,4,'rear-turn533',{paired:true,statuses:move.status.filter(([key])=>key==='concussion')});
    });
    once(a,'rearKick533',C.kick,()=>K.hit(this,a,v,6,'rear-kick533',{paired:true}));
    once(a,'rearFloor533',C.impact,()=>{
      a.rearLand533=v.x;
      F.floor(this,a,v.x);
      if(p.hold?.victim===v)this.release(p);
      v.forestLock125=a;
      this.shake=Math.max(this.shake||0,8);
      this.event('nikoRearLanding533',{enemy:v.id,frame:C.impact});
    });
    visual(this,a);
  };

  const owns=N.Niko283.ownsVisual;
  N.Niko283.ownsVisual=function(e){
    const q=e.pairVisual;
    return !!q?.rear533&&handles(q.action)&&q.owner?.act===q.action||owns(e);
  };

  function clear(p,a){
    p.rear533=null;
    const v=a.victim;
    v.rear533=null;
    if(v.pairVisual?.rear533)v.pairVisual=null;
  }

  const finish=P.finishHeroAction;
  P.finishHeroAction=function(p,a){
    const out=finish.call(this,p,a);
    if(handles(a))clear(p,a);
    return out;
  };

  const tick=P.tick;
  P.tick=function(dt,input={}){
    const before=this.player.act,out=tick.call(this,dt,input),p=this.player;
    if(handles(before)&&before!==p.act)clear(p,before);
    if(handles(p.act))visual(this,p.act);
    else p.rear533=null;
    for(const v of this.enemies){
      if(v.rear533&&v.rear533.action!==p.act)v.rear533=null;
      if(v.rearGround533&&!v.down&&v.hp>0)v.rearGround533=null;
    }
    return out;
  };
  N.NikoRear533={config:C,handles,sample};
})(globalThis.NeonCombat);
