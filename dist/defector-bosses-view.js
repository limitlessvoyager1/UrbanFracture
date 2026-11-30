/* Combat-clock poses using the same whole-body character art as the friendly roster. */
(function(root){
'use strict';
const N=root.NeonCombat,S=root.PolishedSprites,B=N.Defectors543;
const data={...root.Backup371Data,...root.Backup377Data,cutter:root.CutterSupportData};
const images={},pending=[];
for(const {role} of Object.values(B.profiles)){
 const a=data[role];
 pending.push(new Promise((resolve,reject)=>{
  const im=images[role]=new Image();
  im.onload=resolve;im.onerror=()=>reject(Error('Defector art missing for '+role));
  im.src=a.src;
 }));
}
const ready=Promise.all(pending);
S.ready=Promise.all([S.ready,ready]);
const ranges={
 body:[12,[15],17],punches:[13,[15,16,15],18],slam:[20,[21],25],
 single:[12,[15],19],burst:[20,[21,23,25],27],flash:[20,[22],27],kick:[4,[7],0],reload:[26,[26],27],
 check:[16,[18],24],string:[16,[18,22],25],heavy:[28,[31],34],evade:[13,[],16],
 swing:[18,[21],25],sweep:[18,[22],26],advance:[28,[30],34],guard:[16,[],17],
 chop:[28,[31],33],double:[18,[21,24],26],step:[19,[22],26]
};
function pose(e,t){
 const role=B.get(e).role,a=e.act,k=a?.defectorMove543;
 if(e.heldBy||e.pairVisual)return role==='cutter'?36:role==='bruiser'?26:role==='gunner'?28:36;
 if(e.hp<=0||e.down||e.flight){
  const rise=e.hp>0&&e.down<.34&&!e.flight;
  if(role==='bruiser')return rise?30:e.flight||e.downAge<.21?28:29;
  if(role==='gunner')return rise?31:30;
  return rise?41:e.flight||e.downAge<.21?38:39;
 }
 if(e.stun||e.shock)return role==='bruiser'?26:role==='gunner'?28:36;
 if(a?.capture216)return a.t<a.release216?22+Math.min(2,Math.floor(a.t*(a.rate543??1)*3)):25;
 if(ranges[k]){
  const [load,hits,finish]=ranges[k];
  if(k==='evade'&&a.t<.34)return 12+Math.floor(a.t*15)%4;
  if(a.t>=a.recoveryStart210)return finish;
  const i=a.times543.findIndex(x=>a.t+1e-8>=x&&a.t<x+a.active);
  return i>=0?hits[i]??finish:load;
 }
 if(e.walk)return e.running&&['enforcer','hammer','cutter'].includes(role)?12+Math.floor((e.walkPhase||0)*4)%4:4+Math.floor((e.walkPhase||0)*8)%8;
 return Math.floor(t*3)%4;
}
function draw(c,e,t){
 const d=B.get(e);
 if(!d)return false;
 const im=images[d.role],a=data[d.role],f=a.frames[pose(e,t)];
 if(!im?.naturalWidth||!f)return false;
 c.save();
 if(e.hitFlash>0)c.filter='brightness(1.25)';
 else if(d.role==='bruiser'&&(B.state(e).phase||e.act?.move543?.armor&&e.act.t>=8/60/e.act.rate543&&e.act.t<e.act.recoveryStart210)){
  c.shadowColor='#ffd466';c.shadowBlur=6;
 }
 c.imageSmoothingEnabled=true;
 c.drawImage(im,...f.rect,-f.ax*a.scale,-f.ay*a.scale,f.rect[2]*a.scale,f.rect[3]*a.scale);
 c.restore();return true;
}
function portrait(c,e,x,y,size){
 const d=B.get(e);
 if(!d)return false;
 const a=data[d.role],im=images[d.role],f=a.frames[0];
 if(!im?.naturalWidth)return false;
 c.fillStyle='#261e2a';c.fillRect(x,y,size,size);
 const [sx,sy,w,h]=f.rect,crop=Math.round(w*.38);
 c.drawImage(im,sx+Math.max(0,Math.min(w-crop,f.ax-crop*.5)),sy+Math.max(0,f.ay-h*.81-crop*.30),crop,crop,x,y,size,size);
 return true;
}
function effects(c,g){
 if(!g.enemies.some(B.get))return;
 for(const e of g.enemies){
  const q=e.afterimage543;
  if(q?.until>g.time&&e.hp>0){
   c.save();c.globalAlpha=.22;c.translate(q.x-g.camera,q.y);c.scale(e.dir,1);draw(c,e,g.time);c.restore();
  }
 }
 for(const e of g.enemies){
  const a=e.act,k=a?.defectorMove543;
  if(k!=='sweep'&&!(e.defector543==='colton'&&k))continue;
  const m=a.move543,t=a.t;
  const impact=a.times543.find(at=>t>=at&&t<at+a.active);
  if(impact===undefined)continue;
  c.save();c.translate(e.x-g.camera,a.plane543);c.scale(a.dir543,1);
  const u=(t-impact)/a.active;
  c.globalAlpha=.48*(1-u);c.strokeStyle=k==='sweep'?'#e8b795':'#e1e9ef';c.lineWidth=2.4;
  c.beginPath();c.moveTo(31,k==='sweep'?-31:-81);
  c.quadraticCurveTo(m.reach*.64,k==='sweep'?-16:-119,m.reach,k==='sweep'?-25:-83);
  c.stroke();c.restore();
 }
 for(const b of g.ordnance204?.shots??[]){
  if(!b.defector543)continue;
  const u=b.t/b.total,x=b.fromX+(b.toX-b.fromX)*u,y=b.fromY+(b.toY-b.fromY)*u-Math.sin(Math.PI*u)*86;
  c.fillStyle='#c8d9e5';c.fillRect(x-g.camera-3,y-3,6,6);
 }
 for(const b of g.ordnance204?.flash??[]){
  if(!b.defector543)continue;
  c.save();c.translate(b.x-g.camera,b.y);c.strokeStyle='#ffe7a0';c.lineWidth=2;
  c.beginPath();c.ellipse(0,0,B.tuning.flashRadius,29,0,0,Math.PI*2);c.stroke();
  if(b.spent){c.globalAlpha=Math.max(0,.7-(b.t-b.total)*2);c.fillStyle='#f9f4d8';c.fill();}
  c.restore();
 }
}
const old=S.draw;
S.draw=function(c,e,t,...args){return draw(c,e,t)||old.call(this,c,e,t,...args);};
root.DefectorView543={ready,pose,draw,portrait,effects};
})(globalThis);
