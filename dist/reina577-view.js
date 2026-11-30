/* Use registered throw poses instead of the idle/combat atlas aliases. */
(function(r){'use strict';const S=r.PolishedSprites,prior=S.draw;
function selection(f){const a=f.act;if(f.type!=='reina'||a?.weapon248!=='throw'||f.down||f.flight||f.heldBy||f.stun||f.shock||f.hp<=0)return null;
 return a.t<.08?2:a.t<.22?5:a.t<.34?7:4;
}
S.draw=function(c,f,t,k){const index=selection(f);if(index===null)return prior(c,f,t,k);const source=r.ReinaView354.prepared.find(q=>q.id==='weapon/'+index);if(!source)throw Error('Missing registered Reina throw pose '+index);const fr=source.f,z=fr.scale||1,body=.9555*.9*.95,hand=source.hand||fr.hand,a=f.act,w=a.weaponInfo248;
 c.save();try{c.scale(body,body);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(source.image,-fr.ax*z,-fr.ay*z,fr.w*z,fr.h*z);
 if(w&&!a.thrown248&&a.t<.22&&hand){c.save();c.translate(...hand);r.CombatView248.weapon(c,w.kind,index===5?-2.1:2.5,w.charged,t);c.restore();const size=10/z;c.drawImage(source.image,fr.ax+hand[0]/z-size/2,fr.ay+hand[1]/z-size/2,size,size,hand[0]-5,hand[1]-5,10,10);}
 f.throwVisual577={index,source:source.id,phase:a.t<.22?'wind-up':a.t<.34?'release':'recovery',bodyScale:body,hand:hand?.slice(),nativeUnchanged:true};return true;
 }finally{c.restore();}};
r.ReinaThrow577={selection};
})(globalThis);
