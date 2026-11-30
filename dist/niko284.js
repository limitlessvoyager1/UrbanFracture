/* One native controller and action clock; bounded input queue, grounded air lane, ordinary hitstun. */
(function(N){'use strict';const P=N.Brawler.prototype;
const ordinary=e=>N.Street209.armorless(e),locked=g=>!g.playing||g.player.hp<=0||g.transition||g.finScene||g.alleyIntro||g.bossEnding||g.levelClear||g.destination183;
function queue(g,key,i){const p=g.player,a=p.act;if(p.type!=='niko'||!['attack','special'].includes(key)||locked(g)||p.down||p.stun||p.shock||p.heldBy||p.flight||p.hold||p.jump)return false;const remaining=a?Math.max(0,a.total-a.t):p.cd;if(!Number.isFinite(remaining)||remaining>.24||remaining<=0||a?.pair185||a?.counter248)return false;if(key==='attack'&&a?.kind185==='combo'&&a.combo185<4)return false;g.nikoInput284={key,input:{...i,attack:false},until:g.time+.24};N.Audit135.record(g,'input284',{key,result:'buffered',remaining});return true;}
const command=P.command;P.command=function(key,i={}){const follow=N.Niko185.blitzInput(this,key,i);if(follow!==undefined)return follow;if(queue(this,key,i))return false;const p=this.player,before=p.act,r=command.call(this,key,i);if(p.type==='niko'&&['attack','special'].includes(key))N.Audit135.record(this,'input284',{key,result:p.act!==before?'accepted':p.act?.queued185?'combo buffered':'unavailable',state:p.act?.kind185||p.act?.name||'idle'});return r;};
// Mirror the effective deadline after the ordinary stun floor; never retime it from the receipt.
const damage=P.damage;P.damage=function(e,amount,dir=1,knock=false,o={}){const hp=e.hp,r=damage.call(this,e,amount,dir,knock,o);if(r&&e!==this.player&&ordinary(e)&&e.hp<hp&&!o.statusTick257){e.wakeArmor=0;e.wakeInv=0;if(e.hp>0&&!e.down&&!e.flight&&!e.heldBy&&!e.grappleSession119?.active&&!o.grab&&!o.force){e.act=null;e.stun=Math.max(e.stun,.5);e.walk=0;e.running=false;e.reassessUntil274=Math.max(e.reassessUntil274||0,this.time+.5);if(e.reaction274)Object.assign(e.reaction274,{resisted:false,result:'clean',duration:e.stun,until:this.time+e.stun,reassessUntil:e.reassessUntil274});}}return r;};
const tick=P.tick;P.tick=function(dt,i={}){const p=this.player,x=p.x,y=p.y,t=this.time,action=p.act,phase=p.gaitPhase284||0,air=p.type==='niko'&&p.jump>0&&!p.act?.pair185,plane=air?(p.jumpPlane284??y):null;if(air){p.jumpPlane284=plane;p.jumpVy=0;}const r=tick.call(this,dt,i);if(p.type!=='niko')return r;if(this.time>t){if(air&&p.jump>0&&!p.act?.pair185&&!p.down&&!p.flight&&!p.heldBy){p.y=plane;p.jumpVy=0;}if(!p.jump&&!p.act?.pair185)delete p.jumpPlane284;
 if(action===p.act&&action?.kind185==='dashThrow'){
  const distance=Math.max(0,(p.x-x)*action.dir185);
  action.dashStride284=distance>1e-6&&!action.victim;
  if(action.dashStride284)action.dashDistance284=(action.dashDistance284||0)+distance;
 }
 // Interrupted actions do not receive finishHeroAction: retire their presentation here.
 if(!p.act){p.nikoPose185=null;const distance=Math.hypot(p.x-x,(p.y-y)/.65);if(!p.down&&!p.stun&&!p.shock&&!p.hold&&!p.heldBy&&!p.flight&&!p.jump){p.walk=distance>1e-6?1:0;if(distance<40)p.gaitPhase284=(phase+distance/(p.running?160:120))%1;}}
 const b=this.nikoInput284;if(b&&(b.until<this.time||locked(this)||p.down||p.stun||p.shock||p.heldBy)){this.nikoInput284=null;}else if(b&&!p.act&&!p.hold&&!p.jump&&p.cd<=0){this.nikoInput284=null;this.command(b.key,b.input);}}
return r;};N.Niko284={ordinary,queue};})(globalThis.NeonCombat);
