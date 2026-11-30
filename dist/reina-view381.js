/* One whole-body locomotion model and native throw/grab presentation repair. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,D=r.Reina381Data,pre=S.draw,images={},pending=[];let hipFactor=1;let heldClean578=null;
const swing395=new Image(),swingReady395=new Promise((yes,no)=>{swing395.onload=yes;swing395.onerror=no;swing395.src='assets/reina395/swing-throw.webp';});pending.push(swingReady395);const contact395=new Image(),contactReady395=new Promise((yes,no)=>{contact395.onload=yes;contact395.onerror=no;contact395.src='assets/reina395/contact.webp';}),frames395=[{"rect":[0,0,384,384],"ax":192,"ay":363,"scale":0.42},{"rect":[384,0,384,384],"ax":192,"ay":363,"scale":0.42},{"rect":[768,0,384,384],"ax":192,"ay":363,"scale":0.36},{"rect":[1152,0,384,384],"ax":192,"ay":363,"scale":0.36},{"rect":[0,384,384,384],"ax":192,"ay":365,"scale":0.4},{"rect":[384,384,384,384],"ax":192,"ay":365,"scale":0.4},{"rect":[768,384,384,384],"ax":192,"ay":363,"scale":0.42},{"rect":[1152,384,384,384],"ax":192,"ay":363,"scale":0.42}];pending.push(contactReady395);r.ReinaContact395={frames:frames395,swing(c,n){const w=swing395.width/4,h=swing395.height/4,z=.57;c.drawImage(swing395,n%4*w,Math.floor(n/4)*h,w,h,-w*.5*z,-h*.95*z,w*z,h*z);},paint(c,n){const q=frames395[n],z=q.scale;c.drawImage(contact395,...q.rect,-q.ax*z,-q.ay*z,q.rect[2]*z,q.rect[3]*z);},hand(n){return n===5?[-14,-30]:n===4?[-16,-32]:[55,-80];}};
const marcus399=new Image(),marcusFrames399=[{"rect":[0,0,627,627],"ax":319,"ay":597,"scale":0.273},{"rect":[627,0,627,627],"ax":316,"ay":597,"scale":0.273},{"rect":[0,627,627,627],"ax":319,"ay":599,"scale":0.273},{"rect":[627,627,627,627],"ax":316,"ay":599,"scale":0.273}];pending.push(new Promise((yes,no)=>{marcus399.onload=yes;marcus399.onerror=no;marcus399.src='assets/repair578/marcus-held.png';}));
function heldTexture578(){if(heldClean578)return heldClean578;const im=document.createElement('canvas');im.width=marcus399.width;im.height=marcus399.height;const c=im.getContext('2d',{willReadFrequently:true});c.drawImage(marcus399,0,0);const pixels=c.getImageData(0,0,im.width,im.height);const removed=r.SpriteEdge577.clean(pixels,im.width,im.height,'marcus');c.putImageData(pixels,0,0);im.marcusHeld578={removed,source:'assets/repair578/marcus-held.png'};heldClean578=im;return im;}
function marcusHeld399(f,rear,hit){if(f.type!=='thug'||f.weapon||f.heldWeapon248||!N.Street209.is(f)||N.Workers233?.is(f))return null;const n=(rear?2:0)+(hit?1:0),a=marcusFrames399[n];return{frame:{image:heldTexture578(),x:-a.ax,y:-a.ay,w:a.rect[2],h:a.rect[3],sx:a.rect[0],sy:a.rect[1],sw:a.rect[2],sh:a.rect[3]},scale:a.scale,index:n};}
r.ReinaHeld578={frame:marcusHeld399,texture:heldTexture578,frames:marcusFrames399};
for(const[key,d]of Object.entries(D))pending.push(new Promise((yes,no)=>{const im=images[key]=new Image();im.onload=yes;im.onerror=no;im.src=d.src;}));const ready=Promise.all([S.ready,...pending]).then(()=>{if(r.ReinaView354?.dressImage)for(const key of Object.keys(images))images[key]=r.ReinaView354.dressImage(images[key]);const q=r.ReinaView354?.prepared.find(q=>q.id==='native-hip/0');if(q){const im=q.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const px=x.getImageData(0,0,c.width,c.height).data;let top=c.height,bottom=0;for(let y=0;y<c.height;y++)for(let z=0;z<c.width;z++)if(px[(y*c.width+z)*4+3]>100){top=Math.min(top,y);bottom=Math.max(bottom,y);}hipFactor=Math.min(1,148/((bottom-top+1)*(q.f.h/im.height)*.30*(r.ReinaView282?.normal||1)));}});S.ready=ready;
// The default atlas has isolated blade fragments at the left of these sweep tiles.
const sweepFragmentEdges={17:104,19:91,20:102,21:108,23:108,25:106,26:104};
function pose(f,t){const st=N.SwordStance378.state(f),a=f.act,frame=(a?.t||0)*60+1e-7;if(a?.stanceCancelRecovery381)return['loc',0];if(a?.stanceAttack381){const key=a.stanceAttack381;if(key==='spin')return frame>=18?['loc',20]:null;if(key==='crescent'){const startup=a.stanceMove381?.startup??25,end=startup+7;return ['att',frame<startup?27+Math.min(3,Math.floor(frame/startup*4)):frame<end?31+Math.min(3,Math.floor((frame-startup)/7*4)):frame<end+18?35+Math.min(3,Math.floor((frame-end)/18*4)):39+Math.min(8,Math.floor((frame-end-18)/Math.max(1,a.total*60-end-18)*9))];}if(key==='rise')return['att',frame<11?Math.min(5,Math.floor(frame/11*6)):frame<16?7+Math.min(4,Math.floor(frame-11)):12+Math.min(1,Math.floor((frame-16)/Math.max(1,(a.total*60-16)/2)))];if(key==='sweep')return['att',frame<16?14+Math.min(2,Math.floor(frame/16*3)):frame<23?17+Math.min(3,Math.floor((frame-16)/7*4)):frame<38?20+Math.min(3,Math.floor((frame-23)/15*4)):24+Math.min(2,Math.floor((frame-38)/Math.max(1,(a.total*60-38)/3)))];return['att',frame<25?27+Math.min(3,Math.floor(frame/25*4)):frame<32?31+Math.min(3,Math.floor((frame-25)/7*4)):frame<62?35+Math.min(3,Math.floor((frame-32)/30*4)):39+Math.min(8,Math.floor((frame-62)/24*9))];}
if(a?.stance378==='draw')return['loc',36+Math.min(7,Math.floor(frame/(a.total*60)*8))];if(a?.stance378==='sheath')return['loc',44+Math.min(3,Math.floor(frame/(a.total*60)*4))];if(st.phase==='turn')return['loc',32+Math.max(0,Math.min(3,Math.floor((1-(st.turnUntil-t)/.2)*4)))];if(st.phase==='ready')return['loc',f.walk?24+Math.min(7,Math.floor((st.walkPhase||0)*8)):20+Math.floor(t*2)%4];if(!f.act&&!f.down&&!f.flight&&!f.heldBy&&!f.hold&&!f.stun&&!f.shock&&!f.jump&&!f.blocking&&!f.heldWeapon248&&!f.pairVisual)return['loc',f.walk?(f.running?12:4)+Math.min(7,Math.floor(((f.running?f.runPhase:f.walkPhase)||0)*8)):Math.floor(t*2)%4];return null;}
S.draw=function(c,f,t,k){const pv=f.pairVisual;if(pv&&(pv.contact123||pv.contact118)&&pv.owner?.type==='reina'){const waist=pv.waist123||pv.waist118||[0,-58];c.save();c.translate(-waist[0],-waist[1]);const result=pre(c,{...f,pairVisual:null,heldBy:null,grappleSession119:null,grabImpact294:null,act:null,walk:0,running:false,stun:0,shock:0,down:0,flight:null},t,k);c.restore();f.throwAnchor381={waist:[...waist],x:pv.cx,y:pv.cy};return result;}const holder=f.heldBy;if(holder?.type==='reina'&&holder.hold?.victim===f&&!f.pairVisual&&!f.down&&!f.flight){
 const impact=f.grabImpact294,hit=f.hitFlash>0||!!(impact&&t>=impact.at&&t<impact.at+impact.duration);
 // Preserve the actual capture. Clearing heldBy selected an idle fighting guard.
 const q=marcusHeld399(f,!!holder.hold.rear,hit)||S.heldFrame262?.({...f,heldRear:!!holder.hold.rear,hitFlash:hit?.2:0});
 if(q?.frame){const fr=q.frame,z=q.scale,dir=holder.hold.rear?holder.dir:-holder.dir;c.save();c.scale(dir/(f.dir||1)*(fr.facing||1),1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(fr.sx!=null)c.drawImage(fr.image,fr.sx,fr.sy,fr.sw,fr.sh,fr.x*z,fr.y*z,fr.w*z,fr.h*z);else c.drawImage(fr.image,fr.x*z,fr.y*z,fr.w*z,fr.h*z);c.restore();f.grabReaction381={at:t,stage:impact?.stage,restrained:true,hit:!!hit,dir};return true;}
}

if(f.type!=='reina')return pre(c,f,t,k);
if(f.act?.stanceAttack381==='spin'&&f.act.t*60<18){
 const sheet=S.spinSheet333();
 const index=Math.min(5,Math.floor((f.act.t*60+1e-7)/3));
 const frame=sheet?.frames[index];
 if(frame){
  const image=r.ReinaView354?.prepared.find(pose=>pose.id==='native-spin/'+index)?.image||frame.image;
  const scale=sheet.scale;
  c.drawImage(image,frame.x*scale,frame.y*scale,frame.w*scale,frame.h*scale);
  f.render381={family:'spin',frame:index,bodyHeight:148};
  return true;
 }
}
const q=pose(f,t);if(q){
const d=D[q[0]],fr=d.frames[q[1]],z=d.scale;
const clipLeft=f.act?.stanceAttack381==='sweep'&&q[0]==='att'&&!r.ReinaCostume?.selection(f)?sweepFragmentEdges[q[1]]:0;
if(clipLeft){c.save();c.beginPath();c.rect((clipLeft-fr.ax)*z,-fr.ay*z,(fr.rect[2]-clipLeft)*z,fr.rect[3]*z);c.clip();}
c.drawImage(images[q[0]],...fr.rect,-fr.ax*z,-fr.ay*z,fr.rect[2]*z,fr.rect[3]*z);
if(clipLeft)c.restore();f.render381={family:q[0],frame:q[1],bodyHeight:148};return true;}const st=N.SwordStance378.state(f),until=st.hitUntil;st.hitUntil=0;c.save();if(f.act?.hip118)c.scale(hipFactor,hipFactor);try{return pre(c,f,t,k);}finally{c.restore();st.hitUntil=until;}};
function hud(c,g){
 const p=g.player,T=N.SwordStance378;
 if(p.type!=='reina'||!T.active(p))return;
 const press=T.state(p).press381;
 const moves=(!g.difficulty||g.difficulty==='normal')?N.SwordCombat381.moves:N.SwordCombat381.originalMoves;
 c.save();c.fillStyle='#081322ed';c.fillRect(73,74,466,56);
 c.fillStyle='#a7d9ff';c.font='bold 11px monospace';
 c.fillText('L1 / B FACE LOCK · ○ / Q CANCEL · R2 / F SHEATHE',83,90);
 c.fillText('□ / J QUICK '+moves.rise.cost+'   ·   FORWARD + □ / J SWEEP 10',83,105);
 c.fillText('HOLD □ / J SPIN 30   ·   △ / L CRESCENT '+moves.crescent.cost+' + 15 HP',83,120);
 if(press){
  const progress=N.clamp((g.time-press.at)/N.SwordCombat381.chargeSeconds,0,1);
  c.fillStyle=progress===1?'#f5ce47':'#a7d9ff';c.fillRect(73,128,466*progress,2);
 }
 c.restore();
}r.ReinaStanceView378={ready,pose,hud};r.ReinaView381={ready,pose,hud,get hipFactor(){return hipFactor;}};
})(globalThis);
