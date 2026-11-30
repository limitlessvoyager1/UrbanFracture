(function(root){
 'use strict';
 const F=root.Slums202,P=root.StagePanels;
 const blend=48,sourceWidth=1440,sourceHeight=540;
 const routes={
  street:['rivermere-west','marian-front','rivermere-fork'],
  store:['store-entrance','store-aisles'],
  floor1:['apartment-hall','apartment-landing'],
  floor2:['apartment-landing','open-apartment'],
  floor3:['open-apartment','apartment-hall'],
  floor4:['apartment-hall','open-apartment'],
  floor5:['apartment-landing','apartment-hall'],
  roof:['roof-near','roof-far'],
  'store-departments':['store-aisles','store-entrance'],
  'store-receiving':['store-receiving','store-receiving*'],
  'loading-street':['loading-alley','arnell-street'],
  'marian-merge':['marian-front'],
  'arnell-way':['arnell-street'],
  'neighbor-roof':['roof-far','roof-near'],
  descent5:['apartment-hall','apartment-landing*'],
  descent4:['apartment-landing','open-apartment'],
  descent3:['open-apartment*','apartment-hall'],
  descent2:['apartment-hall*','apartment-landing'],
  descent1:['apartment-landing','apartment-hall*'],
  'marian-street':['marian-front','loading-alley','marian-tavern'],
  tavern:['tavern'],
  'arnell-street':['arnell-street','loading-alley*','arnell-street*'],
  colt:['community'],
  'prison-arrival':['marian-front'],
  'subway-arrival':['arnell-street']
 };
 const names=[...new Set([...Object.values(routes).flat().map(n=>n.replace('*','')),'cache-apartment'])];
 const widths=Object.fromEntries(names.map(n=>[n,sourceWidth]));
 const {art,ready}=P.load('assets/slums-rebuild/',names,{suffix:'-slums',extension:'avif',widths});
 const plans=F.levels.map(({key,start,end})=>{
  const plates=routes[key];
  if(!plates)throw Error('Missing Slums scenery plan: '+key);
  const width=Math.ceil((end-start+(plates.length-1)*blend)/plates.length);
  return P.layout(start,end,i=>{
   const plate=plates[i];
   return {name:plate.replace('*',''),mirror:plate.endsWith('*'),featherWidth:1728};
  },{width,blend,clipCovered:true});
 });
 for(let i=0;i<plans.length;i++)plans[i]=P.solid(plans[i]);
 const arrivals=new Set([9,13,18]);
 const doorArt={
  'rivermere-fork':[782,166,252,264],
  'apartment-landing':[468,92,493,338],
  'store-receiving':[400,200,306,230],
  'roof-far':[95,184,191,246],
  'marian-front':[462,155,274,275],
  'cache-apartment':[114,139,239,291]
 };
 const windowFires={
  'rivermere-west':[[279,47,77,129],[570,48,66,124]],
  'marian-front':[],
  'rivermere-fork':[[340,240,67,132]]
 };
 const glazed={
  community:[[129,65,277,105],[462,65,537,105],[1047,65,344,105]],
  tavern:[[1050,156,97,113],[1339,154,95,115]],
  'apartment-landing':[[797,102,73,91]],
  'open-apartment':[[765,193,71,106],[903,193,68,106]]
 };
 function draw(c,g){
  if(!F.active(g))return false;const plan=plans[F.section(g)],ok=P.draw(c,plan,art,g.camera);if(ok)P.floorStrip(c,plan,art,g.camera);return ok;
 }
 function drawRoom(c,key,x,y,w,h,source){
  const im=art[key];
  if(!im?.naturalWidth)return false;
  const sx=im.naturalWidth/sourceWidth,sy=im.naturalHeight/sourceHeight;
  const [a,b,d,e]=source;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(im,a*sx,b*sy,d*sx,e*sy,x,y,w,h);
  c.restore();
  return true;
 }
 function entry(c,g){
  const k=F.section(g);
  if(k!==0&&!arrivals.has(k)&&!(k>=2&&k<=6)&&!(k>=14&&k<=17))return;
  if(k===2)drawRoom(c,'cache-apartment',1920-g.camera-58,188,116,242,doorArt['cache-apartment']);
  const exit=F.exit(g,F.links[k][0]),x=exit.x-g.camera;
  if(x< -130||x>1090)return;
  const stairs=k>=2&&k<=6||k>=14&&k<=17;
  const key=stairs?'apartment-landing':k===0?'rivermere-fork':k===9?'store-receiving':k===13?'roof-far':'marian-front';
  const source=doorArt[key];
  const width=stairs?226:174;
  drawRoom(c,key,x-width/2,stairs?130:163,width,stairs?300:267,source);
 }
 function gap(c,g){
  const tr=g.transition,edge=tr.end-g.camera,next=edge+170;
  if(!art['roof-near'].naturalWidth||!art['roof-far'].naturalWidth)return false;
  // Blend the skyline straight across the gap, and keep both playable roof edges on the same plane.
  drawRoom(c,'roof-near',edge,0,170,432,[421,0,361,303]);
  c.save();c.beginPath();c.rect(0,0,Math.max(0,edge),540);c.clip();
  P.draw(c,plans[7],art,g.camera);c.restore();
  c.save();c.beginPath();c.rect(Math.max(0,next),0,Math.max(0,960-next),540);c.clip();
  P.draw(c,plans[13],art,-next);c.restore();
  const shaft=c.createLinearGradient(edge,430,next,430);
  shaft.addColorStop(0,'#51433b');shaft.addColorStop(.19,'#231f23');
  shaft.addColorStop(.73,'#12171e');shaft.addColorStop(1,'#483d38');
  c.fillStyle=shaft;c.fillRect(edge,430,170,110);
  c.strokeStyle='#685e54';c.lineWidth=4;
  for(const x of [edge,next]){c.beginPath();c.moveTo(x,431);c.lineTo(x,540);c.stroke();}
  return true;
 }


 const windowPlans=plans.map(plan=>({origin:0,sourceWidth:1,worldWidth:1,rowHeight:540,worldHeight:540,dayTint:.12,batchPrecipitation:true,panes:plan.flatMap((tile,i)=>{
  const s=tile.width/sourceWidth,ownerEnd=plan[i+1]?.x??tile.x+tile.visibleWidth;
  return(glazed[tile.name]||[]).flatMap(([x,y,w,h])=>{const left=tile.x+(tile.mirror?sourceWidth-x-w:x)*s,right=Math.min(left+w*s,ownerEnd),lo=Math.max(left,tile.x);return right>lo?[[lo,y,right-lo,h]]:[];});
 })}));
 function windows(g){if(!F.active(g))return null;const k=F.section(g),plan=plans[k],stencils=plan.flatMap((tile,i)=>{const m=P.glazingMask(art[tile.name],glazed[tile.name]||[],sourceWidth);if(!m)return[];const s=tile.width/sourceWidth;return[{...m,x:tile.x+(tile.mirror?sourceWidth-m.x-m.width:m.x)*s,width:m.width*s,mirror:tile.mirror,clipLeft:tile.x,clipRight:plan[i+1]?.x??tile.x+tile.visibleWidth}];});return{...windowPlans[k],stencils};}
 function windowSmoke(c,g,V){
  if(F.section(g)!==3)return;
  for(const [worldX,y,w,h] of windows(g).panes){
   const x=worldX-g.camera;
   if(x+w<0||x>960)continue;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   V.smoke(c,g,x+w*.45,y+h,w*.46);c.restore();
  }
 }
 function streetFires(c,g,V){
  for(const tile of plans[0]){
   const scale=tile.width/sourceWidth;
   for(const [u,y,w,h] of windowFires[tile.name]||[]){
    const x=tile.x+(u+w/2)*scale-g.camera,width=w*scale;
    if(x< -80||x>1040)continue;
    c.save();c.beginPath();c.rect(x-width/2,y,width,h);c.clip();
    V.flame(c,g,x,y+h,width,h,true);c.restore();
    V.smoke(c,g,x,y+7,width*.31);
   }
  }
 }
 function cacheApartment(c,g){
  return P.draw(c,[{name:'cache-apartment',x:0,width:1440,visibleWidth:1440}],art,g?.camera||0);
 }
 root.SlumsArt={draw,entry,gap,windows,windowSmoke,streetFires,cacheApartment,ready,layout:k=>plans[k]};
})(globalThis);
