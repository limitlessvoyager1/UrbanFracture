/* Source-bound Gunner505 contact bridge; no provider preserves previous paths. */
(function(root){'use strict';const N=root.NeonCombat;if(!N?.Gunner499||!N.Maul175)throw Error('Gunner505 Native owners missing');if(N.Gunner505)throw Error('Duplicate Gunner505 owner');const PAIR_REVISION="gunner505-paired-candidate-v1";const createBridge=function createBridge(N,root,expectedRevision=PAIR_REVISION){
 function sourceReady(api){return !!api&&api===root.Gunner505View&&api.enabled===true&&api.sourceVerified===true&&api.pairRevision===expectedRevision&&typeof api.readyForPair==='function'&&typeof api.contact==='function'&&api===root.Gunner505View;}
 function permit(){try{return sourceReady(root.Gunner505View);}catch{return false;}}
 function context(g,t){const d=g?.gunner125,v=t?.enemy;if(!g?.playing||g.transition||g.uptownFade||g.finScene||g.alleyIntro||g.bossEnding||N.Lab149?.cinematic?.(g)||g.player?.type!=='forest'||!(g.player.hp>0)||!d?.ai126||d.ai126.task!==t||!v||!g.enemies.includes(v)||!['attack173','maul175'].includes(t.kind)||t.source177?.move177==='legs')return false;if(v.maulOwner175&&v.maulOwner175!==t)return false;if(t.kind==='attack173'&&t.phase==='bite'&&(v.maulOwner175!==t||v.forestLock125!==t.action499))return false;if(t.kind==='maul175'&&['command','ack','run','leap','bite','hold177'].includes(t.phase)&&v.maulOwner175!==t)return false;if(v.heldBy&&!(t.kind==='maul175'&&t.allowHeld177&&t.source177&&v.heldBy===g.player&&g.player.act===t.source177))return false;if(!(v.hp>0)&&!(t.kind==='maul175'&&v.deferredDamage97>0))return false;return N.Companion126.available(g)===true;}
 function readyFor(g,v){try{const api=root.Gunner505View,t=g?.gunner125?.ai126?.task;if(!sourceReady(api)||!context(g,t)||t.kind!=='attack173'||t.enemy!==v)return false;const answer=api.readyForPair(g,v,'standing-leg-bite');return answer===true&&sourceReady(api);}catch{return false;}}
 function contact(g,t){try{
  const api=root.Gunner505View;if(!sourceReady(api)||!context(g,t)||t.phase==='return'||t.complete)return null;const q=api.contact(g,t);if(!sourceReady(api)||!context(g,t)||!q||!Object.isFrozen(q))return null;
  const fields=['api','verticalReady','verified','sourceReady','registered','revision','task','actor','dog','sourceSHA256','distance','stopX','stopY','tolerance','maxRootError'];
  for(const key of fields){const desc=Object.getOwnPropertyDescriptor(q,key);if(!desc||!('value'in desc))return null;}
  if(q.verticalReady!==true||q.verified!==true||q.sourceReady!==true||q.registered!==true||q.revision!==expectedRevision||q.task!==t||q.actor!==t.enemy||q.dog!==g.gunner125||q.api!==api||!/^[a-f0-9]{64}$/i.test(q.sourceSHA256))return null;
  if(![q.stopX,q.stopY,q.distance,q.tolerance,q.maxRootError].every(Number.isFinite)||q.distance<=0||q.tolerance<=0||q.tolerance>2||q.tolerance>q.maxRootError)return null;
  const dir=t.dir499||t.dir||Math.sign(t.enemy.x-g.gunner125.x)||g.player.dir;if(![1,-1].includes(dir)||Math.abs((t.enemy.x-q.stopX)*dir-q.distance)>1e-6||Math.abs(q.stopY-t.enemy.y)>1)return null;
  const b=g.bounds,y=g.groundBounds;if(![b?.min,b?.max,y?.min,y?.max].every(Number.isFinite)||b.min>b.max||y.min>y.max||q.stopX<b.min-150||q.stopX>b.max+150||q.stopY<y.min||q.stopY>y.max||t.kind==='maul175'&&q.distance>=155)return null;
  return q;
 }catch{return null;}}
 return Object.freeze({enabled:true,revision:'gunner505-native-bridge-v1',pairRevision:expectedRevision,permit,readyFor,contact});
};N.Gunner505=createBridge(N,root);})(globalThis);
