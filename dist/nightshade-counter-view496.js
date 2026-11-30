/* Complete current-identity bodies only. Install after view352 and before skin360/costume. */
(function(r){'use strict';const S=r.PolishedSprites,previous=S.draw;
const body=(sheet,index,phase,frame)=>({sheet,index,phase,frame});
function sample(f){
 if(f.type!=='nightshade'||f.hp<=0||f.down||f.flight||f.heldBy)return null;
 const a=f.act,frame=Math.max(0,(a?.t||0)*60);
 if(a?.nightshadeCounter496){
  if(a.name==='counterHold248')return body('hero-vault347',Math.min(2,Math.floor(frame/4)),'stop',frame);
  if(a.name!=='counterMove248')return null;
  if(a.kind248==='punch'){
   if(frame<12)return body('heroBase347',frame<6?0:4,'chamber',frame);
   if(frame<24)return body('heroBase347',7,'front-kick',frame);
   if(frame<36)return body('heroBase347',frame<30?4:0,'retract',frame);
   return frame<60?body('hero-melee',0,'missile-command',frame):body('heroBase347',0,'settle',frame);
  }
  if(a.kind248==='kick'){
   const index=frame<8?4:frame<18?6:frame<32?7:frame<40?6:frame<48?4:0;
   return body('heroBase347',index,frame<18?'turn':frame<32?'high-kick':frame<48?'retract':'settle',frame);
  }
  if(a.kind248==='short'||a.kind248==='long'){
   const index=frame<6?12:frame<10?13:frame<14?14:frame<18?15:frame<23?16:frame<30?17:frame<34?10:frame<38?11:23;
   return frame>=40?body('heroBase347',0,'settle',frame):body('heroExtra347',index,frame<6?'prepare':frame<28?'roll':'stand',frame);
  }
 }
 if(!f.jump&&(f.blocking||f.blockFlash>0||f.defenseBlockStagger496>0||f.counter248))return body('hero-melee',0,f.counter248?'ready':'block',frame);
 return null;
}
function paint(c,f,q){const d=r.NightshadeArt348?.frames[q.sheet]?.[q.index],im=r.NightshadeView348?.images[q.sheet];if(!d||!im?.naturalWidth)return false;c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(f.hitFlash>0)c.filter='brightness(1.22)';c.drawImage(im,...d.rect,-d.ax*d.scale,-d.ay*d.scale,d.rect[2]*d.scale,d.rect[3]*d.scale);}finally{c.restore();}return true;}
S.draw=function(c,f,...args){const q=sample(f);return q&&paint(c,f,q)||previous.call(this,c,f,...args);};
function effects(c,g){if(g.player?.type!=='nightshade')return;for(const q of g.counterMissiles496||[]){if(q.zone!==g.zone||q.life<=0||q.age>=q.life)continue;r.NightshadeWorld348?.missile?.(c,q.x-g.camera,q.y-q.z,q.dir,0,g.time);}for(const q of g.counterBlasts496||[]){if(g.time<q.at||g.time>=q.until)continue;const u=(g.time-q.at)/(q.until-q.at),radius=(q.radius||q.radius64||64)*(.3+.7*u),x=q.x-g.camera,y=q.y;c.save();try{c.globalAlpha*=1-u;const glow=c.createRadialGradient(x,y,0,x,y,radius);glow.addColorStop(0,'#fff5be');glow.addColorStop(.3,'#ffb13d');glow.addColorStop(.72,'#e9642460');glow.addColorStop(1,'#714b3900');c.fillStyle=glow;c.beginPath();c.ellipse(x,y,radius,radius*.75,0,0,Math.PI*2);c.fill();c.fillStyle='#6c676050';for(let i=0;i<3;i++){c.beginPath();c.ellipse(x+(i-1)*radius*.4,y-radius*(.2+i*.16),radius*.22,radius*.27,0,0,Math.PI*2);c.fill();}}finally{c.restore();}}}
let worldDepth=0;
for(const owner of [r.NightshadeWorld348,r.NightshadeView344])if(owner?.world){const old=owner.world;owner.world=function(c,g,...args){worldDepth++;try{return old.call(this,c,g,...args);}finally{if(!--worldDepth)effects(c,g);}};}
r.NightshadeCounterView496={sample,paint,effects};
})(globalThis);
