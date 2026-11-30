/* Exact modern whole-body registration shared by the native pair and its renderer. */
(function(r){'use strict';const N=r.NeonCombat;
function eligible(f){return !!r.GrabContact497Data?.actors[f?.type]&&!r.GrabView245?.specialized(f)&&!N.Workers233?.is(f);}
function neckLocal(f,options={}){return eligible(f)?r.GrabContact497Data.neckLocal(f,options):null;}
function pose(f,options={}){if(!eligible(f))return null;const ordinary=options.ordinary||f.ordinary497,q=(ordinary?r.GrabContact497Data.ordinaryActors:r.GrabContact497Data.actors)[f.type],image=(ordinary?r.NightshadeView348:r.DowntownView348)?.images[q.sheet];return {...q,image,wholeBody:true,ready:!!image?.naturalWidth};}
function drawVictim(c,f,options){const q=pose(f,options);if(!q?.ready)return false;c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.image,...q.rect,-q.ax*q.scale,-q.ay*q.scale,q.rect[2]*q.scale,q.rect[3]*q.scale);}finally{c.restore();}return true;}
function rootForNeck(handWorld,neck,visualScale,dir=1,angle=0){const x=neck[0]*visualScale*dir,y=neck[1]*visualScale,co=Math.cos(angle),si=Math.sin(angle);return {x:handWorld.x-(x*co-y*si),y:handWorld.y-(x*si+y*co)};}
N.GrabView497=r.GrabView497={neckLocal,pose,drawVictim,rootForNeck,eligible};
})(globalThis);
