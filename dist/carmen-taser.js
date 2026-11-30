/* Carmen's standard probe shot uses the shared projectile and stun lifecycle. */
(function(N){
'use strict';
const config={releaseFrame:28,recoveryFrames:34,cooldown:6,shock:1.2,flash:.6,adaptation:9};
const anatomy={
 reina:[7,17,11,12,9],broxton:[10,26,18,19,13],orion:[8,23,14,17,12],
 nova:[8,20,15,16,11],forest:[8,22,15,16,12],niko:[7,19,12,15,10],
 nightshade:[7,16,12,12,9],jack:[8,22,14,16,11],
};
function misses(g,s){
 if(!s.carmenTaser||g.time-s.carmenTaser.at>=config.adaptation)return 0;
 return s.carmenTaser.misses;
}
function resolve(g,s,row){
 const {projectile,target}=row;
 if(row.resolved||target.hp<=0)return;
 row.resolved=true;
 if(projectile.carmenShockApplied)s.carmenTaser=null;
 else if(!projectile.blocked210)s.carmenTaser={misses:misses(g,s)+1,at:g.time};
}
function shotChance(g,s){return [.65,.46,.16,0][Math.min(3,misses(g,s))];}
function connect(g,p,k){
 if(!N.Enemies210.shock(g,p,config.shock))return false;
 k.carmenShockApplied=true;
 N.Enemies210.state(k.owner).carmenTaser=null;
 p.carmenShock={at:g.time,until:g.time+config.flash};
 g.event('carmenTaserShock',{target:p.id});
 return true;
}
function probeHeight(g,k,x=k.x){
 const muzzle=N.Taser206.muzzle(g,k.owner,k.dir);
 const start=k.launch206?.x??muzzle.x, height=k.z206??muzzle.z;
 const progress=N.clamp((x-start)*k.dir/72,0,1);
 const lowered=Math.min(height,68*(g.zone===11?1.12:1));
 return height+(lowered-height)*progress;
}
function overlaps(g,k,p,from){
 const rise=N.Plane304?.height(g,p)??(p.jump>0?Math.sin(N.clamp(p.jump/.72,0,1)*Math.PI)*(p.jumpApex||104):0);
 const z=probeHeight(g,k,N.clamp(p.x,Math.min(from,k.x),Math.max(from,k.x)));
 const height=122*N.Forest125.scale(p)*(N.Orion205?.verticalScale?.(p)??1);
 return k.life>0&&Math.abs(k.y-p.y)<22&&Math.max(from,k.x)>p.x-25&&Math.min(from,k.x)<p.x+25&&
  z+3>rise&&z-3<rise+height;
}
function profile(hero){return anatomy[hero]??anatomy.niko;}
N.CarmenTaser={config,misses,resolve,shotChance,connect,probeHeight,overlaps,profile};
})(globalThis.NeonCombat);
