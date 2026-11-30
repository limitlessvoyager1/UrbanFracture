/* Forest Road scenery and roadside responses to shared environmental conditions. */
(function(root){
 'use strict';
 const F=root.ForestRoad,N=root.NeonCombat;
 const sources={
  entrance:'forest-road/old-growth.webp',
  'abandoned-vehicles':'forest-road/granite-turnout.webp',
  'rockslide-bend':'forest-road/granite-switchback.webp',
  'ranger-station':'forest-road/high-meadow.webp',
  overlook:'forest-road/mountain-overlook.webp',
  'lake-bridge':'forest-road/obsidian-lake.webp',
  'base-approach':'forest-road/old-growth.webp',
  log:'trail-log147.webp',
  pickup:'route74-rebuild/wagon-wreck.webp',
  suv:'route74-rebuild/sedan-wreck.webp',
  traffic:'route74-rebuild/sedan.webp'
 };
 const forestSky=[[0,0],[.43,0],[.49,.15],[.53,.19],[.63,.26],[.65,.13],[.68,0],[1,0]];
 const skyline={
  entrance:forestSky,
  'abandoned-vehicles':[[0,0],[.35,0],[.37,.14],[.44,.29],[.58,.29],[.69,.28],[.74,.10],[.90,.11],[.99,0]],
  'rockslide-bend':[[0,0],[.39,0],[.44,.14],[.53,.24],[.69,.34],[.84,.46],[.91,.26],[.96,.05],[1,.06]],
  'ranger-station':[[0,0],[.09,0],[.12,.21],[.22,.12],[.33,.11],[.44,.12],[.56,.11],[.65,.10],[.79,0],[1,0]],
  overlook:[[0,.13],[.09,.13],[.23,.14],[.39,.19],[.59,.21],[.63,.15],[.71,.23],[.85,.20],[1,.10]],
  'lake-bridge':[[0,.30],[.08,.28],[.16,.32],[.28,.25],[.42,.20],[.52,.19],[.63,.17],[.76,.09],[.87,.06],[1,.11]],
  'base-approach':forestSky
 };
 const recipes=root.Scenery230?.recipes;
 if(recipes)for(const key of Object.keys(F.levels)){
  const bridge=key==='lake-bridge',open=bridge||key==='overlook'||key==='ranger-station';
  recipes['assets/forest-road/'+key]={
   skyLimit:open?.52:.50,skyline:skyline[key],continuousSky:true,
   clipSky:true,skyFeather:.06,skyAlpha:210,
   vegetation:!bridge,branches:!bridge,
   windZones:bridge?[]:open?[[.04,.32,.23,.45],[.72,.28,.24,.48]]:[[0,0,.32,.79],[.66,.03,.34,.73]]
  };
 }
 const art=new Map();
 function image(key){
  if(!art.has(key)){
   const im=new Image();
   if(Object.hasOwn(F.levels,key)){
    im.environmentSource156='assets/forest-road/'+key;
    im.environmentScenery156=true;
   }else im.environmentSprite161=true;
   im.src='assets/'+sources[key];
   art.set(key,im);
  }
  return art.get(key);
 }
 function landscape(c,g,d){
  const img=image(d.key);
  if(!img.naturalWidth)return;
  const height=438,wide=height*img.naturalWidth/img.naturalHeight;
  const width=Math.max(wide,960),actualHeight=width*img.naturalHeight/img.naturalWidth;
  const pan=N.clamp(g.camera/Math.max(1,d.end-960),0,1)*(d.key==='lake-bridge'?.24:1);
  c.drawImage(img,-(width-960)*pan,height-actualHeight,width,actualHeight);
 }
 let asphalt;
 function texture(){
  if(asphalt)return asphalt;
  const tile=document.createElement('canvas');
  tile.width=192;tile.height=128;
  const ctx=tile.getContext('2d');
  let seed=28417;
  for(let i=0;i<9200;i++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const light=seed&1;
   ctx.fillStyle=light?'#d9d6c515':'#14181722';
   ctx.fillRect((seed>>>7)%192,(seed>>>18)%128,1+(seed>>>23)%3,1+(seed>>>21)%2);
  }
  asphalt=tile;
  return asphalt;
 }
 function curve(d,x){
  if(d.key==='lake-bridge'||d.key==='base-approach')return 0;
  const offset=(d.routeStart+310)*.00135;
  return 8*Math.sin(x*.004+offset)+3*Math.sin(x*.0016+offset);
 }
 function pathThrough(c,d,camera,from,to,y,move=true){
  const dir=Math.sign(to-from);
  if(move)c.moveTo(from-camera,y+curve(d,from));
  else c.lineTo(from-camera,y+curve(d,from));
  for(let x=from+dir*24;(to-x)*dir>0;x+=dir*24)c.lineTo(x-camera,y+curve(d,x));
  c.lineTo(to-camera,y+curve(d,to));
 }
 function road(c,g,d){
  const x=g.camera,limit=x+960;
  const bridge=d.key==='lake-bridge';
  c.save();
  c.beginPath();
  pathThrough(c,d,x,x,limit,424);
  pathThrough(c,d,x,limit,x,bridge?535:552,false);
  c.closePath();
  c.clip();
  const stone=c.createLinearGradient(0,412,0,540);
  stone.addColorStop(0,bridge?'#50575a':'#505655');
  stone.addColorStop(.25,'#545a5a');stone.addColorStop(1,'#343a3d');
  c.fillStyle=stone;c.fillRect(0,410,960,130);
  const tile=texture();
  for(let t=Math.floor(x/tile.width)*tile.width;t<limit;t+=tile.width)c.drawImage(tile,t-x,412);
  c.strokeStyle='#e1dbb2';c.lineWidth=1.4;
  c.beginPath();pathThrough(c,d,x,x,limit,428);pathThrough(c,d,x,x,limit,526);c.stroke();
  c.lineWidth=1.8;c.strokeStyle='#d4b15c';
  c.beginPath();
  pathThrough(c,d,x,x,limit,475);pathThrough(c,d,x,x,limit,479);
  c.stroke();
  c.restore();
  if(bridge){
   c.fillStyle='#232a2c';c.fillRect(0,535,960,5);
   c.fillStyle='#9b9d91';c.fillRect(0,535,960,1);
  }
 }
 function bridgeRail(c,g,d,weather){
  if(d.key!=='lake-bridge')return;
  const camera=g.camera;
  c.fillStyle='#222a2d';
  c.fillRect(0,416,960,5);
  c.fillRect(0,406,960,4);
  c.fillStyle='#adb0a6';c.fillRect(0,406,960,1);
  for(let x=Math.floor(camera/86)*86;x<camera+960;x+=86){
   c.fillStyle='#323d41';c.fillRect(x-camera,405,4,21);
   c.fillStyle='#939b94';c.fillRect(x-camera,405,1,19);
  }
  surfaceCoat(c,weather,0,405,960);
 }
 function perimeter(c,g,d){
  if(d.key!=='base-approach')return;
  const end=636-g.camera;
  if(end<=0)return;
  c.save();
  c.beginPath();c.rect(0,354,end,70);c.clip();
  c.strokeStyle='#8c999566';c.lineWidth=1;
  c.beginPath();
  for(let x=-75-g.camera%15;x<end+75;x+=15){
   c.moveTo(x,354);c.lineTo(x+70,424);
   c.moveTo(x,354);c.lineTo(x-70,424);
  }
  c.stroke();c.restore();
  c.strokeStyle='#737f7c';c.lineWidth=2;
  c.beginPath();c.moveTo(0,355);c.lineTo(end,355);c.moveTo(0,423);c.lineTo(end,423);c.stroke();
  c.fillStyle='#51605d';
  for(let x=-g.camera%75;x<=end;x+=75)c.fillRect(x,350,4,78);
 }
 function obstacles(c,g,d,weather){
  for(const o of d.obstacles){
   const [left,top,right,bottom]=o.rect,x=left-g.camera,w=right-left;
   if(x+w<0||x>960)continue;
   c.fillStyle='#1e282c66';
   c.beginPath();c.ellipse(x+w/2,bottom-3,w*.49,6,0,0,Math.PI*2);c.fill();
   if(o.id==='fallen-tree'){
    const log=image('log');
    // Crop the transparent margins of the authored trail log to its bark silhouette.
    if(log.naturalWidth)c.drawImage(log,8,187,2156,361,x,top,w,bottom-top);
    surfaceCoat(c,weather,x+17,top+7,w-38);
   }else{
    const img=image(o.id==='disabled-pickup'?'pickup':o.id==='abandoned-suv'?'suv':'service');
    if(img.naturalWidth){
     const height=w*img.naturalHeight/img.naturalWidth;
     c.drawImage(img,x,bottom-height,w,height);
     surfaceCoat(c,weather,x+w*.34,bottom-height*.93,w*.40);
    }
   }
  }
 }
 function surfaceCoat(c,weather,x,y,width){
  const snow=weather.snowCover||0,ice=weather.iceCover||0;
  if(snow>.02){
   c.strokeStyle='rgba(231,241,247,'+Math.min(.92,snow)+')';
   c.lineWidth=1+snow*4;
   c.beginPath();c.moveTo(x,y+1);c.quadraticCurveTo(x+width*.45,y-2,x+width,y+1);c.stroke();
  }
  if(ice>.035){
   c.strokeStyle='rgba(178,220,237,'+ice*.7+')';
   c.lineWidth=1;
   c.beginPath();c.moveTo(x,y+2);c.lineTo(x+width,y+2);c.stroke();
  }
 }
 function guardrails(c,g,d,weather){
  const y=529;
  for(const [start,end] of d.weatherRails||[]){
   const left=start-g.camera,right=end-g.camera;
   if(right<0||left>960)continue;
   c.fillStyle='#333d3e';
   for(let x=start+18;x<end;x+=90)c.fillRect(x-g.camera,y,5,11);
   c.fillStyle='#414c4d';c.fillRect(left,y,right-left,5);
   c.fillStyle='#858c86';c.fillRect(left,y,right-left,1);
   surfaceCoat(c,weather,left,y-1,right-left);
  }
 }
 function sign(c,text,x,y){
  c.font='bold 12px system-ui, sans-serif';c.textAlign='center';
  const width=c.measureText(text).width+22;
  c.fillStyle='#6c6a55';c.fillRect(x-2,y,4,31);
  c.fillStyle='#26352c';c.fillRect(x-width/2,y-12,width,22);
  c.strokeStyle='#95997b';c.strokeRect(x-width/2,y-12,width,22);
  c.fillStyle='#ffedc3';c.fillText(text,x,y+3);
 }
 function silhouette(c,points,color){
  c.fillStyle=color;c.beginPath();
  for(const [i,[x,y]] of points.entries())i?c.lineTo(x,y):c.moveTo(x,y);
  c.closePath();c.fill();
 }
 function wildlife(c,g,scenery){
  for(const w of scenery){
   const t=w.age??0,[startX,startY]=w.anchor,x=startX-g.camera;
   if(x<-400||x>1360||t>=2.5)continue;
   c.save();
   c.globalAlpha*=Math.min(1,(2.5-t)*2);
   c.translate(x+w.dir*t*(w.kind==='deer'?109:65),startY);
   c.scale(w.dir,1);
   if(w.kind==='birds'){
    c.strokeStyle='#242e2a';c.lineWidth=2;
    for(let i=0;i<4;i++){
     const spread=t*i*12,px=i*13+spread,py=-(i%2)*9-t*(32+i*13);
     const flap=Math.sin(t*19+i)*5;
     c.beginPath();c.moveTo(px-6,py+flap);c.quadraticCurveTo(px-3,py-4,px,py);
     c.quadraticCurveTo(px+3,py-4,px+6,py+flap);c.stroke();
    }
   }else if(w.kind==='squirrel'){
    c.translate(0,-Math.abs(Math.sin(t*21))*4);
    c.fillStyle='#6f5139';c.beginPath();c.ellipse(-7,-6,6,3,-1.05,0,Math.PI*2);c.fill();
    c.fillStyle='#92714c';c.beginPath();c.ellipse(-1,-2,6,3,0,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(4,-4,3,3,-.3,0,Math.PI*2);c.fill();
   }else{
    c.translate(0,-t*10-Math.abs(Math.sin(t*15))*5);
    c.strokeStyle='#4f392a';c.lineWidth=2;
    for(let i=0;i<4;i++){
     const step=Math.sin(t*18+i*1.6)*(w.age===null?0:7),leg=-11+i*6;
     c.beginPath();c.moveTo(leg,-12);c.lineTo(leg+step,-6);c.lineTo(leg+step*.6,0);c.stroke();
    }
    c.fillStyle='#8e6b4e';c.beginPath();c.ellipse(0,-15,15,7,0,0,Math.PI*2);c.fill();
    silhouette(c,[[6,-12],[12,-28],[19,-32],[24,-25],[17,-23],[13,-12]],'#927055');
    silhouette(c,[[14,-27],[13,-38],[19,-32],[23,-36],[21,-29]],'#866548');
    silhouette(c,[[-12,-17],[-19,-21],[-17,-15]],'#cbb19a');
   }
   c.restore();
  }
 }
 function traffic(c,g,d,s){
  if(s?.phase==='warning'){
   const [top,bottom]=d.traffic.collisionBand;
   c.fillStyle='#dd8a3629';c.fillRect(0,top,960,bottom-top);
   c.strokeStyle='#f4a043';c.lineWidth=2;c.setLineDash([14,10]);
   c.strokeRect(-2,top,964,bottom-top);c.setLineDash([]);
   sign(c,'ONCOMING CAR →',180,457);
   return;
  }
  if(s?.phase!=='moving')return;
  const x=s.x-g.camera,w=d.traffic.width,y=s.y;
  const dir=Math.sign(d.traffic.route[1][0]-d.traffic.route[0][0]);
  const nose=dir*w*.45,tail=-dir*w*.43;
  if(x<-w||x>960+w)return;
  const img=image('traffic'),state=g.environment156.effective();
  const night=root.UrbanEnvironmentView156?.lighting(state).night??0;
  const rain=/rain|thunder|sleet/i.test(state.weatherName)?Math.max(.25,state.intensity??0):0;
  const fog=N.clamp(state.fog??0,0,1);
  c.save();c.globalAlpha*=1-fog*.45;
  c.fillStyle='#151b1b80';c.beginPath();c.ellipse(x,y+4,w*.47,7,0,0,Math.PI*2);c.fill();
  if(night>.03){
   c.save();c.globalAlpha*=night;
   const light=c.createLinearGradient(x+nose+dir*150,y,x+nose,y);
   light.addColorStop(0,'#fff2b000');light.addColorStop(1,'#fff2b077');
   silhouette(c,[[x+nose+dir*150,y-4],[x+nose,y-32],[x+nose,y-18],[x+nose+dir*150,y+12]],light);
   c.restore();
  }
  if(img.naturalWidth){
   const h=w*img.naturalHeight/img.naturalWidth;
   const facing=(ctx,atY)=>{ctx.save();ctx.translate(x,atY);ctx.scale(-dir,1);ctx.drawImage(img,-w/2,-h,w,h);ctx.restore();};
   if(state.wetness>.08){
    c.save();c.globalAlpha*=state.wetness*.26;c.beginPath();c.rect(x-w/2,y,w,17);c.clip();
    c.translate(0,y*2);c.scale(1,-1);facing(c,y);c.restore();
   }
   facing(c,y);
   surfaceCoat(c,state,x-w*.19,y-h*.86,w*.34);
  }
  if(night>.03){
   c.fillStyle='#ffefb9';c.globalAlpha*=night;c.fillRect(x+nose,y-32,7,4);
   c.fillStyle='#ff6047';c.fillRect(x+tail,y-28,7,4);c.globalAlpha=1-fog*.45;
  }
  if(rain){
   c.strokeStyle='rgba(177,203,213,'+rain*.48+')';c.lineWidth=1.5;c.beginPath();
   for(let i=0;i<12;i++){
    const drift=(s.t*220+i*19)%67;
    c.moveTo(x+tail-dir*drift,y+1-(i%3));c.lineTo(x+tail-dir*(22+drift),y-drift*.11-(i%4));
   }
   c.stroke();
  }
  c.restore();
 }
 function stone(c,x,y,r){
  silhouette(c,[[x-r,y],[x-r*.82,y-r*.68],[x+r*.1,y-r],[x+r*.82,y-r*.53],
   [x+r,y],[x+r*.24,y+r*.25],[x-r*.7,y+r*.14]],'#4a423a');
  silhouette(c,[[x-r,y],[x-r*.82,y-r*.68],[x+r*.1,y-r],[x+r*.41,y-r*.52],
   [x+r*.02,y-r*.20]],'#938476');
 }
 function rockfall(c,g,s){
  if(!s||!['warning','falling','landing'].includes(s.phase))return;
  const [left,top,right,bottom]=s.rect,x=left-g.camera,w=right-left;
  const warning=s.phase==='warning',landing=s.phase==='landing';
  c.fillStyle=landing?'#bd98763c':'#ed803958';
  c.fillRect(x,top,w,bottom-top);
  if(!landing){
   c.strokeStyle='#fca15b';c.lineWidth=2;c.strokeRect(x,top,w,bottom-top);
   sign(c,'FALLING ROCKS ↓',x+w/2,top-24);
  }
  const progress=warning?0:landing?1:Math.min(1,s.t/F.events.fallTime);
  for(let i=0;i<6;i++){
   const radius=9+(i%3)*5,px=x+(i+.55)*w/6;
   if(warning){
    stone(c,px+i*1.5,top-124+(s.t*146+i*23)%116,2+i%2);
    continue;
   }
   const y=top+14+(i%2)*10;
   stone(c,px+(1-progress)*(i-2)*9,y-(1-progress**2)*(136+i*8),radius);
  }
 }
 function scene(c,g){
  if(!F.active(g))return false;
  const d=F.level(g),[x]=d.exit,weather=g.environment156.effective();
  c.save();
  landscape(c,g,d);
  road(c,g,d);
  bridgeRail(c,g,d,weather);
  perimeter(c,g,d);
  obstacles(c,g,d,weather);
  const events=g.forestRoad.events;
  wildlife(c,g,events.wildlife);
  if(events.traffic?.phase==='warning')traffic(c,g,d,events.traffic);
  rockfall(c,g,events.rockfall);
  for(const o of d.objects)if(o.kind==='scenery'){
   sign(c,o.id==='overlook-base-sign'?'← SECURITY CHECKPOINT':o.id==='lake-bridge-sign'?'← OBSIDIAN LAKE BRIDGE':'← FOREST ROAD',
    o.anchor[0]-g.camera,o.anchor[1]-34);
  }
  if(g.zoneClear)sign(c,d.next==='syndicate-base-checkpoint'?'← SECURITY CHECKPOINT':'← ROAD OPEN',x-g.camera,404);
  c.restore();
  return true;
 }
 function foreground(c,g){
  if(!F.active(g))return;
  const s=g.forestRoad.events.traffic,d=F.level(g);
  if(s?.phase==='moving')traffic(c,g,d,s);
  c.save();
  guardrails(c,g,d,g.environment156.effective());
  c.restore();
 }
 root.ForestRoadView={scene,foreground};
 if(typeof Image!=='undefined')for(const key of Object.keys(sources))image(key);
})(globalThis);
