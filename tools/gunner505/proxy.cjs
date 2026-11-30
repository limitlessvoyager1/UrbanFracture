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
module.exports={resolve};
