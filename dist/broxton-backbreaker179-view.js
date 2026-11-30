/* One full-body sprite per overhead lift, hold, knee strike and release pose. */
(function(root){
 'use strict';
 const S=root.PolishedSprites, B=root.NeonCombat.Broxton179;
 const atlas=root.BroxtonBackbreaker179Data, images={};
 const ready=Promise.all(Object.entries(atlas).map(([outfit,data])=>new Promise((resolve,reject)=>{
  const image=images[outfit]=new Image();
  image.onload=resolve;
  image.onerror=()=>reject(Error('Missing Broxton backbreaker sprites for '+outfit));
  image.src=data.src;
 })));
 S.ready=Promise.all([S.ready,ready]);

 const prior=S.draw;
 S.draw=function(c,f,...args){
  const a=f.act;
  if(f.type!=='broxton'||f.hp<=0||f.down||f.stun||!a?.broxGrapple179||
     a.move179!=='back'||a.t*60>=B.config.moves.back.mandatory)return prior.call(this,c,f,...args);
  const outfit=B.outfit179(f), index=B.backbreakerFrame(a.t*60);
  const image=images[outfit], p=atlas[outfit].frames[index];
  if(!image?.naturalWidth)return prior.call(this,c,f,...args);
  // This view is installed after the general body wrapper.
  const b=B.bodyPolicy;
  c.save();
  try{
   c.scale(b.size*b.buildWidth,b.size*b.height);
   c.imageSmoothingEnabled=true;
   c.imageSmoothingQuality='high';
   c.drawImage(image,...p.rect,-p.anchor[0]*p.scale,-p.anchor[1]*p.scale,p.rect[2]*p.scale,p.rect[3]*p.scale);
  }finally{c.restore();}
  return true;
 };
})(globalThis);
