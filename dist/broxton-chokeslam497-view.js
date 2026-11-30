/* Entire HD bodies plus exact glove occlusion, before the common Broxton body policy. */
(function(r){'use strict';const N=r.NeonCombat,S=r.PolishedSprites,D=r.BroxtonChokeslam497Data,old=S.draw,images={},dragImages={};
const ready=Promise.all(Object.entries(D.variants).map(([key,q])=>new Promise((yes,no)=>{const im=images[key]=new Image();im.onload=async()=>{
 try{
  await r.BroxtonChainRemoval?.ready;
  if(r.BroxtonChainRemoval)images[key]=r.BroxtonChainRemoval.correctSource(im,q.src);
  yes();
 }catch(error){no(error);}
};im.onerror=()=>no(Error('Missing two-handed Broxton atlas '+q.src));im.src=q.src;})));const dragReady=Promise.all(Object.entries(r.BroxtonDragSpecialArt||{}).map(([key,q])=>new Promise((yes,no)=>{
 const im=dragImages[key]=new Image();im.onload=yes;im.onerror=()=>no(Error('Missing Broxton grab special '+key));im.src=q.src;
})));
S.ready=Promise.all([S.ready,ready,dragReady]);
function selected(f){return f.type==='broxton'&&(f.act?.broxGrapple179&&f.act.move179==='choke'||f.grip497&&f.hold&&!f.act)&&f.hp>0&&!f.down&&!f.heldBy;}
function row(f){
 const key=N.Broxton179.outfit179(f),ordinary=f.grip497&&f.hold&&!f.act;
 const frame=ordinary?N.Broxton497.gripPose(f,f.grip497.index):N.Broxton497.specialPose(f,f.act);
 return {key,image:frame?.custom?dragImages[key]:images[key],frame};
}
// Dives, face-down landing, push up, plant one foot, kneel, rise, guard.
const proneFrames=[5,19,20,22,11,1,2];
function victimFrame(f){
 const stage=N.Broxton497.proneStage(f),art=r.NightshadeArt348;
 if(!stage||!N.GrabView497?.eligible(f))return null;
 const family=(stage.index<4?art?.motions:art?.enemies)?.[f.type];
 if(!family)return null;
 const frame=art.frames[family.sheet]?.[family.start+proneFrames[stage.index]];
 return frame?{stage,frame,image:r.NightshadeView348?.images[family.sheet]}:null;
}
function proneVictim(c,f){
 const q=victimFrame(f);
 if(!q?.image?.naturalWidth)return false;
 const {stage,frame:d}=q,pv=f.pairVisual,sourceDir=pv?.sourceDir||f.dir;
 // These two face-down atlas poses were authored facing the other way.
 const mirror=stage.index===1&&(f.type==='thug'||f.type==='knifeThug');
 c.save();
 try{
  if(pv){
   c.translate(0,-pv.pivot);
   c.rotate(-pv.angle*sourceDir);
   // Keep the bottom of the last airborne sprite on the landing lane.
   if(stage.air!=null)c.translate(0,12*stage.air);
  }
  c.scale(stage.dir*sourceDir*(mirror?-1:1),1);
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  c.drawImage(q.image,...d.rect,-d.ax*d.scale,-d.ay*d.scale,d.rect[2]*d.scale,d.rect[3]*d.scale);
 }finally{c.restore();}
 return true;
}
function backbreakerVictim(c,f,scale){
 const v=f.pairVisual,pose=N.Broxton179.backbreakerVictims[f.type];
 const paired=v?.backbreaker||v?.overhead179;
 const recovery=!v&&!f.flight&&f.broxtonLanding179===f.knockSerial&&f.down>0;
 if((!paired&&!recovery)||!pose||!N.GrabView497?.eligible(f))return false;
 const art=r.NightshadeArt348,image=r.NightshadeView348?.images[pose.sheet];
 if(!image?.naturalWidth)return false;
 const grounded=recovery||v.landed||!f.flight&&f.down>0&&v.released;
 if(!grounded&&!v.released&&v.action.t*60<7)
  return N.GrabView497.drawVictim(c,f,{ordinary:true});
 const rising=recovery&&f.hp>0&&f.down<.33;
 const row=art.frames[pose.sheet][rising?11:grounded?10:pose.index];
 const anchor=grounded?[row.ax,row.ay]:pose.back;
 c.save();
 try{
  if(v){
   const sourceDir=v.sourceDir||f.dir;
   c.translate(0,-v.pivot);
   c.rotate(-v.angle*sourceDir);
   if(grounded)c.translate(0,(v.groundY-v.cy)/scale);
   else if(v.released)c.rotate(Math.min(.30,(f.flight?.t||0)*.75));
   else c.rotate(-(1-Math.min(1,Math.abs(v.angle)/(Math.PI/2))));
   if(v.overhead179&&sourceDir===v.action.dir179)c.scale(-1,1);
  }
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  if(f.hitFlash>0)c.filter='brightness(1.22)';
  const [,,w,h]=row.rect;
  c.drawImage(image,...row.rect,-anchor[0]*row.scale,-anchor[1]*row.scale,w*row.scale,h*row.scale);
 }finally{c.restore();}
 return true;
}
function counterVictim(c,f){
 const owner=f.heldBy??f.pairVisual?.owner,a=f.pairVisual?.action??owner?.act;
 if(owner?.type!=='broxton'||!a?.counter248||a.victim!==f||
    !N.GrabView497?.eligible(f))return false;
 if(!f.groundedCounter248)return N.GrabView497.drawVictim(c,f,{ordinary:true});
 // Match the floor pose that Downtown draws once the counter releases Marcus.
 const art=r.DowntownArt345,family=art?.enemies?.[f.type];
 if(!family)return false;
 const q=art.frames[family.sheet]?.[family.start+14];
 const image=q&&r.DowntownView348?.images[q.image||family.sheet];
 if(!image?.naturalWidth)return false;
 const k=q.scale;
 c.save();
 try{
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  if(f.hitFlash>0)c.filter='brightness(1.22)';
  c.drawImage(image,...q.rect,-q.ax*k,-q.ay*k,q.rect[2]*k,q.rect[3]*k);
 }finally{c.restore();}
 return true;
}
function draw(c,f,...args){if(backbreakerVictim(c,f,args[1]||1)||counterVictim(c,f))return true;if(f.pairVisual?.neck497&&N.GrabView497?.drawVictim(c,f))return true;// The grab animation can acquire Marcus before its startup clock ends.
 if(f.type==='thug'&&f.heldBy?.type==='broxton'&&r.GrabView245?.ordinary(f)&&
    N.GrabView497?.drawVictim(c,f,{ordinary:true}))return true;
 if(!selected(f))return old.call(this,c,f,...args);const q=row(f),d=q.frame;if(!q.image?.naturalWidth)return false;c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.image,...d.rect,-d.ax*d.scale,-d.ay*d.scale,d.rect[2]*d.scale,d.rect[3]*d.scale);}finally{c.restore();}return true;}
