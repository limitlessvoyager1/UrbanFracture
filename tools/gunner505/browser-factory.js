/* Generated only from owned505 purefactory sources; no automatic install. */
(function(root){
'use strict';if(root.Gunner505Factory)return;
const Proxy505=(function(){
'use strict';
// Sole proxy admitted by authored game360 drawActor: {...f,grounded114:...}.
// Never uses the copy for Native identity/ownership/classification queries.
function resolve(g,paint,candidates,{height,arenaScale=()=>1}={}){
 for(const actor of candidates){if(paint===actor)return actor;if(!actor||!paint||paint.id!==actor.id||paint.type!==actor.type)continue;
  const permitted=g.uptown||actor.type==='enforcer'&&(actor.guarding>0||actor.blockFlash>0||actor.act?.name==='guardRaise210')||(actor.hipGround118||actor.reapGround119)&&actor.down;
  if(!permitted||typeof height!=='function')continue;
  const keys=Reflect.ownKeys(actor).filter(k=>Object.getOwnPropertyDescriptor(actor,k)?.enumerable),expected=new Set([...keys,'grounded114']),actual=Reflect.ownKeys(paint);if(actual.length!==expected.size||actual.some(k=>!expected.has(k)))continue;
  let exact=true;for(const k of actual){const d=Object.getOwnPropertyDescriptor(paint,k);if(!d||!('value'in d)||!d.enumerable||k!=='grounded114'&&!Object.is(d.value,actor[k])){exact=false;break;}}if(!exact)continue;
  const z=((actor.introZ||0)+height(actor,g))*arenaScale(g,actor.y),pv=actor.pairVisual;
  const grounded=!z&&!pv&&!actor.heldBy&&!actor.hold&&!actor.grappleAngle&&(!actor.act||actor.act.name==='guardRaise210'||actor.guarding>0||actor.blockFlash>0||actor.down||actor.hp<=0);
  if(!Object.is(paint.grounded114,grounded))continue;return actor;
 }return null;
}
return {resolve};
})();
'use strict';
// Source-bound paired owner factory; never installs globally or modifies Native.
function create({N,registry,images,bodyMatrix,proxyPolicy}){
 const revision=registry.revision,history=new WeakMap();let boundGame=null;
 function bindGame(g){if(g?.player?.type==='forest'&&g.gunner125?.ai126)boundGame=g;}
 function gameFor(actor){const g=boundGame;if(!g)return null;const t=g.gunner125?.ai126?.task;return Proxy505.resolve(g,actor,[t?.enemy,g.gunner125,history.get(g)?.victim],proxyPolicy)?g:null;}
 function family(g,v){const f=registry.families[v?.type];return f?.reviewed===true&&f.sourceBound===true&&typeof f.identityMatches==='function'&&f.identityMatches(v,g)===true?f:null;}
 function continuedMaul(g,t,v){const a=t?.source177;return t?.kind==='maul175'&&g.gunner125?.ai126?.task===t&&['run','leap','bite'].includes(t.phase)&&v?.maulOwner175===t&&(t.phase!=='bite'||v.forestLock125===t.action)&&a?.victim===v&&a.cleaned177===true&&a.released177===true&&a.grounded177===true&&!!v.down&&!v.heldBy&&!v.pairVisual&&(!v.grappleSession119?.active||v.grappleSession119.action===a);}
 function ownedHeldPlan(g,t,v){const a=t?.source177;return t?.kind==='maul175'&&t.allowHeld177===true&&g.gunner125?.ai126?.task===t&&['hold177','run','leap'].includes(t.phase)&&v?.maulOwner175===t&&a?.victim===v&&g.player.act===a&&a.grapple177===true&&!a.cleaned177&&!a.released177&&v.heldBy===g.player&&v.pairVisual?.owner===g.player&&v.pairVisual.action===a&&v.grappleSession119?.active===true&&v.grappleSession119.action===a;}
 function live(g,t,v,planning=false){return g.player?.type==='forest'&&g.player.hp>0&&!!g.gunner125?.ai126&&N.Companion126.available(g)&&g.enemies.includes(v)&&(v.hp>0||t?.kind==='maul175'&&v.deferredDamage97>0)&&!g.transition&&!g.uptownFade&&!g.alleyIntro&&!N.Lab149?.cinematic?.(g)&&!g.finScene&&!g.bossEnding&&!v.dormant&&!v.fleeing&&!v.entry&&!v.entering&&!v.introZ&&!g.gunner125.introZ&&((!v.grappleAngle&&!v.grappleZ)||(planning&&ownedHeldPlan(g,t,v)))&&!v.wakeInv&&(!v.wakeArmor||continuedMaul(g,t,v))&&!v.shock&&!(v.poison177?.until>g.time)&&!(v.orionBurn205?.until>g.time)&&!v.liftEntry&&!v.alleyWaiting&&!v.pitFall202&&!v.pitGone202&&!v.poolState193&&!v.pcbiAboard316&&(!v.grappleSession119?.active||t?.source177&&v.grappleSession119.action===t.source177&&(g.player.act===t.source177||continuedMaul(g,t,v)))&&!g.bossProtected(v);}
 function decoded(f){return f?.reviewed===true&&Number.isFinite(f.scale)&&f.scale>0&&Number.isFinite(f.fps)&&f.fps>0&&Number.isFinite(f.maxRootError)&&f.maxRootError>0&&f?.frames?.length>=(f.minFrames||1)&&new Set(f.frames.map(q=>q.decodedRGBAHash||q.encodedSHA256)).size>=(f.minDistinct||1)&&f.frames.every(q=>{const im=images[q.path];return im?.width===q.width&&im?.height===q.height&&q.encodedSHA256&&q.sourceBound===true;});}
 function readyForPair(g,v,mode){bindGame(g);const f=family(g,v),dir=Math.sign(v?.x-g.gunner125?.x)||g.player?.dir;return api.enabled&&mode==='standing-leg-bite'&&live(g,null,v)&&!v.weapon&&!v.heldWeapon248&&!v.hold&&!v.heldBy&&!v.pairVisual&&!v.down&&!v.flight&&!v.jump&&v.dir===-dir&&decoded(f?.standing)&&decoded(registry.growl)&&decoded(registry.gait)&&decoded(f?.release)&&!!contact(g,g.gunner125.ai126.task);}
 function contact(g,t){bindGame(g);const v=t?.enemy,f=family(g,v),dir=t?.dir499||t?.dir||Math.sign(v?.x-g.gunner125?.x);if(!api.enabled||!live(g,t,v,true)||!f||![1,-1].includes(dir))return null;if(t.source177?.move177==='legs')return null;const sequence=t.kind==='maul175'?(v.dir===dir?f.groundRear:f.ground):f.standing;if(!decoded(sequence)||t.kind==='maul175'&&(!decoded(registry.growl)||!decoded(registry.gait)||!decoded(registry.leap)))return null;const q=sequence.frames[0],m=bodyMatrix(v,g);if(v.dir!==(q.sourceVictimDir??-1)*dir)return null;if(!m||m.b||m.c)return null;const s=Math.abs(m.a),distance=(q.victimRoot[0]-q.dogRoot[0])*sequence.scale*s,dy=(q.dogRoot[1]-q.victimRoot[1])*sequence.scale*m.d;if(!(distance>0)||t.kind==='maul175'&&distance>=155||Math.abs(dy)>1)return null;const stopX=v.x-dir*distance,stopY=v.y+dy;if(stopX<g.bounds.min-150||stopX>g.bounds.max+150||stopY<g.groundBounds.min||stopY>g.groundBounds.max)return null;const result={verified:true,verticalReady:true,distance,stopX,stopY,source:q.path,sourceSHA256:q.encodedSHA256,sourceVictimRoot:q.victimRoot,sourceDogRoot:q.dogRoot,sourceReady:true,registered:true,maxRootError:sequence.maxRootError,tolerance:Math.min(2,sequence.maxRootError),actorId:v.id,actorType:v.type,dogId:g.gunner125.id,revision};Object.defineProperties(result,{api:{value:api},task:{value:t},actor:{value:v},dog:{value:g.gunner125}});return Object.freeze(result);}
 function releasedVictim(g,actor,time){
  const h=history.get(g),v=h?.victim,t=h?.task;if(!h||actor!==v||t.kind!=='attack173'||t.phase!=='return'||!Number.isFinite(t.returnAt)||!live(g,t,v)||v.hp!==h.hp||v.down||v.flight||v.jump||v.heldBy||v.hold||v.pairVisual||v.act||v.walk)return null;
  const current=g.gunner125?.ai126?.task;if(current&&current!==t&&current.enemy===v)return null;
  const f=family(g,v),age=time-t.returnAt;if(!decoded(f?.release)||age<0||age>=f.release.duration)return null;
  const i=Math.min(f.release.frames.length-1,Math.floor(age/f.release.duration*f.release.frames.length));return{kind:'victim',phase:'release',frame:f.release.frames[i],scale:f.release.scale,actor:v};
 }
 function plan(g,actor,time){bindGame(g);const t=g.gunner125?.ai126?.task,v=t?.enemy,d=g.gunner125;actor=Proxy505.resolve(g,actor,[v,d,history.get(g)?.victim],proxyPolicy);const released=releasedVictim(g,actor,time);if(released)return released;if(!t||!live(g,t,v)||actor!==v&&actor!==d)return null;const f=family(g,v);if(!f)return null;let phase,sequence,age=0;
  if(t.kind==='maul175'&&t.source177?.move177==='legs')return null; // actual Forest-held owner stays authoritative
  if(['return','run','approach499'].includes(t.phase)){
   if(actor===d&&!d.z&&!d.down&&!d.flight&&decoded(registry.gait)){const frame=registry.gait.frames[Math.floor((((d.phase||0)%1+1)%1)*registry.gait.frames.length)];return{kind:'dog',phase:t.phase,frame,scale:registry.gait.scale,actor:d};}
   const h=history.get(g);if(actor===v&&t.phase==='return'&&h?.task===t&&h.victim===v&&!v.down&&!v.heldBy&&!v.pairVisual&&!v.act&&decoded(f.release)){const age=time-t.returnAt;if(age>=0&&age<f.release.duration){const index=Math.min(f.release.frames.length-1,Math.floor(age/f.release.duration*f.release.frames.length));return{kind:'victim',phase:'release',frame:f.release.frames[index],scale:f.release.scale,actor:v};}}return null;
  }
  if(t.kind==='maul175'&&t.phase==='leap'&&actor===d){if(d.z>0&&decoded(registry.leap)){const u=Math.max(0,time-t.leapAt)/.2,frame=registry.leap.frames[u<.45?0:Math.min(1,registry.leap.frames.length-1)];return{kind:'dog',phase:'leap',frame,scale:registry.leap.scale,actor:d};}if(decoded(registry.growl))return{kind:'dog',phase:'leap-wait',frame:registry.growl.frames[0],scale:registry.growl.scale,actor:d};return null;}
  if(t.kind==='maul175'&&t.phase==='hold177'&&actor===d){if(['guard','alert'].includes(d.state)&&decoded(registry.growl))return{kind:'dog',phase:'held-telegraph',frame:registry.growl.frames[0],scale:registry.growl.scale,actor:d};if(!d.z&&decoded(registry.gait))return{kind:'dog',phase:'held-approach',frame:registry.gait.frames[Math.floor((((d.phase||0)%1+1)%1)*registry.gait.frames.length)],scale:registry.gait.scale,actor:d};return null;}
  if(t.kind==='maul175'&&['command','ack'].includes(t.phase)){if(actor===d&&decoded(registry.growl))return{kind:'dog',phase:'command-ack',frame:registry.growl.frames[0],scale:registry.growl.scale,actor:d};return null;}
  if(t.kind==='attack173'&&t.auto499){const q=N.Gunner499.visual(actor,time);if(!q||q.victim!==v||q.dog!==d)return null;if(q.phase==='telegraph'){if(actor!==d||!decoded(registry.growl))return null;return {kind:'dog',phase:'telegraph',frame:registry.growl.frames[0],scale:registry.growl.scale,actor:d};}if(q.phase!=='leg-bite'||v.down||v.flight||v.jump||v.heldBy||v.pairVisual||v.maulOwner175!==t||v.forestLock125!==t.action499)return null;phase='standing';sequence=f.standing;age=Math.max(0,time-t.contact499);}
  else if(t.kind==='maul175'&&t.phase==='bite'){if(!v.down||v.flight||v.jump||v.heldBy||v.pairVisual||t.source177?.move177==='legs'||v.maulOwner175!==t)return null;phase='ground';sequence=v.dir===(t.dir499||t.dir)?f.groundRear:f.ground;age=Math.max(0,time-t.contactAt);}
  else return null;
  if(!decoded(sequence))return null;const frame=sequence.frames[Math.floor(age*sequence.fps)%sequence.frames.length],dir=t.dir499||t.dir,m=bodyMatrix(v,g);if(![1,-1].includes(dir)||v.dir!==(frame.sourceVictimDir??-1)*dir||!m||m.b||m.c)return null;
  const k=sequence.scale,s=Math.abs(m.a),expected={x:v.x+dir*(frame.dogRoot[0]-frame.victimRoot[0])*k*s,y:v.y+(frame.dogRoot[1]-frame.victimRoot[1])*k*m.d};
  const rootError=Math.hypot(d.x-expected.x,d.y-expected.y);if(rootError>sequence.maxRootError)return {status:'HOLD',reason:'actual-dog-root-does-not-match-source-pair',phase,rootError,expected};
  const p={status:'READY',kind:'joint',phase,frame,scale:k,dir,victim:v,dog:d,task:t,expected,rootError,age};history.set(g,{task:t,victim:v,dog:d,time,hp:v.hp});return p;
 }
 function draw(c,g,actor,time){
  if(!api.enabled)return false;const original=Proxy505.resolve(g,actor,[g.gunner125?.ai126?.task?.enemy,g.gunner125,history.get(g)?.victim],proxyPolicy),p=plan(g,original,time);actor=original;if(!p||p.status==='HOLD')return false;
  // game360 draws each actor's shadow before S.draw and lists the companion
  // after enemies at equal depth. Compose on DOG, after both true-root shadows.
  if(p.kind==='joint'&&actor===p.victim)return true;
  const q=p.frame,im=images[q.path];c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   if(p.kind==='joint'){
    const vm=bodyMatrix(p.victim,g),dm=bodyMatrix(p.dog,g),vs=Math.abs(vm.a),ds=Math.abs(dm.a);
    c.translate(p.dir*(p.victim.x-p.dog.x)/ds,(p.victim.y-p.dog.y)/ds);c.scale(vs/ds,vs/ds);
    c.drawImage(im,-q.victimRoot[0]*p.scale,-q.victimRoot[1]*p.scale,q.width*p.scale,q.height*p.scale);
   }else{if(p.kind==='victim'&&q.sourceDir===-1)c.scale(-1,1);c.drawImage(im,-q.anchor[0]*p.scale,-q.anchor[1]*p.scale,q.width*p.scale,q.height*p.scale);}
  }finally{c.restore();}return true;
 }
 const api={enabled:false,pairRevision:revision,get sourceVerified(){return registry.sourceBound===true;},dogOnly:false,gameFor,readyForPair,contact,plan,draw,history:g=>history.get(g)||null};return api;
}
root.Gunner505Factory={create};
})(globalThis);
