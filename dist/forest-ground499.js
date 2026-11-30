(function(root){
 'use strict';
 const N=root.NeonCombat,F=N.Forest125,previous=F.settle;
 // Deferred maul damage still resolves through the authoritative damage path.
 // A victim already planted on the floor must not begin a second death fall.
 const fields=['x','y','prevX','prevY','down','downTotal','downAge','noBounce',
  'fallFrom','fallTo','fallDir','landed','knocked','groundHit','reapGround119',
  'grappleZ','grappleAngle','grapplePivot','knockSerial'];
 function settle(g,v,dir){
  const grounded=!!(v&&g.enemies.includes(v)&&v.hp>0&&v.deferredDamage97>0&&
   v.down>0&&v.noBounce&&v.downAge>=.32&&!v.flight&&!v.jump&&
   !(v.grappleZ>0));
  const before=grounded?Object.fromEntries(fields.map(key=>[key,v[key]])):null;
  const result=previous(g,v,dir);
  if(before&&v.hp<=0&&g.enemies.includes(v)&&!v.flight){
   for(const key of fields){if(before[key]===undefined)delete v[key];else v[key]=before[key];}
   v.pairVisual=null;
  }
  return result;
 }
 F.settle=settle;
 N.ForestGround499={settle,fields:fields.slice()};
})(globalThis);
