(function(root){
 'use strict';
 const F=root.ValorFacility;
 const plates=new Map();
 function load(key){
  if(!plates.has(key)){
   const img=new Image();
   img.src=F.rooms[key].art;
   plates.set(key,img);
  }
  return plates.get(key);
 }
 function scene(ctx,g){
  if(!F.active(g))return false;
  const key=g.valorFacility.room, plate=load(key), state=F.world(g);
  for(const exit of F.rooms[key].doors)if(F.rooms[exit.to])load(exit.to);
  if(F.rooms[key].lift)for(const floor of F.floors)load(floor.hub);
  ctx.save();
  if(plate.complete&&plate.naturalWidth){
   ctx.imageSmoothingEnabled=true;
   ctx.filter=state.power==='auxiliary'?'brightness(0.65) saturate(0.82)':'none';
   ctx.drawImage(plate,0,0,960,540);
   ctx.filter='none';
  }else{
   ctx.fillStyle='#161e27';ctx.fillRect(0,0,960,540);
   ctx.fillStyle='#323e43';ctx.fillRect(0,410,960,130);
  }
  if(state.alarm||state.power==='auxiliary'){
   const urgent=state.alarm,glow=ctx.createLinearGradient(0,64,0,455);
   glow.addColorStop(0,urgent?'#ff37294d':'#ef9b2445');
   glow.addColorStop(1,'#00102200');
   ctx.fillStyle=glow;ctx.fillRect(0,64,960,392);
  }
  ctx.restore();
  return true;
 }
 function type(ctx,value,x,y,size,color,align='left',weight='600'){
  ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillStyle=color;ctx.fillText(value,x,y);
 }
 function prompt(ctx,x,y,label,color,near){
  ctx.font='600 12px system-ui,sans-serif';
  const width=Math.max(75,ctx.measureText(label).width+27);
  x=Math.min(950-width/2,Math.max(10+width/2,x));
  ctx.fillStyle=near?'#091b22':'#0a131be8';ctx.fillRect(x-width/2,y-27,width,23);
  ctx.fillStyle=color;ctx.fillRect(x-width/2,y-5,width,1);
  type(ctx,label,x,y-15,12,color,'center');
  ctx.beginPath();ctx.moveTo(x-4,y-3);ctx.lineTo(x+4,y-3);ctx.lineTo(x,y+2);
  ctx.fill();
 }
 function foreground(ctx,g){
  if(!F.active(g))return;
  const r=F.current(g),s=F.world(g),notice=g.valorFacility.notice;
  const menu=g.valorFacility.menu;
  ctx.save();
  ctx.fillStyle='#09131de8';ctx.fillRect(17,88,365,49);
  type(ctx,r.floor?'B'+r.floor+' / '+F.floors[r.floor].name.toUpperCase():'MT. VALOR / SUMMIT RECEPTION',29,102,10,'#8be8d6');
  type(ctx,r.title,29,122,17,'#f1f5f5');
  if(s.alarm||s.power==='auxiliary'){
   const label=[s.alarm&&'SECURITY ALERT',s.power==='auxiliary'&&'AUXILIARY POWER'].filter(Boolean).join('  /  ');
   ctx.fillStyle='#220f0fe8';ctx.fillRect(693,94,247,26);
   type(ctx,label,927,107,11,s.alarm?'#ffac95':'#ffd29a','right');
  }
  if(!menu&&g.zoneClear){
   const hints=r.doors.map(q=>({...q,label:q.label??F.rooms[q.to]?.title??'Mt. Valor summit',locked:!F.allows(g,q.to)}));
   if(r.lift)hints.push({...r.lift,label:'Elevator'});
   if(r.control)hints.push({...r.control,y:452,label:F.controlLabels[r.control.action]});
   for(const q of hints){
    const near=Math.abs(q.x-g.player.x)<59&&Math.abs(q.y-g.player.y)<33;
    prompt(ctx,q.x,q.y,(q.locked?'Sealed • ':near?'↑  ':'')+q.label,q.locked?'#ffc4a4':'#b9f5ed',near);
   }
  }
  if(!menu&&notice?.until>g.time){
   ctx.fillStyle='#091821f5';ctx.fillRect(85,495,790,34);
   type(ctx,notice.text,480,512,14,'#ecfffa','center');
  }
  if(menu){
   ctx.fillStyle='#030913bf';ctx.fillRect(0,0,960,540);
   ctx.fillStyle='#101c28';ctx.fillRect(288,79,384,379);
   ctx.strokeStyle='#4b8c8d';ctx.strokeRect(288,79,384,379);
   type(ctx,'FACILITY ELEVATOR',312,107,22,'#f0fbfa');
   for(const [index,floor] of F.floors.entries()){
    const y=146+index*41;
    if(menu.selected===index){ctx.fillStyle='#233f44';ctx.fillRect(306,y-16,348,32);}
    type(ctx,index?'B'+index:'LOBBY',318,y,12,'#87e7d5');
    type(ctx,floor.name,377,y,15,'#f0fbfa');
    if(index===r.floor)type(ctx,'HERE',637,y,10,'#8dd8ce','right');
   }
   type(ctx,'↑ / ↓ Choose floor  •  Attack or Jump to travel  •  Dodge to close',480,424,11,'#d0e4e6','center');
  }
  ctx.restore();
 }
 root.ValorFacilityView={scene,foreground};
})(globalThis);
