(function(root){
 'use strict';
 const H=root.Prison224,P=root.StagePanels;
 const widths={laundry:1320,checkpoint:1600,'checkpoint-open':1600,security:1640,warden:1280};
 const names=[...H.levels.map(level=>level.key),'checkpoint-open'];
 const {art,ready:plates}=P.load('assets/prison-rebuild/',names,{widths,suffix:'-prison'});
 const props=Object.fromEntries(['table','table-tipped','door-closed','door-open'].map(name=>[name,new Image()]));
 const ready=Promise.all([plates,...Object.entries(props).map(([name,image])=>new Promise((resolve,reject)=>{
  image.environmentSprite161=true;
  image.onload=()=>resolve(true);
  image.onerror=()=>reject(Error('Missing prison prop art: '+name));
  image.src='assets/prison-rebuild/'+name+'.webp';
 }))]);
 const layouts=H.levels.map(({start,end,key})=>P.layout(start,end,(i,count)=>({
  name:key,mirror:false // Keep cell-block letters and door signage readable.
 }),{width:widths[key],blend:92}));

 for(let i=0;i<layouts.length;i++)layouts[i]=P.solid(layouts[i]);
 const checkpointOpen=[{...layouts[7][0],name:'checkpoint-open'}];

 function draw(c,g){
  if(!H.active(g))return false;
  const k=H.section(g);
  const plan=k===7&&H.state(g).gateOpen?checkpointOpen:layouts[k];
  const ok=P.draw(c,plan,art,g.camera);if(ok)P.floorStrip(c,plan,art,g.camera);return ok;
 }

 function table(c,p,x){
  const tipped=p.hp<=0||p.tipped;
  const image=props[tipped?'table-tipped':'table'];
  if(!image.naturalWidth)return false;
  const width=146,height=tipped?32:52;
  c.save();c.translate(x,p.y);
  c.fillStyle='#16202566';c.beginPath();c.ellipse(0,0,70,5,0,0,7);c.fill();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(image,-width/2,-height,width,height);
  c.restore();
  return true;
 }

 function door(c,x,width,open){
  const image=props[open?'door-open':'door-closed'];
  if(!image.naturalWidth)return false;
  c.save();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(image,x-width/2,233,width,197);
  c.restore();
  return true;
 }

 // Coordinates of the glass inside the three adjacent upper monitors.
 const monitorAreas=[[332,99,86,48],[434,99,86,48],[537,99,86,48]];

 // Authored glazing cells in source-pixel coordinates (1.3 source pixels/world unit).
 // Bars, mullions, indoor doors, monitors and furniture remain outside the weather mask.

 const glass={mess:[[33,144,185,92],[329,148,147,86],[565,148,372,87],[1036,148,344,87]],hall:[[0,0,1456,22],[0,99,322,95],[463,99,614,95],[1184,99,272,95]],infirmary:[[1009,79,325,166]],laundry:[[583,82,290,65],[1008,82,135,65],[1269,82,145,65]],administration:[[352,111,195,172],[774,111,195,172]],warden:[[214,17,190,266],[1265,17,190,266]]};
 const windowPlans=layouts.map(plan=>{
  const panes=plan.flatMap((tile,i)=>(glass[tile.name]||[]).flatMap(([a,b,w,h])=>{
   const x=tile.x+a/1.3,y=b/1.3,right=Math.min(tile.x+(a+w)/1.3,plan[i+1]?.x??tile.x+tile.width),left=Math.max(x,tile.x);
   const arch=tile.name==='warden'?(a<1000?[[214,36],[242,23],[276,17],[341,17],[378,24],[404,37],[404,283],[214,283]]:[[1265,35],[1294,22],[1324,17],[1392,17],[1424,23],[1455,36],[1455,283],[1265,283]]):null;return right>left?[[left,y,right-left,h/1.3,...(arch?[arch.map(([X,Y])=>[tile.x+X/1.3-left,Y/1.3-y])]:[])]]:[];
  }));
  return{origin:0,sourceWidth:960,worldWidth:960,rowHeight:540,worldHeight:540,batchPrecipitation:true,dayTint:.08,panes};
 });
 function windows(g){if(!H.active(g))return null;const k=H.section(g),w=windowPlans[k],stencils=layouts[k].flatMap((tile,i)=>{const rects=(glass[tile.name]||[]).map(p=>p.map(v=>v/1.3)),m=P.glazingMask(art[tile.name],rects,tile.width);return m?[{...m,x:tile.x+m.x,clipLeft:tile.x,clipRight:layouts[k][i+1]?.x??tile.x+tile.width}]:[];});return{...w,stencils};}
 root.PrisonArt={windows,ready,draw,table,door,layout:k=>layouts[k],monitorAreas};
})(globalThis);
