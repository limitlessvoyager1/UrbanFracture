/* One world-camera transform for scenery, pavement, rails, hazards and access points. */
(function(r){'use strict';const N=r.NeonCombat,H=N.Industrial317,D=r.Industrial317Art,S=r.PolishedSprites,rebuilt=r.IndustrialRebuild,plants=r.IndustrialPlantsView428,art={};const ready=Promise.all([rebuilt?.ready,plants?.ready,...Object.entries({atlas:rebuilt?null:D.src,train:D.train?.src,storage:'assets/industrial330/storage.webp?v=330'}).filter(([,s])=>s).map(([k,src])=>new Promise(done=>{const im=new Image();im.onload=()=>{art[k]=im;done(true);};im.onerror=()=>done(false);im.environmentSprite161=k==='train'||k==='storage';im.src=src;}))]);S.ready=Promise.all([S.ready,ready]);function text(c,s,x,y,size=12,color='#f1e9c9',align='center'){c.font='bold '+size+'px monospace';c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y);}function plate(c,label,x,y,w){c.fillStyle='#16282b';c.fillRect(x-w/2,y,w,27);c.strokeStyle='#a5ad83';c.strokeRect(x-w/2,y,w,27);text(c,label,x,y+18,10);}function panel(g){const raw=H.definition(g).key,k=raw==='railyard'?'north-road':raw;return D.scenes[k]||D.scenes[k==='factory-gate'?'factory-road':k==='chemical-gate'?'woods':k==='smelter-gate'?'rust-east':k==='north-road'?'railyard':'outskirts'];}
function gate324(c,x){c.save();c.translate(x,0);c.strokeStyle='#738185';c.lineWidth=1;c.save();c.beginPath();c.rect(-65,250,130,178);c.clip();for(let n=-180;n<180;n+=13){c.beginPath();c.moveTo(Math.max(-65,n),250+Math.max(0,-65-n));c.lineTo(Math.min(65,n+178),250+Math.min(178,65-n));c.stroke();c.beginPath();c.moveTo(Math.max(-65,n),428-Math.max(0,-65-n));c.lineTo(Math.min(65,n+178),428-Math.min(178,65-n));c.stroke();}c.restore();c.strokeStyle='#a4b0aa';c.lineWidth=5;c.strokeRect(-68,248,136,182);c.beginPath();c.moveTo(-68,248);c.lineTo(68,430);c.stroke();c.fillStyle='#4a5758';c.fillRect(-78,228,8,202);c.fillRect(70,228,8,202);c.fillStyle='#c5c9ad';c.fillRect(49,325,12,5);plate(c,'ELECTRICAL SUBSTATION',0,218,220);c.restore();}
function storage324(c,x){if(!art.storage)return;c.save();c.drawImage(art.storage,x-175,196,350,234);c.fillStyle='#27342f';c.fillRect(x-78,264,156,18);c.strokeStyle='#b7b59c';c.lineWidth=1;c.strokeRect(x-78,264,156,18);text(c,'RUST LANE STORAGE',x,277,9);c.restore();}
function access(c,q){if(q.to==='power'){gate324(c,q.x);return;}if(q.to==='storage'){storage324(c,q.x);return;}if(q.direction==='up'&&(q.fromInterior||['rail-office','water-works'].includes(q.to))){const im=r.FedsView316?.art.doors,meta=r.Hospital314Materials?.doors.frames.stairs;if(im&&meta){const h=180,w=meta[2]/meta[3]*h;c.drawImage(im,...meta,q.x-w/2,430-h,w,h);}plate(c,q.name,q.x,240,Math.min(240,q.name.length*6+24));}}
function street330(c,x){c.save();c.translate(x,0);const metal=c.createLinearGradient(-4,0,6,0);metal.addColorStop(0,'#10191d');metal.addColorStop(.5,'#647270');metal.addColorStop(1,'#171f20');c.fillStyle=metal;c.fillRect(-4,137,8,293);c.fillStyle='#151d20';c.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4,px=29*Math.cos(a),py=257+29*Math.sin(a);i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fill();c.strokeStyle='#e6e6d8';c.lineWidth=4;c.stroke();c.save();c.translate(0,257);c.scale(.9,.9);c.fillStyle='#a82d25';c.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;i?c.lineTo(28*Math.cos(a),28*Math.sin(a)):c.moveTo(28*Math.cos(a),28*Math.sin(a));}c.closePath();c.fill();text(c,'STOP',0,6,17,'#fff7df');c.restore();for(const [label,y,w]of[['RUST LANE',155,124],['ALMEIDA ST',188,142]]){const gr=c.createLinearGradient(0,y,0,y+22);gr.addColorStop(0,'#28352f');gr.addColorStop(1,'#101d1b');c.fillStyle=gr;c.fillRect(-w/2,y,w,24);c.strokeStyle='#c4c5ae';c.lineWidth=1.5;c.strokeRect(-w/2,y,w,24);text(c,label,0,y+16,11,'#ebe6cb');c.fillStyle='#c4c5ae';c.fillRect(-2,y+22,4,4);}c.fillStyle='#212c2b';c.fillRect(-13,426,26,4);c.restore();}
function smoke324(c,g,d,width){const spots=({outskirts:[[92,28],[124,48],[178,61],[196,43]],crossroads:[[281,40]],'north-road':[[326,45]],railyard:[[326,45]],'factory-road':[[262,34],[294,24]],'south-road':[[438,24]],'rust-east':[[306,30]]})[d.key];if(!spots)return;const q=panel(g),rect=q.rect||q,k=362/rect[3],wind=g.environment156?.effective?.(),dx=-Math.sin((wind?.windDegrees||0)*Math.PI/180)*Math.min(45,wind?.windMph||0)*.55;c.save();c.beginPath();c.rect(g.camera,68,960,362);c.clip();let count=0;for(let x=0,tile=0;x<d.end;x+=width-1,tile++)for(const [sx,sy]of spots){const ox=x+(tile%2?width-sx*k:sx*k),oy=68+sy*k;if(ox<g.camera-130||ox>g.camera+1090)continue;for(let n=0;n<8;n++){const u=(g.time*.28+n/8)%1,px=ox+dx*u+Math.sin(u*5+n)*u*7,py=oy-u*95,r=3+u*20,fill=c.createRadialGradient(px,py,1,px,py,r);fill.addColorStop(0,'rgba(72,73,67,'+(.28*(1-u))+')');fill.addColorStop(1,'rgba(72,73,67,0)');c.fillStyle=fill;c.beginPath();c.ellipse(px,py,r,r*.75,0,0,7);c.fill();count++;}}c.restore();g.smokeVisual324={time:g.time,puffs:count,wind:dx};}
function legacyBackdrop(c,g,d){
 const q=panel(g),rect=q.rect||q,width=rect[2]*362/rect[3];
 if(art.atlas){
  const band=(src,top,w,h)=>{
   for(let x=0,i=0;x<d.end;x+=w-1,i++){
    c.save();
    if(i%2){c.translate(x+w,0);c.scale(-1,1);}
    else c.translate(x,0);
    c.drawImage(art.atlas,...src,0,top,w,h);
    c.restore();
   }
  };
  band(rect,68,width,362);
  if(q.floor)band(q.floor,430,q.floor[2]*110/q.floor[3],110);
 }
 if(!q.floor){
  c.fillStyle=d.outdoor?'#424942':'#5a5d53';c.fillRect(0,430,d.end,110);
  c.strokeStyle='#272e2a';
  for(let x=60;x<d.end;x+=135){
   c.beginPath();c.moveTo(x,450);c.lineTo(x+30,472);c.lineTo(x+20,488);c.lineTo(x+55,514);c.stroke();
  }
 }
 if(d.outdoor)smoke324(c,g,d,width);
}
function movingFreight(c,g,d){
 if(!art.train||!['railyard','north-road'].includes(d.key))return;
 const rr=D.train.rect,height=100,w=rr[2]*height/rr[3],speed=d.key==='railyard'?170:-150;
 const span=d.end+w*3,x=((g.time*Math.abs(speed))%span)-w*3;
 for(let i=0;i<3;i++){
  const at=speed>0?x+i*(w-4):d.end-x-i*(w-4);
  c.drawImage(art.train,...rr,at,416-height,w,height);
 }
 c.strokeStyle='#3c3e34';c.lineWidth=3;c.beginPath();c.moveTo(0,416);c.lineTo(d.end,416);c.stroke();
}
function drawSludge(c,g,d){
 for(const q of H.puddles(d)){
  c.fillStyle='#263823';
  c.beginPath();c.ellipse(q.x,q.y,q.rx+4,q.ry+3,0,0,Math.PI*2);c.fill();
  const gradient=c.createRadialGradient(q.x-12,q.y-3,1,q.x,q.y,q.rx);
  gradient.addColorStop(0,'#a5ba40');gradient.addColorStop(.6,'#638334');gradient.addColorStop(1,'#33482a');
  c.fillStyle=gradient;c.beginPath();c.ellipse(q.x,q.y,q.rx,q.ry,0,0,Math.PI*2);c.fill();
  c.fillStyle='#bdce67';
  for(let i=0;i<4;i++){
   const u=(g.time*.2+i*.25)%1;
   c.beginPath();c.ellipse(q.x+(i-1.5)*22,q.y,2+u*3,1+u,0,0,Math.PI*2);c.fill();
  }
 }
}
function scene(c,g){
 if(!H.active(g))return false;
 if(plants?.scene(c,g))return true;
 const d=H.definition(g),painted=rebuilt?.scene(c,g);
 if(painted)rebuilt.smoke(c,g);
 c.save();c.translate(-g.camera,0);c.imageSmoothingEnabled=true;
 if(!painted)legacyBackdrop(c,g,d);
 movingFreight(c,g,d);
 drawSludge(c,g,d);
 if(d.key==='crossroads')street330(c,1260);
 if(d.key==='rust-east'){
  c.fillStyle='#697366';c.fillRect(2510,385,12,60);c.fillRect(2666,385,12,60);
  c.fillStyle='#ddd6a1';c.fillRect(2520,388,150,10);c.fillStyle='#923d2b';
  for(let x=2522;x<2670;x+=24)c.fillRect(x,388,12,10);
  text(c,'KEEP LOWER LANE CLEAR',2600,423,9);
 }
 for(const q of H.portals(g,true))if(!plants?.gate(c,g,q))access(c,{...q,fromInterior:d.interior});
 for(const q of H.searchPoints(g)){
  if(painted&&art.train){
   c.save();c.filter='saturate(.42) brightness(.70)';
   c.drawImage(art.train,...D.train.rect,q.x-175,339,350,77);c.restore();
  }
  plate(c,q.searched?'CAR SEARCHED':'OLD CAR / SEARCH ↑',q.x,180,190);
 }
 c.restore();
 return true;
}
function foreground(c,g){if(!H.active(g))return;plants?.foreground(c,g);const d=H.definition(g);c.save();if(!g.practice278){c.fillStyle='#0b191bea';c.fillRect(675,0,285,34);text(c,d.title,948,20,10,'#e4d596','right');}/* Route status remains in the DOM status bar; keep the playable floor clear of overlays. */{for(const q of [...H.portals(g),...H.searchPoints(g).filter(q=>H.ready(g)&&!q.searched).map(q=>({...q,direction:'up'}))]){const x=q.x-g.camera;if(x<0||x>960)continue;const arrow={up:'↑',down:'↓',left:'←',right:'→'}[q.direction];text(c,'GO '+arrow,N.clamp(x,45,915),q.direction==='down'?483:q.direction==='up'?(d.key==='crossroads'?350:205):350,23,'#ffde69');text(c,q.direction.toUpperCase(),N.clamp(x,45,915),q.direction==='down'?498:q.direction==='up'?(d.key==='crossroads'?366:221):366,9);}}c.restore();}
const bind=r.UrbanEnvironmentUI156?.bind;if(bind)r.UrbanEnvironmentUI156.bind=function(g,...args){const out=bind.call(this,g,...args),select=document.getElementById('sceneSelect');if(select){for(const d of H.levels){if([...select.options].some(o=>o.value===d.id))continue;const o=document.createElement('option');o.value=d.id;o.textContent=d.name;select.append(o);}const b=document.createElement('button');b.id='playIndustrial317';b.textContent='PLAY INDUSTRIAL DISTRICT';b.disabled=true;select.parentNode.append(b);S.ready.then(()=>b.disabled=false);b.onclick=()=>{select.value='industrial-outskirts';select.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('play').click();};}setInterval(()=>{if(H.active(g)){const el=document.getElementById('status');if(el)el.textContent=H.status(g);}},100);return out;};r.IndustrialView317={ready,art,panel,scene,foreground,gate324,storage324,smoke324};})(globalThis);