S.draw=function(c,f,t,...args){if(f.type==='broxton'&&f.armorHit497?.until>t){c.save();try{c.shadowColor='#ffd66b';c.shadowBlur=9;return draw.call(this,c,f,t,...args);}finally{c.restore();}}return draw.call(this,c,f,t,...args);};
function foreground(c,g){const p=g.player,ordinary=!!(p.grip497&&p.hold&&!p.act),a=ordinary?{groundY:p.y,dir179:p.dir,victim:p.hold.victim}:p.act;if(!selected(p)||!ordinary&&a.t*60>=N.Broxton497.dragSpecial.release||!a.victim?.pairVisual?.neck497)return;const q=row(p),d=q.frame,sc=N.Broxton497.paintScale(g,p),policy=N.Broxton497.config;c.save();try{c.translate(p.x-g.camera,a.groundY-(ordinary?0:N.Broxton497.hop(a)));c.scale(a.dir179*sc*policy.width,sc*policy.height);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';for(const[x,y]of d.hands){const radius=d.gloveRadius||42,sx=d.rect[0]+x-radius,sy=d.rect[1]+y-radius;c.drawImage(q.image,sx,sy,radius*2,radius*2,(x-radius-d.ax)*d.scale,(y-radius-d.ay)*d.scale,radius*2*d.scale,radius*2*d.scale);}}finally{c.restore();}}
r.BroxtonChokeslam497View={ready,images,selected,row,foreground,proneVictim,victimFrame,backbreakerVictim};
})(globalThis);
