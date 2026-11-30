(function(root){
 'use strict';
 const variant='pheasant-kimono';
 const blueVariant='pheasant-kimono-blue';
 const data=root.ReinaPheasant432Data;
 const blueData=root.ReinaPheasant432BlueData;
 const load=path=>new Promise(resolve=>{
  const image=new Image();
  image.environmentSprite161=true;
  image.onload=()=>resolve(image);
  image.onerror=()=>resolve(null);
  image.src='assets/reina-pheasant432/'+path;
 });
 let homeSheet,portrait,embroidery,blueHomeSheet,bluePortrait;
 const ready=Promise.all([
  load('home.avif'),load('portrait.avif'),load('embroidery.webp'),
  load('home-blue.avif'),load('portrait-blue.avif')
 ]).then(([home,battle,thread,blueHome,blueBattle])=>{
  homeSheet=home;portrait=battle;embroidery=thread;blueHomeSheet=blueHome;bluePortrait=blueBattle;
  return supports(variant)&&supports(blueVariant);
 });

 function supports(outfit){
  if(outfit===variant)return !!(portrait&&embroidery&&homeSheet&&data);
  return outfit===blueVariant&&!!(bluePortrait&&embroidery&&blueHomeSheet&&blueData);
 }

 function home(c,g){
  const p=g.player,s=g.homeNav338;
  if(!homeSheet||!data||p.type!=='reina'||!s)return false;
  const blue=supports(blueVariant)&&root.ReinaCostume?.selection?.(p)===blueVariant;
  const outfit=blue?blueData:data;
  const pose=s.seat339?.progress>=.55?outfit.seated:p.walk?
   outfit.walk[Math.floor((p.walkPhase||0)*outfit.walk.length)%outfit.walk.length]:outfit.idle;
  const {rect,anchor}=pose;
  c.save();c.translate(p.x,p.y);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.fillStyle='rgba(8,11,21,.33)';c.beginPath();c.ellipse(0,2,21,4,0,0,Math.PI*2);c.fill();
  c.scale(p.dir*outfit.scale,outfit.scale);
  c.drawImage(blue?blueHomeSheet:homeSheet,...rect,-anchor[0],-anchor[1],rect[2],rect[3]);
  c.restore();
  return true;
 }

 function canvas(w,h){
  const result=document.createElement('canvas');
  result.width=w;result.height=h;
  return result;
 }
 // Locate the head in each native battle tile so the recolor follows the original pose.
 function headAnchor(p,w,h){
  const step=Math.max(4,Math.round(Math.min(w,h)*.065));
  const columns=Math.ceil(w/step);
  const bands=Math.ceil(h*.54/step);
  const warm=new Uint16Array(columns*bands);
  for(let y=0;y<Math.min(h,bands*step);y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,r=p[i],g=p[i+1],b=p[i+2];
   if(p[i+3]>180&&r>104&&r-g>22&&g-b>9)warm[Math.floor(y/step)*columns+Math.floor(x/step)]++;
  }
  let score=0,face=null;
  for(let y=0;y<bands-1;y++)for(let x=0;x<columns-1;x++){
   const row=y*columns+x;
   const total=warm[row]+warm[row+1]+warm[row+columns]+warm[row+columns+1];
   const rank=total*(1-y/bands*.65);
   if(rank>score){score=rank;face=[(x+1)*step,(y+1)*step];}
  }
  if(face&&score>=step*step*.34)return face;
  // Rear poses can hide her face. Follow the crown of the opaque silhouette.
  for(let y=0;y<h*.4;y++){
   let min=w,max=-1;
   for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>180){min=Math.min(min,x);max=x;}
   if(max-min>=step)return [(min+max)/2,y+step];
  }
  return null;
 }

 function tintHair(p,w,h,face,fabric){
  if(!face)return;
  const [cx,cy]=face;
  const size=Math.max(16,Math.min(h,w*1.45));
  for(let y=Math.max(0,Math.floor(cy-size*.25));y<Math.min(h,cy+size*.35);y++){
   for(let x=Math.max(0,Math.floor(cx-size*.43));x<Math.min(w,cx+size*.23);x++){
    const at=(y*w+x)*4,r=p[at],g=p[at+1],b=p[at+2];
    if(fabric[y*w+x]||p[at+3]<32||r>g+14||b-r>22||r>126||g>b+10)continue;
    const dx=(x-cx+size*.10)/(size*.32),dy=(y-cy-size*.028)/(size*.30);
    const weight=Math.min(1,Math.max(0,(1-dx*dx-dy*dy)*2.4));
    const light=(r+g+b)/3;
    p[at]=r*(1-.36*weight);
    p[at+1]=g*(1-.09*weight)+4*weight;
    p[at+2]=b+(15+light*.48)*weight;
   }
  }
 }

 const artCache=new Map();
 function tint(sheet,id,rect,outfit=variant){
  if(!embroidery)return null;
  const cacheKey=outfit+'/'+id;
  if(artCache.has(cacheKey))return artCache.get(cacheKey);
  const [, ,w,h]=rect,tile=canvas(w,h),c=tile.getContext('2d',{willReadFrequently:true});
  c.drawImage(sheet,...rect,0,0,w,h);
  const im=c.getImageData(0,0,w,h),p=im.data;
  const blue=outfit===blueVariant;
  const face=blue?headAnchor(p,w,h):null;
  const fabric=new Uint8ClampedArray(w*h),rows=Array.from({length:h},()=>[]);
  let top=h,bottom=0;
  for(let i=0;i<fabric.length;i++){
   const at=i*4,r=p[at],g=p[at+1],b=p[at+2],alpha=p[at+3];
   if(alpha<32||b<55||b-r<20||b-g<13||b<r*1.25)continue;
   const y=Math.floor(i/w),x=i%w;
   const luminance=r*.22+g*.63+b*.15;
   const satin=Math.min(92,Math.round(7+luminance*.61));
   // Suppress the uniform's saturated blue while keeping the folds and light.
   p[at]=satin;p[at+1]=satin+1;p[at+2]=satin+7;
   fabric[i]=alpha;
   if(alpha>140){rows[y].push(x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  }
  if(blue)tintHair(p,w,h,face,fabric);
  c.putImageData(im,0,0);
  if(bottom-top>14){
   const edge=canvas(w,h),e=edge.getContext('2d'),mask=e.createImageData(w,h);
   for(let i=0;i<fabric.length;i++)mask.data[i*4+3]=fabric[i];
   e.putImageData(mask,0,0);
   e.globalCompositeOperation='source-in';
   const length=bottom-top;
   for(const [part,size,vertical] of [[.34,.34,.05],[.79,.40,-.11]]){
    const y=Math.round(top+length*part);
    const cluster=rows.slice(Math.max(0,y-6),y+7).flat().sort((a,b)=>a-b);
    if(!cluster.length)continue;
    const x=cluster[Math.floor(cluster.length*.50)];
    const width=Math.max(15,Math.min(w*.56,length*size));
    const height=width*embroidery.height/embroidery.width;
    e.save();e.translate(x,y);e.rotate(vertical);
    e.drawImage(embroidery,-width*.52,-height*.52,width,height);
    e.restore();
   }
   c.drawImage(edge,0,0);
  }
  artCache.set(cacheKey,tile);
  // One cached tile per recently displayed pose bounds memory after long play.
  if(artCache.size>192)artCache.delete(artCache.keys().next().value);
  return tile;
 }

 root.ReinaPheasant432={ready,variant,blueVariant,home,tint,supports,
  get available(){return supports(variant);},
  portrait(c,x,y,size,outfit=variant){
   if(!supports(outfit))return false;
   c.drawImage(outfit===blueVariant?bluePortrait:portrait,x,y,size,size);
   return true;
  }};

})(globalThis);
