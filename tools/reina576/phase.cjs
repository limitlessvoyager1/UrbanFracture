'use strict';
// Observation only. No action clocks, damage, admission or actor fields written.
module.exports=function(c,a=c.p.act){const {N,g,p,hz}=c,epsilon=1e-7;if(!a)return{phase:g.thrownWeapons248?.some(x=>x.owner===p)?'projectile-flight':'settled',owner:'Native action completion',clock:g.time};
 if(a.weapon248==='throw')return{phase:a.t+epsilon<.22?'startup':a.t<=.22+1/hz+epsilon?'release':'recovery',owner:'Weapons248.advance release at0.22s',clock:a.t,thrown:!!a.thrown248};
 if(a.weapon248==='attack'){const d=a.profile249;if(!d)throw Error('Missing authoritative weapon profile');const phase=N.Weapons248.phase(a);return{phase:phase==='active'?'contact':phase,owner:'Weapons248.phase/profile249',clock:a.t,frame:a.t*60,slice:Math.max(0,(d.slices||[d.startup]).findLastIndex(x=>a.t*60+epsilon>=x))};}
 if(a.stanceAttack381){const d=a.stanceMove381;if(!d)throw Error('Missing authoritative sword move');const f=a.t*60;return{phase:f+epsilon<d.startup?'startup':f<d.startup+d.active-epsilon?'contact':'recovery',owner:'SwordCombat381 stanceMove381',clock:a.t,frame:f};}
 if(a.tornado130){const d=N.Tornado130.config,f=a.frame130??a.t*60,start=a.tunedTornado130?18:d.activeStart,end=a.tunedTornado130?19:d.activeEnd;return{phase:f+epsilon<start?'startup':f<=end+epsilon?'contact':'recovery',owner:'Tornado130.frame130/config',clock:a.t,frame:f};}
 if(a.hitAt===999)throw Error('Unmapped controller-owned action '+a.name);
 return{phase:a.t<(a.hitAt??a.total*.4)?'startup':a.t<(a.hitAt??a.total*.4)+.12?'contact':'recovery',owner:'Native hitAt',clock:a.t};};
