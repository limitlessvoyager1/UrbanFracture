/* Reference identity replacement only; native controller and combat clocks own all motion. */
(function(r){'use strict';const S=r.PolishedSprites,previous=S.draw,priorReady=S.ready,D=r.Broxton359Data,prepared=[],loaded=[];let installed=false,depth=0;const directFrames=new Map();
function bounds(cv){const w=cv.width,h=cv.height,a=cv.getContext('2d').getImageData(0,0,w,h).data;let l=w,rr=-1,t=h,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>96){l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=y;}return{l,r:rr,t,b};}
function align(cv,old){const ref=document.createElement('canvas');ref.width=cv.width;ref.height=cv.height;ref.getContext('2d').drawImage(old,0,0,ref.width,ref.height);const a=bounds(ref),b=bounds(cv);if(b.b<0)throw Error('Empty Broxton356 frame');if(a.b<0)return null;const scale=(a.b-a.t+1)/(b.b-b.t+1),dx=(a.l+a.r)/2-(b.l+b.r)/2*scale,dy=a.b-b.b*scale,copy=document.createElement('canvas');copy.width=cv.width;copy.height=cv.height;copy.getContext('2d').drawImage(cv,0,0);const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.drawImage(copy,dx,dy,cv.width*scale,cv.height*scale);return{scale,dx,dy,reference:a,actual:bounds(cv)};}
const ready=Promise.all(D.sheets.map((src,i)=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{loaded[i]=im;resolve(true);};im.onerror=()=>reject(Error('Missing Broxton359 atlas '+src));im.src=src;}))).then(()=>Promise.all([priorReady,r.BroxtonCostume?.ready,r.BroxtonNecklace498?.ready,r.BroxtonChainRemoval?.ready])).then(()=>{
const correct=r.BroxtonChainRemoval?.correctSource||r.BroxtonNecklace498?.correctSource;
if(correct){for(let i=0;i<loaded.length;i++)loaded[i]=correct(loaded[i],D.sheets[i]);r.BroxtonCostume?.correctSources?.(correct);}if(r.BroxtonBlackGloves499)r.BroxtonCostume?.correctSources?.(r.BroxtonBlackGloves499.correct);const bindings=r.BroxtonBindings356();if(bindings.length!==D.count)throw Error('Incomplete Broxton356 source registry');for(const q of bindings){const d=D.frames[q.id];if(!d)throw Error('Missing Broxton356 pose '+q.id);const cv=document.createElement('canvas'),w=q.im.naturalWidth||q.im.width,h=q.im.naturalHeight||q.im.height,s=1;cv.width=Math.max(1,Math.round(w*s));cv.height=Math.max(1,Math.round(h*s));cv.getContext('2d').drawImage(loaded[d.sheet],...d.rect,0,0,cv.width,cv.height);const anchoring=align(cv,q.im);cv.complete=true;cv.naturalWidth=cv.width;cv.naturalHeight=cv.height;cv.src='broxton359/'+q.id;r.BroxtonNative356().accept(cv);const alt=document.createElement('canvas');alt.width=cv.width;alt.height=cv.height;
const c=alt.getContext('2d'),a=anchoring||{scale:1,dx:0,dy:0};
const sx=a.scale*cv.width/d.rect[2],sy=a.scale*cv.height/d.rect[3];
const painted=r.BroxtonCostume?.paint(c,D.sheets[d.sheet],q.id,a.dx,a.dy,sx,sy);
if(painted){alt.complete=true;alt.naturalWidth=cv.width;alt.naturalHeight=cv.height;alt.src=cv.src+'/burgundy';r.BroxtonNative356().accept(alt);}
const record={id:q.id,f:q.f,old:q.f.image,image:cv,alternate:painted?alt:cv,alternateBounds:painted?bounds(alt):null,anchoring,source:loaded[d.sheet],definition:d};prepared.push(record);directFrames.set(cv,{record,alternate:false});if(painted)directFrames.set(alt,{record,alternate:true});}installed=true;return true;});S.ready=Promise.all([priorReady,ready]);
function scope(fn,actor){if(!installed||depth)return fn();depth++;const alternate=actor&&r.BroxtonCostume?.hooded(actor);for(const q of prepared)q.f.image=alternate?q.alternate:q.image;try{return fn();}finally{for(const q of prepared)q.f.image=q.old;depth--;}}
S.draw=function(c,f,t,k){if(f.type!=='broxton')return previous(c,f,t,k);return direct(c,()=>scope(()=>{f.look356={build:359,reference:'Neon Club Bouncer with Tiger Tattoo',poses:D.count};return previous(c,f,t,k);},f),f,t);};
// Standing pose measurements use the same crown-to-sole reference as the
// overhead lift. A lunge can be lower than guard without shrinking the body.
const standingRatios={
 'native-base/4':.96,'native-base/5':.96,
 'native-base/6':.98,'native-base/7':.93,'native-base/9':.97
};
const height=b=>b.b-b.t+1;
function direct(c,fn,actor,time){
 const original=c.drawImage;
 c.drawImage=function(im,...args){
  const found=directFrames.get(im);
  if(!found||args.length!==4)return original.call(this,im,...args);
  const {record:q,alternate}=found;
  let [x,y,w,h]=args;
  const a=q.anchoring||{scale:1,dx:0,dy:0};
  const free=actor?.hp>0&&!actor.hold&&!actor.heldBy&&!actor.pairVisual&&!actor.flight&&!actor.down&&!actor.heldWeapon248;
  if(free&&!actor.jump&&!actor.stun&&!actor.shock&&q.id==='native-base/0'&&
     r.BroxtonGait359?.idle(this,actor,time))return;
  if(free&&a.actual){
   const painted=alternate?q.alternateBounds:a.actual;
   if(painted?.b>=painted?.t){
    const ratio=!actor.jump&&standingRatios[q.id];
    const paintedHeight=height(painted)*h/im.height;
    const target=ratio?r.NeonCombat.Broxton179.bodyPolicy.standingHeight*ratio:height(a.actual)*h/im.height;
    const factor=target/paintedHeight;
    const sole=y+(painted.b+1)*h/im.height;
    const targetSole=y+(a.actual.b+1)*h/im.height;
    x*=factor;y=targetSole+(y-sole)*factor;w*=factor;h*=factor;
   }
  }
  const sx=w/im.width,sy=h/im.height;
  this.save();
  try{
   this.imageSmoothingEnabled=true;this.imageSmoothingQuality='high';
   this.beginPath();this.rect(x,y,w,h);this.clip();
   if(alternate&&r.BroxtonCostume?.paint(this,D.sheets[q.definition.sheet],q.id,x+a.dx*sx,y+a.dy*sy,a.scale*w/q.definition.rect[2],a.scale*h/q.definition.rect[3]))return;
   return original.call(this,q.source,...q.definition.rect,x+a.dx*sx,y+a.dy*sy,w*a.scale,h*a.scale);
  }finally{this.restore();}
 };
 try{return fn();}finally{c.drawImage=original;}
}
// Use the same approved full-resolution stance as the on-screen fighter.
// The legacy aligned combat canvas is intentionally smaller and blurs a head crop.
let hoodPortrait;
function portrait(c,x,y,size,actor){
 const hooded=!!(actor&&r.BroxtonCostume?.hooded(actor)),gait=r.BroxtonGait359,frame=D.gaits?.walk?.frames?.[0];
 let im=gait?.images?.walk;
 if(im&&frame){
  if(hooded){
   if(!hoodPortrait){const cv=document.createElement('canvas');cv.width=cv.height=512;if(r.BroxtonCostume.paint(cv.getContext('2d'),D.gaits.walk.costumeSource||D.gaits.walk.src,'walk/0',0,0))hoodPortrait=cv;}
   im=hoodPortrait;
  }
  if(im){const crop=hooded?[190,16,144,144]:[205,32,132,132],ox=hooded?0:frame.rect[0],oy=hooded?0:frame.rect[1];c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,ox+crop[0],oy+crop[1],crop[2],crop[3],x,y,size,size);}finally{c.restore();}return true;}
 }
 const q=prepared.find(q=>q.id==='native-base/0');if(!q)return false;
 im=hooded?q.alternate:q.image;c.drawImage(im,im.width*.37,im.height*.01,im.width*.40,im.height*.28,x,y,size,size);return true;
}
r.BroxtonView359=r.BroxtonView356={ready,prepared,loaded,bounds,scope,direct,get installed(){return installed;},portrait};
})(globalThis);
