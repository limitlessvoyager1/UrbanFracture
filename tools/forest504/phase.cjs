'use strict';
// Pure 504 candidate phase selection; never enables a production provider.
const window=.48,steps=Object.freeze([{at:0,kind:'supine'},{at:.08,kind:'bridge',index:0,id:'curl'},{at:.25,kind:'bridge',index:1,id:'side-prop'},{at:.45,kind:'retained-getup',index:1,id:'kneel'},{at:.63,kind:'retained-getup',index:2,id:'crouch'},{at:.79,kind:'retained-getup',index:3,id:'rise'},{at:.92,kind:'modern-idle'}]);
function protectedBody(f){return !!(f.heldWeapon248||f.heldBy||f.hold||f.pairVisual||f.forestPose177||f.forestLock125||f.grappleSession119?.active||f.grappleOwner177||f.leg286||f.reverse285||f.niko283||f.legGround286||f.reverseGround285||f.nikoGround283||f.pitFall202||f.poolState193||f.entry||f.entering||f.dormant||f.fleeing);}
function getup(f){if(f?.type!=='forest'||protectedBody(f)||f.hp<=0||!f.down||f.flight||f.jump||f.act||!(f.downTotal>=window)||f.downAge<f.downTotal-window)return null;const u=Math.max(0,Math.min(1,(f.downAge-f.downTotal+window)/window));let i=0;while(i+1<steps.length&&u>=steps[i+1].at)i++;return {...steps[i],u,step:i,nativeWindow:window};}
function defense(f,time=0){return f?.type==='forest'&&!protectedBody(f)&&f.hp>0&&f.blocking&&!f.down&&!f.flight&&!f.jump&&!f.act&&!f.counter248&&!f.stun&&!f.shock&&!f.dazed&&!((f.dazedUntil102||0)>time)?{kind:'block'}:null;}
function locomotion(f,time=0){if(f?.type!=='forest'||protectedBody(f)||f.hp<=0||!f.walk||f.act||f.down||f.flight||f.jump||f.stun||f.shock||f.dazed||(f.dazedUntil102||0)>time||f.blocking||f.counter248||f.forestPose125||f.gripTransition124)return null;const mode=f.gaitRun127?'run':'walk',phase=((f.gaitPhase127||0)%1+1)%1;return{kind:'locomotion',mode,index:Math.floor(phase*4),phase,uniqueSourceFrames:4};}
function recovery(f,time=0){if(f?.type!=='forest'||protectedBody(f)||f.flight||f.jump||f.act)return null;if(f.down||f.hp<=0){if(f.hp>0&&f.downAge>=f.downTotal-window)return null;return{kind:'supine'};}if(f.hp>0&&(f.stun||f.shock||f.dazed||(f.dazedUntil102||0)>time))return{kind:'hurt'};return null;}
module.exports={window,steps,protectedBody,getup,defense,locomotion,recovery};


