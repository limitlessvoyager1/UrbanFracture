/* Atlas rendering and attack cues for the Bulkheads. Game state owns all contact windows. */
(function(root){
'use strict';
const N=root.NeonCombat,B=N.Bulkheads,S=root.PolishedSprites;
const width=340,height=296,boot=278;
const images={};
const ready=Promise.all(Object.keys(B.profiles).map(id=>new Promise((resolve,reject)=>{
 const image=images[id]=new Image();
 image.onload=resolve;
 image.onerror=()=>reject(Error('Bulkheads atlas unavailable: '+id));
 image.src='assets/bulkheads/'+id+'.webp';
})));
S.ready=Promise.all([S.ready,ready]);
function pose(e){
 const a=e.act,key=a?.bulkheadMove,kind=a?.bulkheadPair,t=(a?.t??0)*60;
 if(e.hp<=0||e.down||e.flight||e.stun||e.shock||e.heldBy)return e.bulkhead==='leona'?3:7;
 if(kind){
  if(t>a.bulkheadImpact+9)return 0;
  if(e.bulkhead==='big-lou')return t<a.bulkheadImpact-9?6:4;
  if(e.bulkhead==='grizzly')return t<a.bulkheadImpact-25?3:t<a.bulkheadImpact-10?4:5;
  if(kind==='suplex'||kind==='head')return t<a.bulkheadImpact-19?5:6;
  return t<a.bulkheadImpact-10?5:3;
 }
 if(!key)return e.walk?(e.walkPhase<.5?1:2):0;
 const m=a.bulkheadData;
 if(t>=m.hit+m.active+6)return e.bulkhead==='leona'?0:7;
 if(e.bulkhead==='big-lou')return t<m.hit-4?3:key==='knuckle'?5:4;
 if(e.bulkhead==='grizzly')return t<(key==='splash'?12:10)?3:key==='splash'?4:key==='crash'?6:3;
 if(key==='guard')return 3;
 if(key==='dropkick')return t<10?1:4;
 if(key==='punch')return t<m.hit-5?3:7;
 return t<8?3:5;
}
function heightOffset(e){
 const a=e.act,key=a?.bulkheadMove,kind=a?.bulkheadPair,f=(a?.t??0)*60;
 const arc=(start,stop,apex)=>f>start&&f<stop?Math.sin((f-start)/(stop-start)*Math.PI)*apex:0;
 if(key==='splash')return arc(11,a.bulkheadData.hit+3,44);
 if(key==='dropkick')return arc(9,a.bulkheadData.hit+8,26);
 if(kind==='sitDrop')return arc(25,a.bulkheadImpact,44);
 return 0;
}
function draw(c,e){
 const p=B.get(e),im=images[e.bulkhead];
 if(!p||!im?.naturalWidth)return false;
 const frame=pose(e),scale=p.height/258;
 c.save();
 if(e.hitFlash>0)c.filter='brightness(1.24)';
 if(e.down&&e.landed&&!e.flight){c.translate(0,-13);c.rotate(-1.27);}
 c.scale(-1,1);
 c.drawImage(im,width*frame,0,width,height,-width*.5*scale,-boot*scale-heightOffset(e),width*scale,height*scale);
 c.restore();
 return true;
}
function portrait(c,e,x,y,size){
 if(!B.get(e)||!images[e.bulkhead]?.naturalWidth)return false;
 c.fillStyle='#312922';c.fillRect(x,y,size,size);
 c.drawImage(images[e.bulkhead],130,19,77,77,x,y,size,size);
 return true;
}
function chain(c,a,b,slack=0){
 const span=Math.hypot(b.x-a.x,b.y-a.y),links=Math.max(3,Math.min(23,Math.round(span/11)));
 c.lineWidth=2.5;
 for(let i=0;i<links;i++){
  const u=(i+.5)/links;
  c.save();
  c.translate(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+Math.sin(u*Math.PI)*slack);
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
  c.beginPath();c.ellipse(0,0,5.7,i%2?2.4:3.8,0,0,Math.PI*2);
  c.strokeStyle='#292a2d';c.stroke();
  c.lineWidth=1.35;c.strokeStyle='#adb2ae';c.stroke();
  c.restore();
 }
}
function zone(c,x,y,rx,ry){
 c.save();c.fillStyle='#dd7d4024';c.strokeStyle='#e99a67b5';c.lineWidth=1.5;
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
}
function effects(c,g){
 for(const e of g.enemies){
  if(!B.get(e)||e.hp<=0)continue;
  const a=e.act,key=a?.bulkheadMove,kind=a?.bulkheadPair,m=a?.bulkheadData,f=(a?.t??0)*60;
  const x=e.x-g.camera,y=e.y,d=a?.bulkheadDir??e.dir;
  if(key==='splash'&&f>7&&f<m.hit)zone(c,a.bulkheadTarget.x-g.camera,a.bulkheadTarget.y,m.reach*.86,m.lane);
  if(key==='sweep'&&f>=15&&f<m.hit)zone(c,x+d*m.reach*.48,y,m.reach*.52,m.lane*.62);
  if(key==='guard'&&f>=8&&f<29){
   c.save();c.strokeStyle='#e9b278a1';c.lineWidth=2;c.beginPath();
   c.arc(x+d*35,y-105,16,-1.05,1.05,d<0);c.stroke();c.restore();
  }
  if(e.bulkhead!=='big-lou'||e.down||e.entry)continue;
  const hand={x:x+d*24,y:y-67};
  if((key==='sweep'||key==='snare')&&f>=m.hit-6&&f<m.hit+m.active+5){
   const u=N.clamp((f-m.hit+7)/10,.26,1);
   chain(c,{x:x+d*46,y:y-100},{x:x+d*m.reach*u,y:y-(key==='snare'?88:50+45*u)},key==='sweep'?14:4);
  }else if(kind&&(kind==='chainStomp'||kind==='chainBash')&&!a.bulkheadLanded){
   const p=a.victim;
   chain(c,hand,{x:p.x-g.camera,y:p.y-(kind==='chainStomp'?36:104)},10);
  }else if(key==='knuckle'&&f>=m.hit-4&&f<m.hit+7){
   chain(c,{x:x+d*51,y:y-100},{x:x+d*72,y:y-95},2);
  }else {
   chain(c,hand,{x:hand.x-d*19,y:y-9},8);
  }
 }
}
root.BulkheadsView={ready,pose,draw,portrait,effects};
})(globalThis);
