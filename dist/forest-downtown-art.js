(function(root){
 'use strict';
 const directory='assets/forest-downtown/';
 function path(source){
  const sheet=source.match(/^assets\/sprites\/((?:forest-|gunner|dog-repair134)[^/]*\.webp)$/);
  return sheet?directory+sheet[1]:source;
 }
 const sprites={},idle552=new Image();
 const idleReady552=new Promise((ok,fail)=>{idle552.onload=ok;idle552.onerror=()=>fail(new Error('Gunner552 neutral idle unavailable'));idle552.src='assets/repair552/gunner-idle.webp';});
 const ready=Promise.all(['forest','gunner'].map(kind=>new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>{sprites[kind]=image;resolve();};
  image.onerror=()=>reject(new Error('Could not load '+kind+' Downtown art'));
  image.src=directory+kind+'-idle.webp';
 })));
 function idle(c,kind){
  if(kind==='gunner'&&idle552.naturalWidth){const k=.0759/1.32;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(idle552,-795.7539498721758*k,-948*k,1536*k,1024*k);c.restore();return true;}
  const image=sprites[kind];
  if(!image)return false;
  const height=kind==='forest'?150:73;
  const width=height*image.naturalWidth/image.naturalHeight;
  c.drawImage(image,(kind==='forest'?4:-5)-width/2,-height,width,height);
  if(kind==='forest')knife554(c,image,height/image.naturalHeight,[image.naturalWidth/2-4/(height/image.naturalHeight),image.naturalHeight]);
  return true;
 }
 function preview(c){
  c.clearRect(0,0,88,112);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.translate(32,109);c.scale(.65,.65);idle(c,'forest');c.restore();
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.translate(62,109);c.scale(.48,.48);idle(c,'gunner');c.restore();
 }
 function portrait(c,x,y){
  const image=sprites.forest;
  if(!image)return false;
  const size=image.naturalWidth*.52;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.fillStyle='#14222d';c.fillRect(x,y,44,44);
  c.drawImage(image,image.naturalWidth*.30,0,size,size,x,y,44,44);
  c.restore();
  return true;
 }
 // Enlarge the intrinsic knife blade from its own authored steel pixels.
 // Keep the hilt, glove, body, gameplay reach and hand anchor unchanged.
 const knife554Spec=Object.freeze({pivot:[201,307],polygon:[[200,300],[258,282],[253,297],[238,307],[216,315],[202,316]],factor:1.12,source:'assets/forest-downtown/forest-idle.webp',scope:'modern intrinsic idle blade only; action-family knife contact remains separately reviewed'});
 function knife554(c,image,k,anchor){const q=knife554Spec;c.save();try{c.translate(-anchor[0]*k,-anchor[1]*k);c.scale(k,k);c.translate(...q.pivot);c.scale(q.factor,q.factor);c.translate(-q.pivot[0],-q.pivot[1]);c.beginPath();for(let i=0;i<q.polygon.length;i++)c[i?'lineTo':'moveTo'](...q.polygon[i]);c.closePath();c.clip();c.drawImage(image,196,278,68,42,196,278,68,42);}finally{c.restore();}}
 root.ForestDowntownArt={knife554,knife554Spec,idle552,idleReady552,idleUnit552:{scale:.0759,legacyCallerScale:1.32,root:[795.7539498721758,948]},path,ready,idle,preview,portrait};
 root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,ready,idleReady552]);
})(globalThis);
