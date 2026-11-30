(function(root){
 'use strict';
 const defaultWidth=1120,height=540,fades=new Map();

 function layout(start,end,choose,{blend=116,clipCovered=false,width=defaultWidth}={}){
  const length=end-start;
  const count=1+Math.max(0,Math.ceil((length-width)/(width-blend)));
  const step=count>1?(length-width)/(count-1):0;
  return Array.from({length:count},(_,i)=>({
   ...choose(i,count),width,x:start+i*step,overlap:i?Math.min(blend,width-step):0,
   visibleWidth:clipCovered&&i<count-1?Math.min(width,step+blend):width
  }));
 }

 function load(directory,names,{scenery=true,suffix='',extension='webp',widths={}}={}){
  const art={};
  const ready=Promise.all(names.map(name=>new Promise((resolve,reject)=>{
   const image=art[name]=new Image();
   image.environmentScenery156=scenery;
   image.environmentSprite161=!scenery;
   image.onload=()=>{
    const w=image.naturalWidth,h=image.naturalHeight,width=widths[name]??defaultWidth;
    if(w<width||h<height||w*height!==h*width)reject(Error('Invalid stage art dimensions: '+name));
    else resolve(true);
   };
   image.onerror=()=>reject(Error('Stage artwork missing: '+name));
   image.src=directory+name+suffix+'.'+extension;
  })));
  return {art,ready};
 }
 function layerFor(image,amount,mirror,width){
  const key=image.src+'#'+amount+'#'+mirror+'#'+width;
  if(fades.has(key))return fades.get(key);
  const layer=document.createElement('canvas');
  layer.width=image.naturalWidth;layer.height=image.naturalHeight;
  layer.environmentSource156=image.src+(mirror?(image.src.includes('?')?'&mirror156':'?mirror156'):'');
  layer.environmentScenery156=image.environmentScenery156;
  layer.environmentSprite161=image.environmentSprite161;
  const pen=layer.getContext('2d');
  if(mirror){pen.translate(layer.width,0);pen.scale(-1,1);}
  pen.drawImage(image,0,0);
  pen.setTransform(1,0,0,1,0,0);
  if(amount){
   const fade=pen.createLinearGradient(0,0,amount/width*layer.width,0);
   fade.addColorStop(0,'transparent');fade.addColorStop(1,'white');
   pen.globalCompositeOperation='destination-in';
   pen.fillStyle=fade;pen.fillRect(0,0,layer.width,layer.height);
  }
  fades.set(key,layer);
  return layer;
 }

 const floorStrips445=new WeakMap();
 function solid(plan){return plan.map((tile,i)=>({...tile,overlap:0,visibleWidth:(plan[i+1]?.x??tile.x+tile.width)-tile.x}));}
 function floorStrip(c,plan,art,camera,y=432){
  const source=art[plan[0]?.name];if(!source?.naturalWidth)return;
  let strip=floorStrips445.get(source);if(!strip){const scale=540/source.naturalHeight;strip=document.createElement('canvas');strip.width=Math.round(source.naturalWidth*scale);strip.height=540-y;strip.environmentScenery156=false;strip.environmentSprite161=true;strip.getContext('2d').drawImage(source,0,y/scale,source.naturalWidth,(540-y)/scale,0,0,strip.width,strip.height);floorStrips445.set(source,strip);}
  const first=Math.floor((camera-plan[0].x)/strip.width);c.save();c.beginPath();c.rect(0,y,960,540-y);c.clip();for(let i=first;i<=first+Math.ceil(960/strip.width);i++){const x=Math.round(plan[0].x+i*strip.width-camera);c.save();if(i%2){c.translate(x+strip.width,y);c.scale(-1,1);c.drawImage(strip,0,0);}else c.drawImage(strip,x,y);c.restore();}c.restore();
 }
 function draw(c,plan,art,camera){
  if(!plan||plan.some(tile=>!art[tile.name]?.naturalWidth))return false;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const tile of plan){
   const width=tile.width??defaultWidth,x=Math.round(tile.x-camera);
   if(x+width<=0||x>=960)continue;
   const source=art[tile.name];
   const image=tile.overlap||tile.mirror?layerFor(source,tile.overlap,tile.mirror,tile.featherWidth??width):source;
   if(tile.visibleWidth<width){
    c.save();c.beginPath();c.rect(x,0,Math.ceil(tile.visibleWidth),height);c.clip();
    c.drawImage(image,x,0,width,height);c.restore();
   }else c.drawImage(image,x,0,width,height);
  }
  c.restore();
  return true;
 }
 // Source-registered glazing: clip to retained tile ownership and subtract
 // opaque frames/furnishings before applying the shared environment pass.
 function windows(plan,authored){
  const clip=(poly,axis,edge,greater)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],A=greater?a[axis]>=edge:a[axis]<=edge,B=greater?b[axis]>=edge:b[axis]<=edge;if(A)out.push(a);if(A!==B){const t=(edge-a[axis])/(b[axis]-a[axis]);out.push(a.map((v,j)=>v+(b[j]-v)*t));}}return out;};
  const box=(p,x,y,w,h)=>clip(clip(clip(clip(p,0,x,true),0,x+w,false),1,y,true),1,y+h,false);
  const cut=(p,a,b,inside)=>{const value=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),out=[];for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],da=value(A),db=value(B),yes=inside?da>=0:da<=0,next=inside?db>=0:db<=0;if(yes)out.push(A);if(yes!==next){const t=da/(da-db);out.push(A.map((v,j)=>v+(B[j]-v)*t));}}return out;};
  const subtract=(p,r)=>{let hole=r;if(!Array.isArray(r[0])){const[x,y,w,h]=r;hole=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];}const out=[];for(let i=0;i<hole.length&&p.length>=3;i++){const a=hole[i],b=hole[(i+1)%hole.length],q=cut(p,a,b,false);if(q.length>=3)out.push(q);p=cut(p,a,b,true);}return out;};
  const panes=[];
  for(const [i,tile]of plan.entries()){
   const def=authored[tile.name];if(!def)continue;
   for(const source of def.panes){let polys=[source];for(const r of def.exclude||[])polys=polys.flatMap(p=>subtract(p,r));
    for(let p of polys){p=p.map(([x,y])=>[tile.x+x,y]);p=box(p,tile.x,0,(plan[i+1]?plan[i+1].x-8:tile.x+tile.width)-tile.x,540);if(p.length<3)continue;const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;if(w>.1&&h>.1)panes.push([x,y,w,h,p.map(([X,Y])=>[X-x,Y-y])]);}
   }
  }
  return {origin:0,sourceWidth:960,worldWidth:960,rowHeight:540,worldHeight:540,batchPrecipitation:true,panes};
 }
 // Join textures are narrow crops, not complete panoramas. Project authored
 // sky/vegetation coordinates into each crop before environment preparation.
 function repairProfiles(joins,plans,directory,suffix,images){
  const S=root.Scenery230;if(!S)return;
  const at=(p,u)=>{const a=p?.skyline;if(!a)return p?.skyLimit||0;u=Math.max(0,Math.min(1,u));for(let i=1;i<a.length;i++)if(u<=a[i][0]){const v=(u-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+(a[i][1]-a[i-1][1])*v;}return a[a.length-1][1];};
  for(const[k,group]of joins.entries())for(const tile of group){
   const key=tile.name+'.webp';images[tile.name].environmentSource156='assets/district-joins443/'+key;
   if(S.recipes[key])continue;const plan=plans[k],index=plan.findIndex(q=>Math.abs(q.x-8-tile.x)<.01),pair=[plan[index-1],plan[index]],profiles=pair.map(q=>S.recipe(directory+q.name+suffix)||{}),cuts=new Set([0,1]);
   for(let i=1;i<33;i++)cuts.add(i/32);for(const[q,p]of pair.map((q,i)=>[q,profiles[i]]))for(const[x]of p.skyline||[]){const u=(q.x+x*q.width-tile.x)/tile.width;if(u>0&&u<1)cuts.add(u);}
   const boundary=(pair[1].x-tile.x)/tile.width;if(boundary>0&&boundary<1){cuts.add(boundary);cuts.add(Math.max(0,boundary-.000001));}
   const skyline=[...cuts].sort((a,b)=>a-b).map(u=>{const world=tile.x+u*tile.width,i=world<pair[1].x?0:1;return[u,at(profiles[i],(world-pair[i].x)/pair[i].width)];});
   const zones=field=>pair.flatMap((q,i)=>(profiles[i][field]||[]).flatMap(([x,y,w,h])=>{const a=Math.max(tile.x,q.x+x*q.width),b=Math.min(tile.x+tile.width,q.x+(x+w)*q.width);return b>a?[[(a-tile.x)/tile.width,y,(b-a)/tile.width,h]]:[];}));
   S.recipes[key]={skyLimit:Math.max(...skyline.map(q=>q[1])),skyline,clipSky:true,skyFeather:.025,continuousSky:profiles.every(p=>p.continuousSky),softBlue:true,graySky:profiles.some(p=>p.graySky),vegetation:profiles.some(p=>p.vegetation),branches:profiles.some(p=>p.branches),windZones:zones('windZones'),branchZones:zones('branchZones')};
  }
 }


 // Cache only the authored glass bounding strip. Source-dark iron/mullions are
 // excluded from exterior weather; original RGB and all gameplay stay intact.
 const glazingMasks=new WeakMap();
 function glazingMask(image,rects,designWidth,designHeight=540){
  if(!image?.naturalWidth||!rects.length)return null;if(glazingMasks.has(image))return glazingMasks.get(image);
  const left=Math.min(...rects.map(p=>p[0])),top=Math.min(...rects.map(p=>p[1])),right=Math.max(...rects.map(p=>p[0]+p[2])),bottom=Math.max(...rects.map(p=>p[1]+p[3]));
  const sx=image.naturalWidth/designWidth,sy=image.naturalHeight/designHeight,x=Math.floor(left*sx),y=Math.floor(top*sy),w=Math.ceil(right*sx)-x,h=Math.ceil(bottom*sy)-y,mask=document.createElement('canvas');mask.width=w;mask.height=h;
  const c=mask.getContext('2d',{willReadFrequently:true});c.drawImage(image,x,y,w,h,0,0,w,h);const d=c.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const light=d.data[i]*.2126+d.data[i+1]*.7152+d.data[i+2]*.0722;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=Math.round(Math.max(0,Math.min(1,(light-70)/25))*d.data[i+3]);}c.putImageData(d,0,0);
  const result={image:mask,x:x/sx,y:y/sy,width:w/sx,height:h/sy};glazingMasks.set(image,result);return result;
 }
 root.StagePanels={glazingMask,solid,floorStrip,layout,load,draw,windows,repairProfiles};
})(globalThis);
