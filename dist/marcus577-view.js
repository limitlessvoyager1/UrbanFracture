/* Ordinary Marcus reactions retain his registered realistic body family. */
(function(r){'use strict';const S=r.PolishedSprites,prior=S.draw;
function selection(f){const hookRecovery579=!!(f.hookFall275&&f.down>0&&!f.pairVisual&&!f.flight&&(f.downTotal-f.downAge)<=.4);if(!r.EnemyFeedbackView497?.canonicalMarcus539(f)||f.dormant||f.heldBy||f.hold||f.pairVisual||f.grappleSession119?.active||f.forestLock125||f.niko283||f.reverse285||f.leg286||f.legGround286||f.nightshadeProne262||f.hookGround275||f.hookFall275&&!hookRecovery579||r.NeonCombat.LegThrow286?.ownsGround539(f))return null;
 if(f.flight)return 3;
 if(f.down||f.hp<=0){if(f.hp<=0)return 4;const left=(f.downTotal||1.45)-(f.downAge||0);return left>.45?4:left>.28?5:left>.12?6:7;}
 if(!f.act&&(f.stun||f.shock))return f.stun>.35||f.shock?1:2;
 return null;
}
S.draw=function(c,f,t,k){const index=selection(f);if(index===null)return prior(c,f,t,k);const q=r.LegThrowView286.familyTexture558(index);c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.image,q.x,q.y,q.w,q.h);f.reaction577={index,source:r.LegThrowView286.family543.marcus.src,kind:f.flight?'flight':f.down||f.hp<=0?'ground/recovery':'hurt',nativeUnchanged:true};return true;}finally{c.restore();}};
r.MarcusReaction577={selection};
})(globalThis);
