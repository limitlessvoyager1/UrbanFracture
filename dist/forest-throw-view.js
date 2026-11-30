(function(root){
 'use strict';
 const N=root.NeonCombat,W=N.Weapons248,S=root.PolishedSprites;
 const image=new Image(),scale=150/462;
 // Crops share one body scale and use a planted-foot origin.
 const frames=[
  {rect:[0,0,442,449],anchor:[194,447]},
  {rect:[512,0,444,361],anchor:[254,359],hand:[28,-8],angle:.04,reach:1},
  {rect:[1024,0,443,426],anchor:[194,424],hand:[41,-56],angle:-.16,reach:.35},
  {rect:[1536,0,441,472],anchor:[196,468],hand:[-39,-125],angle:-1.02},
  {rect:[2048,0,477,466],anchor:[198,462]},
  {rect:[2560,0,444,465],anchor:[198,461]}
 ];
 const ready=new Promise((resolve,reject)=>{
  image.onload=resolve;
  image.onerror=()=>reject(Error('Forest pickup and throw atlas is missing'));
  image.src='assets/forest-downtown/forest-pickup-throw.webp';
 });
 function draw(c,f,a,t){
  if(!image.naturalWidth)return false;
  const frame=frames[W.forestThrowFrame(a.t)];
  const [ax,ay]=frame.anchor;
  const size=N.Forest125.scale(f);
  const reach=frame.reach||0;
  const dx=N.clamp((a.pickup248.x-f.x)*a.pickupDir248/size-28,-28,10)*reach;
  const dy=N.clamp((a.pickup248.y-f.y)/size,-9,9)*reach;
  c.save();
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  c.translate(dx,dy);
  c.drawImage(image,...frame.rect,-ax*scale,-ay*scale,frame.rect[2]*scale,frame.rect[3]*scale);
  if(frame.hand&&a.taken248&&!a.thrown248){
   c.translate(...frame.hand);
   root.CombatView248?.weapon(c,a.weaponInfo248.kind,frame.angle,false,t);
  }
  c.restore();
  return true;
 }
 root.ForestThrowView={ready,draw};
 S.ready=Promise.all([S.ready,ready]);
})(globalThis);
