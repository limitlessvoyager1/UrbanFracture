/* Frankie combat and presentation share the native Brawler action clock. */
(function(N){
'use strict';
const timings={
 chainLash:{startup:22,active:6,hitRecovery:27,missRecovery:38},
 chainSweep:{startup:28,active:6,hitRecovery:30,missRecovery:42},
 chainFist:{startup:17,active:4,hitRecovery:26,missRecovery:36},
 chainKick:{startup:16,active:5,hitRecovery:25,missRecovery:35},
 chainRise:{startup:12,active:5,hitRecovery:29,missRecovery:39},
 chainFeint210:{startup:17,sharedWindup:12,active:0,hitRecovery:12,missRecovery:12},
};
const epsilon=1e-8;
function pose(a){
 const d=a?.frankieTiming;
 if(!d)return null;
 const t=a.t*60+epsilon,end=d.startup+d.active;
 if(a.name==='chainFeint210'){
  const phase=t<d.sharedWindup?chainWindup(t):t<d.startup?2:t<d.startup+4?5:t<d.startup+8?6:7;
  return {phase,contact:false};
 }
 if(t<d.startup){
  const phase=a.name==='chainLash'?chainWindup(t):
    t<d.startup*.20?0:t<d.startup*.42?1:t<d.startup*.76?2:3;
  return {phase,contact:false};
 }
 if(t<end)return {phase:4,contact:true};
 const u=(t-end)/(a.total*60-end);
 return {phase:u<.24?5:u<.65?6:7,contact:false};
}
// The real and fake lash share their first 12 frames.
function chainWindup(t){
 return t<4?0:t<8?1:t<16?2:3;
}
N.FrankieFrames={timings,pose};
})(globalThis.NeonCombat);
