
(function(root){'use strict';const H=root.NeonCombat.Highway234,rebuilt=root.HighwayRebuild,art={},ready=Promise.all([rebuilt?.ready,...(rebuilt?['vehicles']:['approach','roadworks','trailer','junction','vehicles']).map(n=>new Promise(resolve=>{const im=(globalThis.UFStartupArtwork?.createImage() ?? new Image());im.onload=()=>{art[n]=im;resolve(true);};im.onerror=()=>resolve(false);im.environmentSprite161=n==='vehicles';im.src='assets/highway/'+n+'234.webp';}))]);
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}function line(c,x,y,X,Y,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}function text(c,s,x,y,size=12,color='#e5eddf'){c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle='#0b1829';c.fillText(s,x+1,y+2);c.fillStyle=color;c.fillText(s,x,y);}function path(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function picture(c,name,x,width){const im=art[name];if(!im)return;const natural=im.naturalWidth/im.naturalHeight*540;if(name==='trailer'||width<=natural*1.2){c.drawImage(im,x,0,width,540);return;}c.save();c.beginPath();c.rect(x,0,width,540);c.clip();for(let off=0;off<width;off+=natural)c.drawImage(im,x+off,0,natural,540);c.restore();}
function cone(c,x,y){c.save();c.translate(x,y);rect(c,-12,-3,24,5,'#18252d');path(c,[[-8,-4],[0,-35],[8,-4]],'#e37a32');path(c,[[-5,-16],[-3,-24],[3,-24],[5,-16]],'#e6ded2');line(c,-1,-33,-5,-7,'#ffad5c',2);c.restore();}
function barrel(c,x,y){c.save();c.translate(x,y);rect(c,-17,-3,34,5,'#1b2933');path(c,[[-15,-3],[-13,-52],[13,-52],[15,-3]],'#d8662c');rect(c,-13,-41,26,9,'#ede6c9');rect(c,-14,-19,28,9,'#eee5c8');rect(c,-12,-51,24,4,'#ff9c4e');line(c,-10,-45,-11,-4,'#f59648',3);line(c,12,-45,13,-3,'#94452b',2);rect(c,-16,-5,32,3,'#67402f');c.restore();}
function barrier(c,x,y,w=145){path(c,[[x-w/2,y],[x-w/2+16,y-22],[x-w/2+20,y-55],[x+w/2-20,y-55],[x+w/2-16,y-22],[x+w/2,y]],'#8c9390');path(c,[[x-w/2,y],[x-w/2+16,y-22],[x+w/2-16,y-22],[x+w/2,y]],'#b0b5ac');line(c,x-w/2+22,y-53,x+w/2-22,y-53,'#d3d2ba',3);for(let i=0;i<14;i++)rect(c,x-w/2+14+(i*41)%(w-28),y-10-(i*11)%34,2,1,i%2?'#666f70':'#c0c4b6');}
function sign(c,x,title,rows,width=310,y=177){for(const d of[-width*.37,width*.37]){rect(c,x+d-3,y+60,6,190,'#53646b');rect(c,x+d-2,y+60,2,190,'#a7b1ab');}rect(c,x-width/2-4,y-3,width+8,88,'#132a2c');rect(c,x-width/2,y,width,81,'#17604d');c.strokeStyle='#d2e0c7';c.lineWidth=2;c.strokeRect(x-width/2+5,y+5,width-10,71);text(c,title,x,y+23,14);rows.forEach((s,i)=>text(c,s,x,y+46+i*19,i?11:15));for(const dx of[-width/2+10,width/2-10])for(const dy of[10,70])rect(c,x+dx,y+dy,2,2,'#b9cec0');}
function hole(c,g,q){const x=q.x-g.camera,y=q.y,w=q.w,h=q.h;path(c,[[x-w/2-10,y-h/2+1],[x-w/2+12,y-h/2-6],[x+w*.1,y-h/2-3],[x+w*.36,y-h/2-7],[x+w/2+9,y],[x+w/2-5,y+h/2+6],[x-w*.25,y+h/2+8],[x-w/2-12,y+3]],'#696b62');const depth=c.createLinearGradient(0,y-h/2,0,y+h/2);depth.addColorStop(0,'#273036');depth.addColorStop(.38,'#0c1117');depth.addColorStop(1,'#171e27');path(c,[[x-w/2,y-h/2],[x-w*.15,y-h/2-2],[x+w/2,y-h/2],[x+w/2-5,y+h/2],[x-w/2+3,y+h/2]],depth);rect(c,x-w/2+3,y-h/2, w-6,5,'#313c41');for(let i=0;i<7;i++){const xx=x-w/2+10+i*(w-20)/6;line(c,xx,y-h/2-4,xx+5,y-h/2+7,'#b3a18a',2);}line(c,x-w/2+2,y+h/2+2,x+w/2-6,y+h/2+2,'#aaa28b',2);for(let i=0;i<8;i++)rect(c,x-w/2-12+(i*37)%(w+20),y+h/2+9+(i%3)*2,4,2,'#535b5b');}
function vehicleSprite(c,model,damaged,x,y,width){const im=art.vehicles,frames=root.HighwayVehicleArt234,idx=model==='semi'?6+(damaged?1:0):({sedan:0,suv:2,pickup:4}[model]||0)+(damaged?1:0),f=frames?.[idx];if(!im||!f)return false;const k=width/f[2];c.drawImage(im,f[0],f[1],f[2],f[3],x-width/2,y-f[3]*k,width,f[3]*k);return true;}
function semi(c,g){const open=g.highway234.completed.has(2)||H.portals(g).some(q=>q.to===2),x=1220;vehicleSprite(c,'semi',open,x,426,850);if(open)rect(c,1643,361,30,62,'#111b25');for(let i=0;i<4;i++)rect(c,1640-i*5,426+i*6,42+i*5,4,'#7e8989');}
function ramp(c,x,y,label){path(c,[[x-145,y],[x-45,y-20],[x+20,y-56],[x+132,y-62],[x+68,y-7],[x-16,y+17]],'#737b79');path(c,[[x-145,y],[x-45,y-20],[x+20,y-56],[x+132,y-62],[x+68,y-7],[x-16,y+17]],'#3e4b55');line(c,x-137,y-1,x-41,y-25,'#e1d4a3',3);line(c,x-41,y-25,x+25,y-59,'#e1d4a3',3);for(let i=0;i<4;i++)line(c,x-55+i*31,y-2-i*12,x-32+i*31,y-12-i*12,'#d4d9cb',3);}
function scene(c,g){
 if(!H.active(g))return false;
 const k=H.section(g),end=g.zoneDefinition.end,painted=rebuilt?.draw(c,g);
 c.save();c.imageSmoothingEnabled=true;c.translate(-g.camera,0);
 if(k===2){
  if(!painted)picture(c,'trailer',0,end);
  text(c,'REAR DOORS ←',180,215,15);
  text(c,'FREIGHT SEARCH',end-260,180,15);
 }else if(k<2){
  if(k===0){
   if(!painted){
    picture(c,'approach',0,1050);picture(c,'roadworks',1050,end-1050);
    ramp(c,130,525,'ON RAMP · FROM PRISON');
   }
   semi(c,g);
   sign(c,650,'HIGHWAY 7 · NORTH',['ROAD WORK','NEXT 2 EXITS'],285);
   sign(c,2510,'EXIT 18 · 1/2 MILE',['AIRPORT','KEEP RIGHT →'],320);
  }else{
   if(!painted){picture(c,'roadworks',0,2700);picture(c,'junction',2700,end-2700);}
   sign(c,570,'EXIT 18 · 1/4 MILE',['AIRPORT','RIGHT LANE'],290);
   if(!painted)ramp(c,1550,421,'EXIT 18');
   sign(c,1550,'EXIT 18',['AIRPORT ↗','EXIT ONLY'],280);
   sign(c,2740,'EXIT 19 · 1/4 MILE',['HYDROELECTRIC','POWER STATION'],340);
   if(!painted)ramp(c,3610,421,'EXIT 19');
   sign(c,3610,'EXIT 19',['HYDROELECTRIC','POWER STATION ↗'],340);
   for(let i=0;i<5;i++)barrier(c,3700+i*52,470+i%2*15,65);
  }
  const left=Math.max(340,340+375*Math.floor((g.camera-500)/375));
  for(let x=left;x<Math.min(end,g.camera+1020);x+=375){
   (x%2?cone:barrel)(c,x,429);
   cone(c,x+48,429);
  }
  for(let x=400;x<end;x+=720){
   line(c,x,520,x+110,520,'#cbb988',3);
   line(c,x+10,522,x+100,522,'#796e56');
  }
 }else{
  if(!painted)picture(c,k===3?'approach':'junction',0,end);
  sign(c,640,k===3?'EXIT 18':'EXIT 19',k===3?['AIRPORT','TERMINALS →']:['HYDROELECTRIC','POWER STATION'],360);
  if(!painted)ramp(c,300,513,'HIGHWAY RETURN');
 }
 c.restore();
 for(const q of g.highway234.collapses)if(q.x+q.w/2>=g.camera&&q.x-q.w/2<=g.camera+960)hole(c,g,q);
 return true;
}
function prop(c,g,p){if(!p.highwayVehicle234)return false;const x=p.x-g.camera;if(x< -250||x>1210)return true;c.save();c.fillStyle='#0b142d55';c.beginPath();c.ellipse(x,p.y,180,9,0,0,7);c.fill();vehicleSprite(c,p.model234,p.hp<=0,x,p.y,375);if(p.hit197>g.time){line(c,x-33,p.y-70,x-43,p.y-84,'#ffdea3',2);line(c,x-20,p.y-75,x-15,p.y-90,'#fff1bd',2);}c.restore();return true;}
function foreground(c,g){if(!H.active(g))return;for(const q of H.portals(g)){const x=q.x-g.camera;if(x< -90||x>1050)continue;root.NeonRoute167.paint(c,'GO '+(q.direction==='up'?'↑':q.direction==='left'?'←':'→'),x,q.direction==='up'?295:310,23);text(c,q.name,x,q.direction==='up'?318:333,10,'#deedd2');}if(g.player.holeGrace203>g.time&&g.lastHoleRespawn203)text(c,'BACK ON SOLID GROUND',480,414,12,'#a6f4dc');}
root.HighwayView234={ready,art,scene,foreground,prop};
})(window);
