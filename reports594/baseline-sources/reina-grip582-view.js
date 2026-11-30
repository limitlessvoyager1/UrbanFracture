/* View-only ordinary hold registration. Native grapple ownership remains authoritative. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,prior=S.draw,committed=new WeakMap();
function plan(p,k){const h=p?.hold,v=h?.victim,a=p?.act,saved=a&&committed.get(a);
 if(!h&&saved&&p.type==='reina'&&saved.owner===p.id&&a.reinaGrab279&&a.stage279===4&&a.victim===saved.victim&&a.hold279?.victim===saved.victim&&a.t>=0&&a.t<=a.total&&!saved.victim.heldBy&&!p.pairVisual&&!p.down&&!p.flight&&!p.jump&&!p.stun&&!p.shock&&p.hp>0)return{...saved.pose,near:null,committedRelease:true};
 const owner=v?.heldBy,owns=owner===p||owner?.type==='reina'&&owner.id===p?.id&&owner.hold===h&&h?.victim===v;
 if(p?.type!=='reina'||!v||!owns||h.counter||h.reinaCounter248||p.pairVisual||v.pairVisual||p.down||p.flight||p.jump||p.stun||p.shock||p.hp<=0||v.hp<=0||v.down||v.flight||a&&a.name!=='knee')return null;
 k=k||N.Forest125.scale(p);const rear=!!h.rear,hand=rear?[55,-74]:[50,-95],desired=(v.x-p.x)/(p.dir||1)/k+(rear?14:-5),dx=N.clamp(desired-hand[0],-50,15),q={dx,hand,near:a?.reinaGrab279&&a.stage279>2?null:[dx+(rear?29:30),rear?-86:-107,rear?34:29,25],rear,k,victim:v.id};if(a?.reinaGrab279&&a.stage279===4)committed.set(a,{owner:p.id,victim:v,pose:q});return q;}
function paint(c,p,t,k,q){c.save();try{c.translate(q.dx,0);return prior(c,p,t,k);}finally{c.restore();}}
S.draw=function(c,f,t,k){delete f.grip582;const q=plan(f,k);if(!q)return prior(c,f,t,k);const out=paint(c,f,t,k,q);f.grip582={...q,hand:[...q.hand],near:q.near&&[...q.near]};return out;};
function foreground(c,g){const p=g.player,scale=r.NightshadeWorld348?.visualFighterScale(p,g)||N.Forest125.scale(p),worldScale=scale*(r.WrestlingArena?.ringScale(g,p.y)??1),q=plan(p,worldScale);if(r.ReinaGrip587?.owns(p)||!q?.near)return false;c.save();try{c.translate(Math.round(p.x-g.camera),Math.round(p.y));c.scale((p.dir||1)*worldScale,worldScale);c.beginPath();c.rect(...q.near);c.clip();const draw=()=>paint(c,p,g.time,worldScale,q);if(r.ReinaCostume)r.ReinaCostume.scope(c,p,draw);else draw();return true;}finally{c.restore();}}
S.ready.then(()=>{const V=r.RecordingView306;if(V){const pre=V.foreground;V.foreground=function(c,g){const out=pre(c,g);foreground(c,g);return out;};}});
r.ReinaGrip582={plan,foreground};})(globalThis);
