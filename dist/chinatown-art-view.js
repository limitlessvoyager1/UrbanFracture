(function(root){
 'use strict';
 const H=root.Chinatown235,P=root.StagePanels;
 const sections=[
  {width:1480,names:['gateway','gate-shops']},
  {width:1120,names:['market-west','market-middle','market-east']},
  {width:1160,names:['approach-west','approach-dojo']},
  {width:960,names:['dojo']}
 ];
 const widths=Object.fromEntries(sections.flatMap(({names,width})=>names.map(name=>[name,width])));
 const {art,ready:plates}=P.load('assets/chinatown-rebuild/',Object.keys(widths),{
  suffix:'-chinatown',extension:'avif',widths
 });
 const plans=sections.map(({names,width},k)=>{
  const {start,end}=H.levels[k];
  return P.layout(start,end,i=>({name:names[i]}),{width,blend:44,clipCovered:true});
 });
 const joins=plans.map((plan,k)=>plan.slice(1).map((tile,i)=>({name:'chinatown-'+k+'-'+(i+1),x:tile.x-8,width:160,overlap:0,sourceName:tile.name})));
 const repairIds=joins.flat().map(q=>q.name),repairs=P.load('assets/district-joins443/',repairIds,{widths:Object.fromEntries(repairIds.map(id=>[id,160]))});
 for(const tile of joins.flat())repairs.art[tile.name].environmentSource156='assets/chinatown-rebuild/'+tile.sourceName+'-chinatown.avif?join443='+tile.name;
 const lantern=new Image();
 lantern.environmentSprite161=true;
 const ready=Promise.all([plates,repairs.ready,new Promise((resolve,reject)=>{
  lantern.onload=()=>resolve(true);
  lantern.onerror=()=>reject(Error('Missing Chinatown lantern'));
  lantern.src='assets/chinatown-rebuild/lantern.webp';
 })]);

 // Fixed hanging points on painted eaves and shopfronts.
 const hooks=[
  [[141,196],[940,218],[1825,176],[2450,174]],
  [[294,140],[890,153],[1364,161],[1781,156],[2295,170],[2932,193]],
  [[95,110],[477,126],[1469,183],[1592,183]]
 ];
 const dojoPanes=[];
 for(const [left,right]of [[104,129],[134,160],[166,191],[197,224],[230,258],[265,292],[669,682],[690,715],[722,748],[755,781],[788,815],[822,847],[852,859]])for(const [top,bottom]of [[147,173],[180,264]])dojoPanes.push([[left,top],[right,top],[right,bottom],[left,bottom]]);
 const dojoWindows=P.windows(plans[3],{dojo:{panes:dojoPanes}});

 function draw(c,g){
  P.repairProfiles(joins,plans,'assets/chinatown-rebuild/','-chinatown.avif',repairs.art);
  if(!H.active(g))return false;
  if(!P.draw(c,plans[H.section(g)],art,g.camera))return false;
  P.draw(c,joins[H.section(g)],repairs.art,g.camera);return true;
 }

 function lights(c,g){
  const anchors=hooks[H.section(g)];
  if(!anchors||!lantern.naturalWidth)return;
  const s=g.environment156.effective(),motion=!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const heading=-Math.sin(s.windDegrees*Math.PI/180),wind=Math.min(35,s.windMph)*.7;
  const height=43,width=height*lantern.naturalWidth/lantern.naturalHeight;
  for(const [worldX,y] of anchors){
   const x=worldX-g.camera;
   if(x< -30||x>990)continue;
   const swing=motion?(wind*.008*heading+(Math.sin(s.elapsed*2+worldX*.049)*.004*wind)):0;
   c.save();c.translate(x,y);c.rotate(swing);
   c.strokeStyle='#473b2e';c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.lineTo(0,10);c.stroke();
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(lantern,-width/2,8,width,height);
   c.restore();
  }
 }

 root.ChinatownArt={ready,draw,lights,windows:()=>dojoWindows,layout:k=>plans[k],joins:k=>joins[k]};
})(globalThis);
