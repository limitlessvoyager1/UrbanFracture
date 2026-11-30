
(function(root){'use strict';const S=root.PolishedSprites,pre=S.draw,N=root.NeonCombat,T=root.BroxtonThrow245Data,F=root.FrankieHeld245Data,L=root.ScientistHeld245Data,Q=root.FinancialHeld245Data,throws=[],held=[],lab=[],finance=[];
function load(D,out){return Promise.all(D.frames.map((q,i)=>new Promise(resolve=>{const im=new Image();im.onload=()=>{out[i]={...q,image:im,x:-q.anchorX,y:-q.anchorY};resolve(true)};im.onerror=()=>resolve(false);im.src=q.src;})));}const ready=Promise.all([load(T,throws),load(F,held),load(L,lab),load(Q,finance)]);S.ready=Promise.all([S.ready,ready]);
function frankiePose(f){const rear=!!(f.heldBy?.hold?.rear??f.heldRear??f.pairVisual?.rear),n=(rear?2:0)+(f.hitFlash>0?1:0),q=held[n];return q?{frame:q,scale:F.scale}:null;}
function financialPose(f){const row=['robber','security','gangster'].indexOf(f.type);if(row<0||specialized(f))return null;const q=finance[row*2+(f.hitFlash>0?1:0)];return q?{frame:q,scale:Q.scales[row]}:null;}
// Reuse the existing blue-uniform pain pose without altering grapple ownership.
function financialPainPose(f){
 if(f.type!=='security'||f.stun<=0||f.hp<=0||f.down||f.flight||f.jump||f.heldBy||f.hold||f.pairVisual||f.heldWeapon248||f.pcbiAboard316||specialized(f)||N.PCBI316?.is(f))return null;
 const frame=finance[3];return frame?.image?{frame,scale:Q.scales[1]}:null;
}
function ordinary(f){return !!(f.hp>0&&f.heldBy&&f.heldBy.hold?.victim===f&&!f.heldBy.hold.counter&&!f.pairVisual&&!f.flight&&!f.down&&!f.grappleSession119?.active);}
function specialized(f){return !!(N.Workers233?.is(f)||f.worker233||f.dockWorker233||f.prisonGuard224||f.colt204||f.aidan204||f.labWorker166||f.poolBoss193||f.sterlingBoss195||f.boss185||f.miniBoss185||f.casinoSecurity192||f.security192||f.routeTruck197||f.gus||f.dirk182||f.baylor237||f.scientist166||f.ethan166||f.nora166);}
function throwFrame(f){return N.Broxton179.forwardThrowFrame(f.act);}
S.draw=function(c,f,t,k){if(f.type==='broxton'&&f.act?.broxGrapple179&&f.act.move179==='forward'&&!f.down&&!f.stun){const n=throwFrame(f),q=throws[n];if(q){f.throwRender245=n;c.drawImage(q.image,-q.anchorX*T.scale,-q.anchorY*T.scale,q.w*T.scale,q.h*T.scale);return true;}}
if(ordinary(f)){const recoil=f.hitFlash>0;f.grabVisual245={pose:f.heldBy.hold.rear?'rear restrained':'front restrained',recoil,owner:f.heldBy.type};c.save();if(recoil)c.rotate(-.045*Math.sin(Math.min(1,f.hitFlash/.12)*Math.PI/2));let done=false;if(f.labWorker166||['ethan','nora'].includes(f.type)){const q=lab[(f.type==='nora'?2:0)+(recoil?1:0)];if(q){c.drawImage(q.image,-q.anchorX*L.scale,-q.anchorY*L.scale,q.w*L.scale,q.h*L.scale);done=true;}}else if(!specialized(f))done=S.drawHeld245(c,f);if(!done)done=pre(c,{...f,walk:0,running:false,act:null,stun:Math.max(f.stun||0,.1),blocking:false,guarding:0},t,k);c.restore();return done;}return pre(c,f,t,k);};
root.GrabView245={ready,throws,held,lab,finance,financialPose,financialPainPose,frankiePose,ordinary,specialized,throwFrame};})(window);
