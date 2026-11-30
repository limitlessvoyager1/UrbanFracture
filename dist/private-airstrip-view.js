(function(root){
 'use strict';
 const A=root.PrivateAirstrip;
 const art=new Map();
 function image(key){
  if(!art.has(key)){
   const im=new Image();
   im.src='assets/private-airstrip/'+key+'.avif';
   art.set(key,im);
  }
  return art.get(key);
 }
 function backdrop(c,g,d){
  const img=image(d.key);
  const wash=c.createLinearGradient(0,0,0,540);
  wash.addColorStop(0,'#384149');
  wash.addColorStop(.79,'#242c2a');
  wash.addColorStop(.8,'#484742');
  wash.addColorStop(1,'#363a38');
  c.fillStyle=wash;c.fillRect(0,0,960,540);
  if(!img.naturalWidth)return;
  const width=Math.max(960,540*img.naturalWidth/img.naturalHeight);
  const offset=(width-960)*Math.max(0,Math.min(1,g.camera/(d.end-960)));
  c.imageSmoothingEnabled=true;
  c.drawImage(img,-offset,0,width,540);
 }
 function label(c,text,x,y,ink='#e0dcb8'){
  c.font='bold 11px system-ui, sans-serif';c.textAlign='center';
  const w=c.measureText(text).width+22;
  c.fillStyle='#19211eea';c.fillRect(x-w/2,y-13,w,21);
  c.strokeStyle='#797f6a';c.strokeRect(x-w/2,y-13,w,21);
  c.fillStyle=ink;c.fillText(text,x,y+1);
 }
 function windsock(c,g,d){
  if(!d.outdoor||d.key==='gate')return;
  const e=g.environment156?.effective();
  const x=(d.key==='runway'?1020:1220)-g.camera,y=303;
  const velocity=-Math.sin((e?.windDegrees??90)*Math.PI/180)*(e?.windMph??e?.windSpeedTarget??0);
  const len=Math.min(63,22+Math.abs(velocity)*1.5)*(velocity<0?-1:1);
  const drop=Math.max(9,37-Math.abs(velocity)*1.05);
  const gust=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:Math.sin(g.time*3)*4;
  c.fillStyle='#545b54';c.fillRect(x-2,y-7,4,130);
  c.fillStyle='#b8b3a0';c.fillRect(x-1,y-7,1,129);
  c.strokeStyle='#ad9e7e';c.beginPath();c.ellipse(x,y+2,5,11,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<5;i++){
   const u=i/5,v=(i+1)/5;
   const contour=t=>[x+len*t,y+drop*t*t+gust*t];
   const [ax,ay]=contour(u),[bx,by]=contour(v),r=9-6*u,s=9-6*v;
   c.fillStyle=i%2?'#e3dac1':'#b86b42';
   c.beginPath();c.moveTo(ax,ay-r);c.lineTo(bx,by-s);c.lineTo(bx,by+s);c.lineTo(ax,ay+r);c.closePath();c.fill();
  }
 }
 function pavement(c,g,d){
  if(d.key==='hangar'||d.key==='gate')return;
  const state=g.environment156?.effective();
  const night=root.UrbanEnvironmentView156?.lighting(state??{hour:18,cloud:0}).night??0;
  const step=d.key==='runway'?188:164;
  c.fillStyle=d.key==='runway'?'#d9d7cca3':'#b1994f9c';
  for(let x=120;x<d.end-90;x+=step){
   c.fillRect(x-g.camera,519,70,3);
   c.fillStyle=d.key==='runway'?'#d9d7cca3':'#b1994f9c';
  }
  for(let x=95;x<d.end-80;x+=155){
   const sx=x-g.camera;
   if(sx<-25||sx>985)continue;
   c.fillStyle='#5d5c4f';c.fillRect(sx-3,433,6,5);
   c.fillStyle=d.key==='runway'?'#e0c79a':'#99b1c2';c.fillRect(sx-2,431,4,3);
   if(night>0){
    c.save();c.globalAlpha*=night;
    const light=c.createRadialGradient(sx,433,1,sx,433,17);
    light.addColorStop(0,d.key==='runway'?'#e6bb7377':'#83afc46b');light.addColorStop(1,'#dac6a100');
    c.fillStyle=light;c.fillRect(sx-18,416,36,34);c.restore();
   }
  }
 }
 function marker(c,g,q){
  const x=q.x-g.camera;
  if(x<-110||x>1070)return;
  const glyph=q.direction==='right'?'→':q.direction==='up'?'↑':'←';
  const color=q.open?'#d4dca7':'#d5a57c';
  const y=q.direction==='up'?374:393;
  c.fillStyle='#3e4741';c.fillRect(x-2,y+9,4,434-y-9);
  c.fillStyle=color;c.fillRect(x-4,426,8,3);
  label(c,q.open?q.label+' '+glyph:q.label+' · secured by guards',x,y,color);
  if(q.to==='exit'){
   const y=433,angle=g.privateAirstrip.completed||q.open?-.91:0;
   c.save();c.translate(x+4,y);c.rotate(angle);
   c.fillStyle='#a79873';c.fillRect(0,-3,58,6);
   c.fillStyle='#973f39';for(let i=3;i<58;i+=13)c.fillRect(i,-3,6,6);
   c.restore();
  }
 }
 function scene(c,g){
  if(!A.active(g))return false;
  const d=A.level(g);
  c.save();backdrop(c,g,d);pavement(c,g,d);windsock(c,g,d);
  for(const q of A.portals(g))marker(c,g,q);
  c.restore();return true;
 }
 function landing(c,g,reduced){
  const tr=g.transition;
  if(!tr?.obsidianLanding)return;
  const t=tr.t;
  c.save();
  if(!reduced){
   c.fillStyle='rgba(161,113,62,'+(.06+.025*Math.sin(t*8))+')';
   c.fillRect(0,0,960,540);
  }
  c.fillStyle='#111b21e8';c.fillRect(270,375,420,58);
  label(c,t<1.45?'FORCED LANDING':'OBSIDIAN RIDGE · PRIVATE AIRSTRIP',480,409,'#f4dfb0');
  c.restore();
 }
 root.PrivateAirstripView={scene,landing};
})(globalThis);
