/* Presentation-only corrections. Native move definitions and action clocks remain unchanged. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,D=r.Reina383Data,pre=S.draw,im=new Image(),bodyScale=.91;let image=im;const ready=new Promise((yes,no)=>{im.onload=yes;im.onerror=no;im.src=D.src;});S.ready=Promise.all([S.ready,ready]).then(()=>{image=r.ReinaView354?.dressImage?r.ReinaView354.dressImage(im):im;});
const unit=v=>((v||0)%1+1)%1;
function pose(f,t){if(f.type!=='reina'||f.hp<=0||f.flight||f.heldBy||f.pairVisual)return null;if(f.down){const left=(f.downTotal||1.45)-(f.downAge||0);if(left>.6)return{index:20,state:'loose-hair-down'};return{index:20+(left>.6?0:Math.min(7,Math.floor((.6-Math.max(0,left))/.6*8))),state:'loose-hair-recovery'};}if(f.act||f.hold||f.stun||f.shock||f.jump||f.blocking||f.heldWeapon248||N.SwordStance378.state(f).phase!=='off')return null;if(f.walk)return{index:(f.running?12:4)+Math.floor(unit(f.visualGait383??(f.running?f.runPhase:f.walkPhase))*8),state:f.running?'run':'walk'};return{index:Math.floor(t*2)%4,state:'reference-tkd-idle'};}
S.draw=function(c,f,t,k){if(f.type!=='reina')return pre(c,f,t,k);const q=pose(f,t);c.save();c.scale(bodyScale,bodyScale);try{if(q){const fr=D.frames[q.index],z=D.scale;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,...fr.rect,-fr.ax*z,-fr.ay*z,fr.rect[2]*z,fr.rect[3]*z);return true;}return pre(c,f,t,k);}finally{c.restore();f.render383={bodyScale,frame:q?.index,state:q?.state||'preserved-build382'};}};
// Use the current loose-hair design for HUD identity, not the retired native portrait.
function portrait(c,x,y,size){const fr=D.frames[0];c.save();c.imageSmoothingEnabled=true;c.drawImage(image,fr.rect[0]+150,fr.rect[1]+135,88,88,x,y,size,size);c.restore();}
function wholeGrip(p,t){const q=r.ReinaView382?.pose(p,t);return q?.state==='grab-combo'||q?.state==='waistlock-hold';}
// Whole-body reference grips already paint the hand. Legacy foreground/mask
// passes use an older, larger body and otherwise draw a detached second arm.
S.ready.then(()=>{if(r.ReinaView354)r.ReinaView354.portrait=portrait;const G=N.ReinaGrip155;if(G)for(const key of ['behind','mask']){const prior=G[key];G[key]=function(c,g){if(wholeGrip(g.player,g.time))return;return prior.call(this,c,g);};}const V=r.RecordingView306;if(V){const prior=V.foreground;V.foreground=function(c,g){if(wholeGrip(g.player,g.time))return;return prior.call(this,c,g);};}});
r.ReinaView383={ready:S.ready,pose,bodyScale,portrait,wholeGrip};
})(globalThis);
