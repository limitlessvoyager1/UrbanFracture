(function(root){
 'use strict';
 const H=root.Airport309,P=root.StagePanels,S=root.PolishedSprites,D=root.Style310Data,jet=root.PrivateJetView429;
 const panelWidth=1440,panelHeight=540,blend=54;
 const rooms={
  departures:['curb-road','departures*','departures'],
  'check-in':['check-in','terminal-gallery','check-in*'],
  escalator:['terminal-gallery','escalator'],
  'bus-stand':['airfield','bus-stand'],
  bus:['bus','bus*'],
  connector:['bus-stand*','connector'],
  security:['security*','security'],
  concourse:['concourse*','terminal-gallery','concourse'],
  runway:['airfield','airfield*','runway'],
  customs:['customs*','customs'],
  baggage:['baggage*','baggage'],
  arrivals:['curb-road*','arrivals*','arrivals'],
  limousine:['curb-road','limousine']
 };
 const names=[...new Set(Object.values(rooms).flat().map(name=>name.replace('*','')))];
 const widths=Object.fromEntries(names.map(name=>[name,panelWidth]));
 const {art,ready:architectureReady}=P.load('assets/airport-rebuild/',names,{suffix:'-airport',extension:'avif',widths});
 const plans=H.levels.map(({key,start,end})=>{
  // Keep the painted escalator under the original x=1440 up input. The corridor remains to its right.
  if(key==='escalator')return [
   {name:'terminal-gallery',x:0,width:1440,visibleWidth:786,overlap:0},
   {name:'escalator',x:786,width:1440,visibleWidth:end-786,overlap:0}
  ];
  const sequence=rooms[key];
  if(!sequence)return null;
  const width=panelWidth;
  return P.solid(P.layout(start,end,i=>({name:sequence[Math.min(i,sequence.length-1)].replace('*','')}),{width,blend,clipCovered:true}));
 });

 function loadSprite(path){
  return new Promise((resolve,reject)=>{
   const im=new Image();
   im.environmentSprite161=true;
   im.onload=()=>resolve(im);
   im.onerror=()=>reject(Error('Airport sprite atlas missing: '+path));
   im.src=path;
  });
 }
 let travelers,vehicles;
 const ready=Promise.all([architectureReady,jet?.ready,
  loadSprite(D.travelers.src).then(im=>travelers=im),
  loadSprite(D.traffic.src).then(im=>vehicles=im)
 ]);
 S.ready=Promise.all([S.ready,ready]);

 // Annotated glass rectangles in the native panel coordinates, with mullions omitted.
 const glass={
  'check-in':[[228,8,87,116],[319,8,87,121],[410,8,86,124],[500,8,82,105],
   [807,8,84,111],[896,8,88,123],[988,8,88,121],[1080,8,86,117]],
  'terminal-gallery':[[326,145,115,205],[445,145,111,205],[561,145,92,205],
   [748,145,125,205],[877,145,120,205],[1002,145,111,205],[1117,145,132,205]],
  concourse:[[19,79,53,86],[80,80,75,84],[160,88,73,76],[303,76,115,91],[425,76,136,91],
   [720,75,116,94],[845,75,128,94],[985,76,159,90],[1210,85,105,80],[1322,86,107,80]],
  bus:[[57,121,233,152],[325,121,290,152],[792,121,279,152],[1092,121,286,152]]
 };
 function panes(g){
  const result=[];
  for(const tile of plans[H.section(g)]??[])for(const[x,y,w,h]of glass[tile.name]??[]){const a=Math.max(tile.x,tile.x+x),b=Math.min(tile.x+tile.visibleWidth,tile.x+x+w);if(b>a)result.push([a,y,b-a,h]);}
  return result;
 }
 function windows(g){
  return {origin:0,sourceWidth:1,worldWidth:1,rowHeight:panelHeight,worldHeight:panelHeight,dayTint:.18,panes:panes(g)};
 }
 function busTravel(g){
  const {enteredAt,arrivalAt}=g.airport309;
  const braking=Math.min(2,Math.max(0,g.time-arrivalAt));
  return (arrivalAt==null?g.time-enteredAt:arrivalAt-enteredAt+braking-braking*braking/4)*78;
 }
 function busLandscape(c,g){
  const im=art.airfield;
  const distance=busTravel(g);
  const width=543;
  for(const [wx,y,w,h] of panes(g)){
   const x=wx-g.camera;
   if(x+w<0||x>960)continue;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   const start=x-((wx+distance)%width+width)%width;
   for(let at=start;at<x+w;at+=width)c.drawImage(im,0,35,im.naturalWidth,im.naturalHeight*.54,at,y,width,h);
   c.fillStyle='rgba(26,42,56,.30)';c.fillRect(x,y,w,h);
   c.restore();
  }
 }

 function people(c,g,k){
  if(!travelers||[3,4,5,8,12].includes(k))return;
  const d=H.levels[k],sole=d.outdoor?399:420,scale=D.travelers.scale*.86;
  for(const [i,fr] of D.travelers.frames.entries()){
   const x=235+i*(d.end-610)/8-g.camera;
   if(x<-90||x>1050)continue;
   c.save();c.translate(x,sole);if(i%2)c.scale(-1,1);
   c.drawImage(travelers,...fr.rect,-fr.ax*scale,-fr.ay*scale,fr.rect[2]*scale,fr.rect[3]*scale);
   c.restore();
  }
 }
 function drawVehicle(c,index,x,sole,width,distance){
  const rect=D.traffic.frames[index].rect,wheels=D.traffic.wheels332[index];
  const scale=width/rect[2],bottom=Math.max(...wheels.map(([,y,r])=>y+r)),left=x-width/2;
  const top=sole-(bottom-rect[1])*scale;
  c.drawImage(vehicles,...rect,left,top,width,rect[3]*scale);
  for(const [sx,sy,r] of wheels){
   const radius=r*scale,cx=left+(sx-rect[0])*scale,cy=top+(sy-rect[1])*scale;
   c.save();c.translate(cx,cy);c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.clip();
   c.rotate(distance/radius);
   c.drawImage(vehicles,sx-r,sy-r,r*2,r*2,-radius,-radius,radius*2,radius*2);
   c.restore();
  }
 }
 function traffic(c,g,k){
  if(!vehicles)return;
  const end=H.levels[k].end;
  if(k===3){
   const x=H.exits(k)[0].x-g.camera-280;
   if(x>-360&&x<1320)drawVehicle(c,2,x,420,625,0);
  }
  if(k!==0&&k!==11)return;
  const distance=g.time*185;
  for(let i=0;i<4;i++){
   const index=[0,1,2,0][i],x=(distance+i*1100)%(end+1700)-700-g.camera;
   if(x>-400&&x<1360)drawVehicle(c,index,x,442,index===2?715:405,distance);
  }
 }

 function sign(c,x,y,w,label,active=false){
  c.fillStyle='#10191ee8';c.fillRect(x-w/2,y,w,25);
  c.strokeStyle=active?'#e2bd72':'#5f686b';c.strokeRect(x-w/2+.5,y+.5,w-1,24);
  c.fillStyle=active?'#ffe2a4':'#e1ded0';c.font='bold 12px monospace';c.textAlign='center';
  c.fillText(label,x,y+17,w-18);
 }
 function flightBoard(c,x,y){
  c.fillStyle='#111b22ee';c.fillRect(x-142,y,284,83);
  c.strokeStyle='#87949b';c.strokeRect(x-141.5,y+.5,283,82);
  c.fillStyle='#f0ca7e';c.font='bold 11px monospace';c.textAlign='left';
  c.fillText('DEPARTURES                  GATE',x-127,y+19);
  c.font='10px monospace';
  for(const [i,line] of ['AR204  NORTHHAVEN           B12','MH816  SOLARA BAY           C08','VA372  WESTREACH            D21'].entries()){
   c.fillStyle=i===1?'#a6d0bd':'#dae3e7';c.fillText(line,x-127,y+37+i*15);
  }
 }
 const headings=['PRIME CITY INTERNATIONAL / DEPARTURES','DEPARTURES / CHECK-IN','TERMINAL CONNECTIONS',
  'AIRSIDE GATE SHUTTLE','GATE TRANSFER','SATELLITE TERMINAL','SECURITY CHECKPOINT',
  'DEPARTURE GATES','PRIVATE AIRCRAFT APRON','IMMIGRATION & CUSTOMS','BAGGAGE RECLAIM',
  'ARRIVALS / GROUND TRANSPORT','EXECUTIVE PICKUP'];
 function wayfinding(c,g,k){
  const active=new Set(H.portals(g).map(q=>q.to));
  if(g.camera<700){
   const x=405-g.camera,curb=k===0||k===11;
   if(curb){
    c.fillStyle='#3b3d3e';
    c.fillRect(x-146,235,3,18);c.fillRect(x+143,235,3,18);
   }
   sign(c,x,curb?248:99,332,headings[k]);
  }
  if(k===1)for(const tile of plans[k]){
   if(tile.name!=='check-in')continue;
   for(const anchor of [420,1020]){
    const offset=tile.mirror?panelWidth-anchor:anchor;
    const x=tile.x+offset*tile.width/panelWidth-g.camera;
    if(x>-145&&x<1105)flightBoard(c,x,153);
   }
  }
  for(const q of H.exits(k)){
   const x=q.x-g.camera;
   if(x<-155||x>1115)continue;
   const arrow=q.direction==='up'?'↑':'→';
   const label=q.name+' '+arrow;
   sign(c,x,k===2?224:180,Math.max(154,label.length*7.4+22),label,active.has(q.to));
   if(active.has(q.to)){
    c.save();
    c.fillStyle='#ffe2a4';c.shadowColor='#171b1fee';c.shadowBlur=4;
    c.font='bold 22px monospace';c.textAlign='center';c.fillText('GO '+arrow,x,402);
    c.restore();
   }
  }
 }
 function scene(c,g){
  if(!H.active(g))return false;
  const k=H.section(g);
  if(k===H.jet)return jet?.scene(c,g)??false;
  if(!P.draw(c,plans[k],art,g.camera))return false;
  if(!H.levels[k].outdoor)P.floorStrip(c,plans[k],art,g.camera,430);
  c.save();c.imageSmoothingEnabled=true;
  if(k===4)busLandscape(c,g);
  people(c,g,k);traffic(c,g,k);wayfinding(c,g,k);
  c.restore();
  return true;
 }

 root.AirportRebuild={ready,scene,windows,busTravel,layout:k=>k===H.jet?jet?.layout:plans[k]};
})(globalThis);
