(function(root){
 'use strict';
 const H=root.Hydro243,P=root.StagePanels;
 const width=1440,height=540,blend=54;
 const scenes=[
  ['turbines','turbine-exit'],
  ['control','control-exit'],
  ['gallery','lift'],
  ['dam-east','dam-west']
 ];
 const names=scenes.flat();
 const widths=Object.fromEntries(names.map(name=>[name,width]));
 const {art,ready}=P.load('assets/hydro-rebuild/',names,{suffix:'-hydro',extension:'avif',widths});
 const doorCenters=[.915,.930,.844];
 const plans=H.levels.map(({start,end},k)=>{
  if(k===3)return P.solid(P.layout(start,end,i=>({name:scenes[k][i%2]}),{width,blend:0}));
  // Preserve the authored doorway at the existing native interaction socket.
  const last=H.door(null,k).x-doorCenters[k]*width,tiles=[];
  for(let x=start;x<last;x+=width)tiles.push({name:scenes[k][0],x,width});
  tiles.push({name:scenes[k][1],x:last,width});return P.solid(tiles);
 });
 const captions=['OPERATIONS CONTROL','PRESSURE GALLERY','DAM CREST ELEVATOR'];
 const signHeights=[209,150,88];
 // Pane bounds are measured from each 480 × 180 composition, between the structural mullions.
 const glazing=Object.fromEntries(Object.entries({"turbines":[[115,62,194,100],[375,62,205,100],[642,62,200,101],[114,0,194,28],[375,0,205,28],[642,0,200,28]],"turbine-exit":[[290,82,132,174],[476,82,126,174],[651,82,115,174],[290,0,132,39],[476,0,126,39],[651,0,115,39]],"control":[[0,62,81,83],[146,62,667,140],[879,62,81,83]],"control-exit":[[276,52,490,156]]}).map(([name,rects])=>[name,rects.map(r=>r.map(n=>n*1.5))]));
 const glassCuts={"control":[[300,190,353,12]],"control-exit":[[402,177,245,31]]};
 const protectedGlass=new WeakSet();
 function glassMask(image,rects,name){const mask=P.glazingMask(image,rects,width);if(!mask||protectedGlass.has(image))return mask;const c=mask.image.getContext("2d"),sx=image.naturalWidth/width,sy=image.naturalHeight/540;c.clearRect(0,0,mask.image.width,mask.image.height);c.drawImage(image,mask.x*sx,mask.y*sy,mask.image.width,mask.image.height,0,0,mask.image.width,mask.image.height);const pixels=c.getImageData(0,0,mask.image.width,mask.image.height);for(let i=0;i<pixels.data.length;i+=4){const r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2],light=r*.2126+g*.7152+b*.0722,warm=r>g*1.18&&g>b*1.15;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;pixels.data[i+3]=light>30&&!warm?255:0;}c.putImageData(pixels,0,0);for(const[x,y,w,h]of glassCuts[name]||[])c.clearRect((x*1.5-mask.x)*sx,(y*1.5-mask.y)*sy,w*1.5*sx,h*1.5*sy);protectedGlass.add(image);return mask;}


 function label(c,x,y,w,message,active){
  c.fillStyle='#162127ed';c.fillRect(x-w/2,y,w,24);
  c.strokeStyle=active?'#e8c183':'#656d6d';c.strokeRect(x-w/2+.5,y+.5,w-1,23);
  c.fillStyle=active?'#ffdfa4':'#e2ddd0';c.font='bold 11px monospace';c.textAlign='center';
  c.fillText(message,x,y+16,w-12);
 }

 function doorSign(c,g,k){
  const anchor=H.door(g);
  if(!anchor)return;
  const x=anchor.x-g.camera,open=g.zoneClear;
  if(x< -180||x>1140)return;
  label(c,x,signHeights[k],175,captions[k],open);
  c.fillStyle='#303638';c.fillRect(x+66,393,14,21);
  c.fillStyle=open?'#91cbae':'#d8a269';c.fillRect(x+71,397,4,7);
 }

 function scene(c,g){
  if(!H.active(g))return false;
  const k=H.section(g);
  if(!P.draw(c,plans[k],art,g.camera))return false;
  if(k<3)P.floorStrip(c,plans[k],art,g.camera,432);
  c.save();doorSign(c,g,k);c.restore();
  return true;
 }

 function windows(g){
  const plan=plans[H.section(g)]??[],panes=[],stencils=[];
  for(const tile of plan){const rects=glazing[tile.name]??[];if(!rects.length)continue;const right=tile.x+tile.visibleWidth;
   for(const[x,y,w,h]of rects){const left=Math.max(tile.x,tile.x+x),edge=Math.min(right,tile.x+x+w);if(edge>left)panes.push([left,y,edge-left,h]);}
   const mask=glassMask(art[tile.name],rects,tile.name);if(mask)stencils.push({...mask,x:tile.x+mask.x,clipLeft:tile.x,clipRight:right});
  }
  return {origin:0,sourceWidth:1,worldWidth:1,rowHeight:height,worldHeight:height,dayTint:.16,batchPrecipitation:true,panes,stencils};
 }

 const liftCrop=[.56,.045,.44,.91],liftDoors=[.747,.287,.198,.504];
 function liftOpening(c,image,phase,progress){
  const opening=phase==='closing'?1-progress:phase==='arrival'?progress:0;
  if(opening<=0||root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  const [left,top,span,tall]=liftDoors,w=image.naturalWidth,h=image.naturalHeight;
  const x=(left-liftCrop[0])*960/liftCrop[2],y=(top-liftCrop[1])*540/liftCrop[3];
  const panel=span*480/liftCrop[2],openingHeight=tall*540/liftCrop[3];
  const outlook=art[phase==='arrival'?'dam-east':'gallery'];
  c.save();c.beginPath();c.rect(x,y,2*panel,openingHeight);c.clip();
  c.drawImage(outlook,x,y,2*panel,openingHeight);
  c.fillStyle=phase==='arrival'?'#111b2250':'#080e16a3';c.fillRect(x,y,2*panel,openingHeight);
  c.drawImage(image,left*w,top*h,span*w/2,tall*h,x-panel*opening,y,panel,openingHeight);
  c.drawImage(image,(left+span/2)*w,top*h,span*w/2,tall*h,x+panel*(1+opening),y,panel,openingHeight);
  c.restore();
 }

 function ride(c,g){
  const tr=g.transition;
  if(!tr?.hydro243||!['closing','ride','arrival'].includes(tr.phase))return false;
  const image=art.lift,w=image.naturalWidth,h=image.naturalHeight;
  if(!w)return false;
  c.save();c.imageSmoothingEnabled=true;
  const [left,top,span,tall]=liftCrop;
  c.drawImage(image,w*left,h*top,w*span,h*tall,0,0,960,540);
  const phase=tr.phase,elapsed=g.hydro243.elevator?.progress??0;
  liftOpening(c,image,phase,elapsed);
  const shade=c.createLinearGradient(0,0,0,540);
  shade.addColorStop(0,'#081119e2');
  shade.addColorStop(.50,'#101b2255');
  shade.addColorStop(1,'#081119de');
  c.fillStyle=shade;c.fillRect(0,0,960,540);
  label(c,480,90,342,'HYDROELECTRIC POWER STATION',false);
  label(c,480,130,292,phase==='closing'?'FREIGHT ELEVATOR · CLOSING':phase==='ride'?'ASCENDING TO DAM CREST':'DAM CREST · ARRIVED',true);
  const progress=phase==='ride'?elapsed:phase==='arrival'?1:0;
  c.fillStyle='#121a1d';c.fillRect(350,480,260,8);
  c.fillStyle='#e4bb77';c.fillRect(350,482,260*progress,4);
  c.restore();
  return true;
 }

 function paintedDoorX(k){
  const tile=plans[k].at(-1);
  return doorCenters[k]==null?null:tile.x+tile.width*doorCenters[k];
 }
 root.HydroRebuild={ready,scene,windows,ride,paintedDoorX,layout:k=>plans[k]};
})(globalThis);
