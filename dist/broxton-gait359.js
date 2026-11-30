/* Full-body locomotion: actual displacement owns cadence, never elapsed idle time.
   Combat/controller code is unchanged. See reports359 for the 12-frame cycles. */
(function(r){'use strict';const S=r.PolishedSprites,previous=S.draw,D=r.Broxton359Data,images={},alternateFrames={},states=new WeakMap();
const config={walk:{stride:88,frames:12},run:{stride:112,frames:12}};
function eligible(f){return f.type==='broxton'&&f.hp>0&&!f.act&&!f.hold&&!f.heldBy&&!f.pairVisual&&!f.down&&!f.flight&&!f.jump&&!f.stun&&!f.shock&&!f.blocking&&!f.guarding&&!f.controlVictim181;}
function observe(f,t,k=1){
 let q=states.get(f);
 if(!q){q={x:f.x,y:f.y,t,phase:0,frame:0,moving:false,mode:'walk',distance:0,entry:0};states.set(f,q);}
 const dx=f.x-q.x,dy=(f.y-q.y)/.65,d=Math.hypot(dx,dy),dt=t-q.t;
 const valid=eligible(f)&&!!f.walk, advance=valid&&dt>0&&dt<.25&&d>.001&&d<Math.max(25,dt*650);
 if(!valid){
  q.phase=0;q.entry=0;q.moving=false;
 }else if(advance){
  q.entry+=d;
  q.mode=f.running&&q.entry>=8?'run':'walk';
  if(q.moving)q.phase=(q.phase+d/(config[q.mode].stride*Math.max(.1,k)))%1;
  q.distance+=d;q.moving=true;
 }else if(dt>0){
  q.moving=false;
 }
 q.x=f.x;q.y=f.y;q.t=t;q.frame=Math.min(11,Math.floor(q.phase*12));
 f.gait359={mode:q.mode,frame:q.frame,phase:q.phase,distance:q.distance,moving:q.moving};return q;
}
const ready=Promise.all(Object.entries(D.gaits).map(([mode,data])=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[mode]=im;resolve(true);};im.onerror=()=>reject(Error('Missing Broxton359 '+mode+' cycle'));im.src=data.src;}))).then(async value=>{await r.BroxtonNecklace498?.ready;if(r.BroxtonNecklace498)for(const [mode,data]of Object.entries(D.gaits))images[mode]=r.BroxtonNecklace498.correctSource(images[mode],data.src);return value;});const alternateReady=r.BroxtonCostume?Promise.all([r.BroxtonCostume.ready,r.BroxtonNecklace498?.ready,r.BroxtonView359?.ready]).then(([available])=>{
 if(!available)return;
 for(const [mode,data] of Object.entries(D.gaits))alternateFrames[mode]=data.frames.map((_,i)=>{
  const cv=document.createElement('canvas');cv.width=cv.height=512;
  r.BroxtonCostume.paint(cv.getContext('2d'),(data.costumeSource||data.src),mode+'/'+i,0,0);
  return cv;
 });
}):undefined;
S.ready=Promise.all([S.ready,ready,alternateReady]);
// Walk frame zero is the common stance. Both cycles use its costume's
// crown-to-sole calibration, so stride poses retain their natural compression.
const standingSource={
 navy:{height:412,sole:455},
 burgundy:{height:321*(512/384),sole:341*(512/384)},
};
function body(c,f,q,t){const d=D.gaits[q.mode],frame=d.frames[q.frame],alternate=r.BroxtonCostume?.hooded(f)?alternateFrames[q.mode]?.[q.frame]:null,im=alternate||images[q.mode],rect=alternate?[0,0,512,512]:frame.rect;
 const source=standingSource[alternate?'burgundy':'navy'];
 const z=r.NeonCombat.Broxton179.bodyPolicy.standingHeight/source.height;
 const {sole}=source,hand=[(frame.hand[0]-256)*z,(frame.hand[1]-sole)*z];
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(f.ironWillVisual179>0){c.shadowColor='#ffd72e';c.shadowBlur=8*Math.min(1,f.ironWillVisual179/2);}c.drawImage(im,...rect,-256*z,-sole*z,512*z,512*z);c.restore();
 if(f.heldWeapon248){const [x,y]=hand;c.save();c.translate(x,y);r.CombatView248.weapon(c,f.heldWeapon248.kind,.35,f.heldWeapon248.charged,t);c.restore();
 // Put the original gripping hand back over the weapon; no separate body resampling.
 const radius=13,hx=frame.hand[0],hy=frame.hand[1];c.drawImage(im,rect[0]+hx-radius,rect[1]+hy-radius,radius*2,radius*2,(hx-radius-256)*z,(hy-radius-sole)*z,radius*2*z,radius*2*z);f.weaponHand269=hand;}
 f.look356={build:359,reference:alternate?'Broxton burgundy leather':'Broxton navy tank',poses:D.count,gait:q.mode,frame:q.frame};return true;}
function idle(c,f,t){return images.walk?body(c,f,{mode:'walk',frame:0},t):false;}
S.draw=function(c,f,t,k=1){if(f.type!=='broxton')return previous(c,f,t,k);const q=observe(f,t,k);if(!eligible(f))return previous(c,f,t,k);if(!f.walk||!q.moving){if(idle(c,f,t))return true;const walk=f.walk,running=f.running;f.walk=0;f.running=false;try{return previous(c,f,t,k);}finally{f.walk=walk;f.running=running;}}if(!images[q.mode])return previous(c,f,t,k);return body(c,f,q,t);};
r.BroxtonGait359={ready,images,config,eligible,observe,state:f=>states.get(f),standingSource,body,idle};
})(globalThis);
