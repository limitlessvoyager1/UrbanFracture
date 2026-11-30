(function(root){
 'use strict';
 const H=root.Industrial317,P=root.StagePanels;
 const width=1440,blend=54,sequences={
  outskirts:['outskirts','crossroads*','outskirts*'],power:['power'],storage:['storage'],
  crossroads:['crossroads','crossroads*'],'north-road':['north','north*'],railyard:['north','railyard'],
  'rail-office':['rail-office','rail-office*'],'abandoned-yard':['abandoned','abandoned*','abandoned'],
  'factory-road':['north*','factory'],'south-road':['south','south*'],'water-works':['water','water*'],
  woods:['woods','woods*'],'rust-east':['outskirts*','smelter*','smelter'],
  'factory-gate':['factory'],'chemical-gate':['woods'],'smelter-gate':['smelter']
 };
 const names=[...new Set(Object.values(sequences).flat().map(name=>name.replace('*','')))];
 const widths=Object.fromEntries(names.map(name=>[name,width]));
 const {art,ready}=P.load('assets/industrial-rebuild/',names,{suffix:'-rust',extension:'avif',widths});
 const plans=Object.fromEntries(H.levels.filter(({key})=>sequences[key]).map(({key,start,end})=>{
  const sequence=sequences[key],span=width;
  return [key,P.solid(P.layout(start,end,i=>({name:sequence[Math.min(i,sequence.length-1)].replace('*','')}),{width:span,blend,clipCovered:true}))];
 }));
 // Hood centers are calibrated on the authored 480 × 180 panel. Y is the chimney rim.
 const chimneys={
  outskirts:[[155,61,17,1],[323,61,17,0]],
  crossroads:[[157,55,7,0],[184,51,9,1],[211,45,10,0],[242,37,11,1],[267,51,9,0],[289,64,8,0],[317,55,10,1]],
  railyard:[[320,56,9,0]],south:[[306,37,10,1],[458,42,8,0]],smelter:[[160,30,12,1],[341,24,16,1]],
  abandoned:[[405,28,7,0],[426,26,8,0],[445,25,9,1]],
  factory:[[283,10,16,1],[334,23,15,0]],
  woods:[[327,57,6,0],[333,56,6,0]],north:[[280,46,7,0],[294,40,9,1]]
 };
 const sources=Object.fromEntries(H.levels.filter(d=>d.outdoor).map(({key})=>[key,
  plans[key].flatMap((tile,i)=>(chimneys[tile.name]??[]).flatMap(([px,py,radius,heat],j)=>{
   const x=(tile.mirror?1-px/480:px/480)*tile.width;
   if(x<tile.overlap+12||x>tile.visibleWidth-12)return [];
   return [{x:tile.x+x,y:py*3,radius,heat,seed:(i+1)*13+j*5+radius}];
  }))
 ]));

 function emitters(g){
  return H.active(g)?sources[H.definition(g).key]??[]:[];
 }

 function windVector(state){
  const mph=Math.max(0,state.windMph??0),angle=(state.windDegrees??0)*Math.PI/180;
  const drive=Math.min(mph,95)*(0.88+0.22*(state.windGust??.5));
  return {x:-Math.sin(angle)*drive,mph};
 }

 const count=16;
 function samplePlume(origin,state,index,time=state.elapsed??0){
  const wind=windVector(state),phase=index/count+origin.seed*.037;
  const u=((time/(5.4+origin.radius*.04)+phase)%1+1)%1;
  const swirl=u*(Math.sin(time*1.13+origin.seed+index*2.13)*11+Math.sin(u*13+index)*9);
  const lift=Math.min(124+origin.radius*1.7,Math.max(46,origin.y-10)),spread=origin.radius*(.67+u*5.1);
  return {
   x:origin.x+wind.x*(.35+u*3.8)*u+swirl,
   y:origin.y-3-lift*u/(1+wind.mph*.008)+Math.sin(index*1.86+time)*u*9,
   radius:spread,
   alpha:Math.min(1,u*16+.18)*Math.pow(1-u,1.2)*.61
  };
 }

 const sprites=new Map();
 function cloud(heat,variant){
  const key=heat+'-'+variant;
  if(sprites.has(key))return sprites.get(key);
  const image=document.createElement('canvas');
  image.width=image.height=128;
  image.environmentSprite161=true;
  const c=image.getContext('2d'),rgb=heat?'83,75,68':'55,61,65';
  for(let j=0;j<9;j++){
   const phase=j*2.399+variant*.77;
   const x=64+Math.cos(phase)*(14+j*1.1),y=64+Math.sin(phase)*(13+j*1.05),r=22+(j*7+variant)%14;
   const shade=c.createRadialGradient(x-2,y-3,r*.12,x,y,r);
   shade.addColorStop(0,'rgba('+rgb+',.72)');
   shade.addColorStop(.43,'rgba('+rgb+',.46)');
   shade.addColorStop(.78,'rgba('+rgb+',.19)');
   shade.addColorStop(1,'rgba('+rgb+',0)');
   c.fillStyle=shade;c.fillRect(x-r,y-r,2*r,2*r);
  }
  sprites.set(key,image);
  return image;
 }

 function smoke(c,g,reduced=false){
  if(!H.active(g)||!H.definition(g).outdoor)return;
  const state=g.environment156?.effective?.();
  if(!state)return;
  reduced||=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const wind=windVector(state),camera=g.camera;
  const reach=Math.abs(wind.x)*4.2+110;
  c.save();
  c.imageSmoothingEnabled=true;
  for(const origin of emitters(g)){
   const x=origin.x-camera;
   if(x< -reach||x>960+reach)continue;
   c.save();c.beginPath();c.rect(0,0,960,origin.y+1);c.clip();
   for(let i=count-1;i>=0;i--){
    const at=samplePlume(origin,state,i,reduced?0:state.elapsed);
    const radius=at.radius,sx=at.x-camera;
    if(sx+radius<0||sx-radius>960||at.y+radius<0)continue;
    c.globalAlpha=at.alpha;
    c.drawImage(cloud(origin.heat,(origin.seed+i)%4),sx-radius,at.y-radius,radius*2,radius*2);
   }
   c.globalAlpha=.61;
   const stem=origin.radius*.85;
   c.drawImage(cloud(origin.heat,0),x-stem,origin.y-stem*1.55,stem*2,stem*2);
   c.restore();
  }
  c.restore();
 }

 function scene(c,g){
  if(!H.active(g))return false;
  const plan=plans[H.definition(g).key];if(!P.draw(c,plan,art,g.camera))return false;
  if(!H.definition(g).outdoor)P.floorStrip(c,plan,art,g.camera,430);
  return true;
 }

 root.IndustrialRebuild={ready,scene,smoke,emitters,samplePlume,windVector,layout:key=>plans[key]};
})(globalThis);
