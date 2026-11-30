(function(root){
 'use strict';
 const H=root.Stadium237,P=root.StagePanels;
 const width=1440,height=540,blend=54,fieldOffset=4000;
 const rooms=[
  ['tailgate','tailgate*','parking'],['tickets'],['concourse','concourse-east*','concourse-east'],
  ['cabin'],['vip'],['facilities','team-exit'],['lockers*','lockers'],
  ['field-west','field-middle','field-middle*','field-middle','endzone']
 ];
 const names=[...new Set(rooms.flat().map(name=>name.replace('*','')))];
 const widths=Object.fromEntries(names.map(name=>[name,width]));
 const {art,ready}=P.load('assets/stadium-rebuild/',names,{suffix:'-rhinos',extension:'avif',widths});
 const plans=rooms.map((names,k)=>{
  const {start,end}=H.levels[k];
  if(k===0){const facadeX=end-140-.681*width,tiles=[];for(let x=start;x<facadeX;x+=width)tiles.push({name:'tailgate',x,width});tiles.push({name:'parking',x:facadeX,width});return P.solid(tiles);}
  return P.solid(P.layout(start,end,(i)=>({name:names[Math.min(i,names.length-1)].replace('*','')}),{width,blend:0}));
 });
 const glazing=Object.fromEntries(Object.entries({"vip":[[80,73,332,132],[471,73,345,132]]}).map(([name,rects])=>[name,rects.map(r=>r.map(n=>n*1.5))]));
 const glassCuts={"vip":[[75,110,57,91]]};
 const protectedGlass=new WeakSet();
 function glassMask(image,rects,name){const mask=P.glazingMask(image,rects,width);if(!mask||protectedGlass.has(image))return mask;const c=mask.image.getContext("2d"),sx=image.naturalWidth/width,sy=image.naturalHeight/540;c.clearRect(0,0,mask.image.width,mask.image.height);c.drawImage(image,mask.x*sx,mask.y*sy,mask.image.width,mask.image.height,0,0,mask.image.width,mask.image.height);const pixels=c.getImageData(0,0,mask.image.width,mask.image.height);for(let i=0;i<pixels.data.length;i+=4){const r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2],light=r*.2126+g*.7152+b*.0722,warm=r>g*1.18&&g>b*1.15;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;pixels.data[i+3]=light>30&&!warm?255:0;}c.putImageData(pixels,0,0);for(const[x,y,w,h]of glassCuts[name]||[])c.clearRect((x*1.5-mask.x)*sx,(y*1.5-mask.y)*sy,w*1.5*sx,h*1.5*sy);protectedGlass.add(image);return mask;}
 const arrivals={
  0:[[H.levels[0].end-140,'PRIME CITY RHINOS / STADIUM ENTRANCE',171,290]],
  1:[[725,'TICKET GATES',172,180]],
  2:[[130,'ELEVATOR',153,155]],
  4:[[H.levels[4].end-130,'FIELD ACCESS',177,150]],
  5:[[H.levels[5].end-130,'LOCKER ROOMS',183,160]],
  6:[[H.levels[6].end-250,'PLAYERS TUNNEL',159,165]]
 };

 function plate(c,x,y,w,label,lit=false){
  c.fillStyle='#0f1f2bee';c.fillRect(x-w/2,y,w,24);
  c.strokeStyle=lit?'#e7c287':'#63839c';c.strokeRect(x-w/2+.5,y+.5,w-1,23);
  c.fillStyle=lit?'#ffe2a5':'#e9f1f8';
  c.textAlign='center';c.font='bold 11px monospace';c.fillText(label,x,y+16,w-12);
 }

 function slidingDoor(c,image,[sx,sy,sw,sh],[x,y,w,h],outlook,opening){
  if(opening<=0)return;
  const iw=image.naturalWidth,ih=image.naturalHeight,half=w/2;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(outlook)c.drawImage(outlook,0,0,outlook.naturalWidth*.48,outlook.naturalHeight,x,y,w,h);
  c.fillStyle=outlook?'#13222b65':'#142027';c.fillRect(x,y,w,h);
  for(let side=0;side<2;side++)c.drawImage(image,(sx+side*sw/2)*iw,sy*ih,sw*iw/2,sh*ih,
   x+half*(side+(side?1:-1)*opening),y,half,h);
  c.restore();
 }

 function cabin(c,g){
  const image=art.cabin,sourceWidth=image.naturalWidth,sourceHeight=image.naturalHeight;
  const crop=2/3,margin=(1-crop)/2;
  c.drawImage(image,margin*sourceWidth,0,crop*sourceWidth,sourceHeight,0,0,960,540);
  const e=g.stadium237.elevator240||{selected:4,phase:'select'},progress=e.progress??0;
  const opening=e.phase==='select'?1:e.phase==='closing'?1-progress:e.phase==='arrival'?progress:0;
  const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if(opening>0&&(!reduced||e.phase==='select')){
   const door=[.333,.173,.333,.628],x=(door[0]-margin)*960/crop,y=door[1]*540;
   const outlook=art[e.phase==='arrival'?(e.selected===4?'vip':'facilities'):'concourse'];
   slidingDoor(c,image,door,[x,y,door[2]*960/crop,door[3]*540],outlook,opening);
  }
  const x=793,y=210,w=132;
  plate(c,x,y,w,e.selected===4?'2 / VIP SUITES':'B1 / TEAM');
  plate(c,x,y+34,w,'↑  VIP SUITES',e.selected===4);
  plate(c,x,y+64,w,'↓  TEAM FACILITIES',e.selected===5);
  plate(c,x,y+102,w,e.phase==='select'?'ATTACK TO CONFIRM':e.phase.toUpperCase(),true);
 }

 function architecture(c,g,k){
  const tr=g.transition;
  if(k===2&&tr?.stadium237&&['boarding','out'].includes(tr.phase)){
   const box=[.039,.405,.107,.386],span=plans[2][0].width;
   const opening=tr.phase==='boarding'?Math.min(1,tr.t/.55):1-Math.min(1,tr.t/.5);
   slidingDoor(c,art.concourse,box,[box[0]*span-g.camera,box[1]*height,box[2]*span,box[3]*height],art.cabin,opening);
  }
  if(k===5){
   const image=art.facilities,source=[.498,.31,.165,.464];
   const box=source.map((n,i)=>n*(i%2?image.naturalHeight:image.naturalWidth));
   for(const wx of [420,1100,1874]){
    const x=wx-g.camera-66;
    if(x+132<0||x>=960)continue;
    c.fillStyle='#222b30';c.fillRect(x-3,220,138,212);
    c.drawImage(image,...box,x,223,132,209);
    if(g.enemies.some(e=>e.stadiumDoor237&&e.entry?.fromX===wx))slidingDoor(c,image,source,[x,223,132,209],null,.7);
   }
  }
  const routes=arrivals[k]??[];
  for(const [wx,text,y,w] of routes){
   const x=wx-g.camera;
   if(x+w/2<0||x-w/2>=960)continue;
   plate(c,x,y,w,text,g.zoneClear);
  }
 }

 function scene(c,g){
  if(!H.active(g))return false;
  const k=H.section(g);
  if(k===3){
   if(!art.cabin.naturalWidth)return false;
   c.save();c.imageSmoothingEnabled=true;
   cabin(c,g);
   c.restore();
   return true;
  }
  if(!P.draw(c,plans[k===8?7:k],art,g.camera+(k===8?fieldOffset:0)))return false;
  if(k>0&&k<7)P.floorStrip(c,plans[k],art,g.camera,432);
  c.save();architecture(c,g,k);c.restore();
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

 root.StadiumRebuild={ready,scene,windows,layout:k=>plans[k===8?7:k],fieldOffset,arrivals};
})(globalThis);
