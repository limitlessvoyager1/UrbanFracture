(function(root){
'use strict';
const N=root.NeonCombat,S=root.PolishedSprites,B=N.RivalBlades;
const images={},scale=.53/.55,size=176;
const ready=Promise.all(Object.keys(B.profiles).map(id=>new Promise((resolve,reject)=>{
 const im=images[id]=new Image();
 im.onload=resolve;
 im.onerror=()=>reject(Error('Missing rival blade artwork: '+id));
 im.src='assets/rival-blades/'+id+'.avif';
})));
S.ready=Promise.all([S.ready,ready]);
function pose(e){
 if(e.hp<=0||e.down||e.flight||e.stun||e.shock||e.heldBy)return 3;
 const a=e.act,k=a?.rivalMove;
 if(!k)return e.walk?1:0;
 const f=a.t*60,m=a.rivalData;
 if(k==='dash')return f<m.hit?1:0;
 if(k==='guard'||k==='stance')return 0;
 if(f<m.hit)return m.travel||k==='retaliation'?1:0;
 return f<m.hit+m.active+5?2:0;
}
function draw(c,e,t){
 if(!B.get(e))return false;
 const im=images[e.rivalBlade];
 if(!im?.naturalWidth)return false;
 const a=e.act,k=a?.rivalMove,f=(a?.t??0)*60,m=a?.rivalData;
 if(k==='retaliation'&&f>=3&&f<9)return true;
 const jump=k==='leap'&&f<m.hit?Math.sin(Math.PI*f/m.hit)*44:0;
 const grounded=!!e.down&&e.landed&&!e.flight;
 c.save();
 if(e.hitFlash>0)c.filter='brightness(1.28)';
 if((k==='guard'||k==='stance')&&e.guarding||k==='stance'&&f>=6&&f<29){
  c.shadowColor=k==='stance'?'#ecedf7':'#e1bd86';c.shadowBlur=9;
 }
 if(grounded){c.translate(0,-11);c.rotate(-1.20);}
 const frame=pose(e),stride=!k&&e.walk?Math.sin(t*20)*2.5:0;
 // Atlas faces left. The caller's facing transform uses positive X as forward.
 c.scale(-1,1);
 c.drawImage(im,frame*size,0,size,size,-92.4*scale,-170.5*scale-jump+stride,size*scale,size*scale);
 c.restore();
 return true;
}
function portrait(c,e,x,y,extent){
 if(!B.get(e)||!images[e.rivalBlade]?.naturalWidth)return false;
 c.fillStyle='#251f29';c.fillRect(x,y,extent,extent);
 c.drawImage(images[e.rivalBlade],70,13,51,51,x,y,extent,extent);
 return true;
}
function effects(c,g){
 for(const e of g.enemies){
  if(!B.get(e)||e.hp<=0)continue;
  const a=e.act,s=e.rivalSmoke,phase=(a?.t??0)*60,m=a?.rivalData;
  const endpoint=e.rivalBlade==='wraith'&&a?.rivalMove==='dash'&&phase<=m.hit+4?a.rivalDestination:null;
  if(endpoint){
   c.save();c.strokeStyle='#dedaf5';c.lineWidth=2;
   c.globalAlpha=.44+.32*Math.min(1,phase/m.hit);
   c.beginPath();c.ellipse(endpoint.x-g.camera,endpoint.y,20,8,0,0,Math.PI*2);c.stroke();c.restore();
  }
  if(s?.until>g.time){
   const u=(s.until-g.time)/.24;
   c.save();c.fillStyle='#eef1f6';c.globalAlpha=u*.67;
   for(const [dx,dy,r] of [[-14,-55,17],[7,-68,24],[18,-45,15]]){
    c.beginPath();c.arc(s.x-g.camera+dx,s.y+dy,r+(1-u)*13,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  if(m?.damage&&a.rivalMove!=='throw'&&phase>=m.hit&&phase<m.hit+m.active){
   c.save();c.translate(e.x-g.camera,e.y);c.scale(a.rivalDir,1);
   c.strokeStyle=e.rivalBlade==='wraith'?'#e9e6ff':'#ffead4';c.lineWidth=2;
   c.beginPath();c.moveTo(35,-115);c.quadraticCurveTo(m.reach*.84,-108,m.reach,-77);c.stroke();
   if(a.rivalMove==='cross'||e.rivalBlade==='wraith'){
    c.beginPath();c.moveTo(30,-67);c.quadraticCurveTo(m.reach*.77,-88,m.reach,-106);c.stroke();
   }
   c.restore();
  }
 }
 for(const q of g.rivalProjectiles??[]){
  c.save();c.translate(q.x-g.camera,q.y-89);c.scale(q.dir,1);
  c.fillStyle='#e4e2ef';
  c.beginPath();c.moveTo(-10,-2);c.lineTo(14,0);c.lineTo(-5,4);c.closePath();c.fill();c.restore();
 }
}
const drawSprite=S.draw;
S.draw=function(c,e,t,...args){return draw(c,e,t)||drawSprite.call(this,c,e,t,...args);};
root.RivalBladesView={ready,draw,portrait,effects,pose};
})(globalThis);
