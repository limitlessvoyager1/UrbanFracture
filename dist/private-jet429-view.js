(function(root){
 'use strict';
 const H=root.Airport309,P=root.StagePanels;
 const names=['cabin','cockpit'],span=H.levels[H.jet].end,blend=54;
 const width=1440;
 const widths={cabin:1440,cockpit:1440};
 const {art,ready}=P.load('assets/private-jet/',names,{widths,extension:'avif',scenery:false});
 const layout=P.solid(P.layout(0,span,i=>({name:names[i]}),{width,blend,clipCovered:true}));

 // Coordinates in the 800 × 300 art proof. The moving cloud layer stays inside the glass.
 const glazing={
  cabin:[[228,116,20,29],[376,116,20,29],[551,116,20,29],[706,116,20,29]],
  cockpit:[[98,101,24,31],[253,101,23,31],[401,100,23,30]]
 };
 const panes=layout.flatMap(tile=>glazing[tile.name].map(([x,y,rx,ry])=>({
  x:tile.x+x*tile.width/800,y:y*1.8,rx:rx*tile.width/800,ry:ry*1.8
 })));
 const nose=layout[1];
 const cockpitWindows=[[629,74],[675,77],[699,77],[752,72],[765,112],[620,112]]
  .map(([x,y])=>[nose.x+x*nose.width/800,y*1.8]);

 function driftingClouds(c,x,y,w,h,t){
  const stride=58;
  for(let i=0;i<6;i++){
   const phase=(t*(12+i*.86)+i*38+x)%(w+stride*2);
   const cx=x+w+stride-phase,cy=y+h*(.65+(i%3)*.075);
   const haze=c.createRadialGradient(cx,cy,1,cx,cy,43+(i%4)*7);
   haze.addColorStop(0,'rgba(146,164,209,.20)');
   haze.addColorStop(.45,'rgba(116,144,183,.10)');
   haze.addColorStop(1,'rgba(116,144,183,0)');
   c.save();c.translate(cx,cy);c.scale(1,.27);c.translate(-cx,-cy);
   c.fillStyle=haze;c.fillRect(cx-70,cy-36,140,72);c.restore();
  }
 }

 function planeWindows(c,g,t){
  for(const pane of panes){
   const x=pane.x-g.camera;
   if(x+pane.rx<0||x-pane.rx>960)continue;
   c.save();c.beginPath();c.ellipse(x,pane.y,pane.rx,pane.ry,0,0,Math.PI*2);c.clip();
   driftingClouds(c,x-pane.rx,pane.y-pane.ry,pane.rx*2,pane.ry*2,t);
   c.restore();
  }
  const x=cockpitWindows[0][0]-g.camera,w=cockpitWindows[4][0]-cockpitWindows[0][0];
  if(x>960||x+w<0)return;
  c.save();c.beginPath();
  cockpitWindows.forEach(([wx,y],i)=>i?c.lineTo(wx-g.camera,y):c.moveTo(wx-g.camera,y));
  c.closePath();c.clip();
  driftingClouds(c,x,129,w,73,t*.85);
  c.restore();
 }

 function direction(c,g){
  const x=H.cockpitX-g.camera;
  if(x<-150||x>1110)return;
  const reached=g.airport309.phase==='cockpit-pending';
  c.fillStyle='rgba(13,20,27,.91)';c.fillRect(x-77,269,154,22);
  c.strokeStyle=reached?'#9ed8cf':'#ac8a58';c.strokeRect(x-76.5,269.5,153,21);
  c.fillStyle=reached?'#bbebe3':'#eccb93';
  c.font='bold 11px monospace';c.textAlign='center';
  c.fillText(reached?'FORCE LANDING ↑':'COCKPIT →',x,284);
 }

 function scene(c,g){
  if(!H.active(g)||H.section(g)!==H.jet)return false;
  if(!P.draw(c,layout,art,g.camera))return false;
  const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  c.save();
  planeWindows(c,g,reduced?0:g.time);
  direction(c,g);
  c.restore();
  return true;
 }

 root.PrivateJetView429={ready,scene,layout,panes};
})(globalThis);
