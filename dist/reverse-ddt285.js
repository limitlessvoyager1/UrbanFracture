/* Reverse DDT: one 60Hz pair clock, shared head anchor and impact-owned damage. */
(function(N){'use strict';const P=N.Brawler.prototype,K=N.Niko185,F=N.Forest125,clamp=N.clamp;
const C = {
  frames: 143, impact: 68, reboundEnd: 82, rollStart: 82, feetPlant: 107, recover: 131, damage: 15, concussion: .8,
  stages: [0, 8, 25, 51, 63, 68, 73, 82, 94, 107, 118, 131],
  names: ['Rear grab', 'Side hold', 'Pause', 'Start drop', 'Near pavement', 'Shared impact',
    'Slight rebound', 'Tuck', 'Backward roll', 'Plant both feet', 'Rise', 'Guard'],
};
Object.assign(K.config.moves.reverse, {
  frames:C.frames,impact:C.impact,recover:C.recover,damage:C.damage,status:[['concussion',C.concussion]],
});
const handles=a=>!!a?.niko185&&a.pair185&&a.kind185==='reverse';
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
const mix=(a,b,u)=>a+(b-a)*u;
function sample(a){
  const frame=a.t*60+1e-7;
  let stage=0;
  while(stage+1<C.stages.length&&frame>=C.stages[stage+1])stage++;
  const drop=ease((frame-51)/(C.impact-51));
  const bounceTime=clamp((frame-C.impact)/(C.reboundEnd-C.impact),0,1);
  return {
    frame,stage,phase:C.names[stage],pose:[0,1,2,3,8,4,5,5,6,6,7,7][stage],
    recoveryCel:stage>=7?stage-7:-1,
    fallbackPose:[0,1,2,3,8,9,9,6,6,6,7,7][stage],
    angle:-Math.PI/2*drop,arch:ease((frame-8)/17),drop,
    rebound:8*Math.sin(Math.PI*bounceTime),
    grounded:frame>=C.impact,released:frame>=C.impact,
  };
}
function valid(g,a){return handles(a)&&g.player.act===a&&g.enemies.includes(a.victim)&&g.player.hp>0&&!g.transition&&!g.finScene&&!g.alleyIntro&&!g.bossEnding;}
function visual(g,a){
  if(!valid(g,a))return;
  const p=g.player,v=a.victim,s=sample(a),d=a.dir185;
  const zone=g.zone===11?1.12:1,PS=F.scale(p)*zone,VS=F.scale(v)*zone;
  const ordinary=v.type==='thug'&&N.Street209.armorless(v)&&!v.npcIdentity&&!v.weapon&&!v.heldWeapon248;
  const margin=Math.min(177*PS,(g.bounds.max-g.bounds.min)/2);
  const root=clamp(a.fromX-d*34,g.bounds.min+(d<0?margin:12),g.bounds.max-(d>0?margin:12));
  const step=ease((s.frame-8)/(C.stages[2]-8));
  const retreat=ease((s.frame-C.rollStart)/(C.feetPlant-C.rollStart));
  p.x=clamp(mix(a.fromX,root,step)-d*55*PS*retreat,g.bounds.min+12,g.bounds.max-12);
  p.y=v.y=a.groundY;
  p.dir=d;
  p.jump=p.jumpVx=p.jumpVy=p.grappleZ=p.walk=0;
  p.running=false;
  const headAtGround=root+d*61*PS;
  const head={x:mix(p.x+d*25*PS,headAtGround,s.drop),
    y:a.groundY-mix(112*PS-9*PS*s.arch,14*VS,s.drop)};
  const landed=clamp(root+d*119*PS,g.bounds.min+12,g.bounds.max-12);
  v.x=a.land285??clamp(mix(a.vx,landed,s.drop),g.bounds.min+12,g.bounds.max-12);
  v.act=v.flight=null;
  v.walk=v.grappleZ=v.grappleAngle=v.grapplePivot=0;
  v.running=false;
  v.dir=s.grounded?-d:d;
  p.reverse285={...s,action:a,head,scale:PS,ordinary};
  v.reverse285={...s,action:a,head,scale:VS,ordinary,heroScale:PS};
  v.pairVisual={owner:p,action:a,reverse285:true,cx:v.x,cy:v.y,pivot:0,angle:0,groundY:v.y,sourceDir:d,rear:true};
  if(s.grounded&&Number.isFinite(a.land285)){
    v.prevX=v.fallFrom=v.fallTo=a.land285;
    v.downTotal=Math.max(1.8,v.downTotal||0);
    v.downAge=.4;
    v.down=v.downTotal-.4;
    v.noBounce=v.reapGround119=v.landed=true;
    v.recoveryNotBefore119=Math.max(v.recoveryNotBefore119||0,g.time+.25);
  }
  a.diagnostic285={phase:s.phase,frame:s.frame,head,heroPlane:p.y,victimPlane:v.y,
    impact:C.impact,rollProgress:retreat,rebound:s.rebound,concussion:C.concussion,sharedClock:true};
}
const advance=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(p!==this.player||!handles(a))return advance.call(this,p,a,dt);if(!valid(this,a)){K.clean(this,a,true);if(p.act===a)p.act=null;return;}visual(this,a);if(a.t*60+1e-7>=C.impact&&!a.events185.has('impact285')){a.events185.add('impact285');K.hit(this,a,a.victim,C.damage,'reverse-ddt285',{paired:true,statuses:K.config.moves.reverse.status,statusLabel:'CONCUSSION'});a.land285=a.victim.x;F.floor(this,a,a.land285);a.victim.reverseGround285={dir:a.dir185,head:{...p.reverse285.head},x:a.land285,scale:F.scale(a.victim)*(this.zone===11?1.12:1),ground:a.groundY,at:this.time,heroScale:p.reverse285.scale,ordinary:p.reverse285.ordinary};if(p.hold?.victim===a.victim)this.release(p);a.victim.forestLock125=a;this.shake=Math.max(this.shake||0,10);this.event('reverseDDT285',{enemy:a.victim.id,frame:C.impact});}visual(this,a);};
const owns=N.Niko283.ownsVisual;N.Niko283.ownsVisual=function(e){const a=e.pairVisual?.action;return !!e.pairVisual?.reverse285&&handles(a)&&e.pairVisual.owner?.act===a||owns(e);};
const finish=P.finishHeroAction;P.finishHeroAction=function(p,a){const r=finish.call(this,p,a);if(handles(a)){p.reverse285=null;const v=a.victim;v.reverse285=null;if(v.pairVisual?.reverse285)v.pairVisual=null;v.dir=-a.dir185;}return r;};
const tick=P.tick;P.tick=function(dt,i={}){const before=this.player.act,r=tick.call(this,dt,i),p=this.player;if(handles(p.act))visual(this,p.act);else p.reverse285=null;for(const e of this.enemies){if(e.reverse285&&e.pairVisual?.owner?.act!==e.reverse285.action)e.reverse285=null;if(e.reverseGround285&&!e.down&&e.hp>0)e.reverseGround285=null;}if(handles(before)&&before!==p.act&&before.victim.pairVisual?.reverse285){before.victim.pairVisual=null;before.victim.reverse285=null;}return r;};
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),reverseDDT285:g.player.act?.diagnostic285||null};};N.ReverseDDT285={config:C,handles,sample,visual,valid};})(globalThis.NeonCombat);
