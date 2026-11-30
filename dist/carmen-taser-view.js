(function(root){
'use strict';
const N=root.NeonCombat;
let surface,painting=0;
function getSurface(){
 if(!surface){
  const image=document.createElement('canvas'),sample=document.createElement('canvas');
  image.width=image.height=512;
  sample.width=sample.height=64;
  surface={image,body:image.getContext('2d'),sample:sample.getContext('2d',{willReadFrequently:true})};
 }
 return surface;
}
function measure(image,sample){
 sample.clearRect(0,0,64,64);
 sample.drawImage(image,0,0,64,64);
 const alpha=sample.getImageData(0,0,64,64).data, points=[];
 let sx=0,sy=0;
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  if(alpha[(y*64+x)*4+3]<110)continue;
  const dx=x*8+4-256,dy=y*8+4-368;
  points.push([dx,dy]);sx+=dx;sy+=dy;
 }
 if(points.length<8)return null;
 const cx=sx/points.length,cy=sy/points.length;
 let xx=0,xy=0,yy=0;
 for(const [x,y] of points){xx+=(x-cx)**2;xy+=(x-cx)*(y-cy);yy+=(y-cy)**2;}
 const phi=.5*Math.atan2(2*xy,xx-yy);
 let vx=Math.cos(phi),vy=Math.sin(phi);
 if(vy>0){vx=-vx;vy=-vy;}
 let lo=Infinity,hi=-Infinity;
 for(const [x,y] of points){const u=(x-cx)*vx+(y-cy)*vy;lo=Math.min(lo,u);hi=Math.max(hi,u);}
 return {x:cx+vx*lo,y:cy+vy*lo,angle:Math.atan2(vx,-vy),scale:(hi-lo)/127};
}
function line(c,points){
 c.moveTo(...points[0]);
 for(const p of points.slice(1))c.lineTo(...p);
}
function skeleton(c,hero){
 const [head,shoulders,hips,arms,tibia]=N.CarmenTaser.profile(hero);
 const machine=hero==='orion';
 c.lineCap='round';c.lineJoin='round';c.strokeStyle=machine?'#a8e9ff':'#f5f5e6';c.lineWidth=2;
 c.beginPath();
 c.ellipse(2,-116,head,9,0,0,Math.PI*2);
 line(c,[[0,-106],[-2,-89],[0,-66]]);
 for(let n=0;n<4;n++){
  const y=-99+n*6, width=shoulders*(.7-n*.06);
  c.moveTo(-width,y);c.quadraticCurveTo(0,y+8,width,y);
 }
 for(const side of [-1,1]){
  const x=d=>side*d;
  line(c,[[0,-103],[x(shoulders),-96],[x(shoulders+arms*.22),-75],[x(arms),-62]]);
  line(c,[[0,-67],[x(hips),-61],[x(hips*.82+tibia*.4),-32],[x(hips*.69+tibia*.28),-5],[x(hips*.69+tibia*.28)+6,-3]]);
  if(machine){
   for(const [ax,ay] of [[x(shoulders),-96],[x(shoulders+arms*.22),-75],[x(hips*.82+tibia*.4),-32]]){
    c.moveTo(ax+3,ay);c.arc(ax,ay,3,0,Math.PI*2);
   }
  }
 }
 c.stroke();
 c.fillStyle='#123442';
 for(const [x,y] of [[2-head*.4,-117],[2+head*.4,-117],[2,-113]]){
  c.beginPath();c.arc(x,y,1.6,0,Math.PI*2);c.fill();
 }
}
function current(c,f,fit,age,reduced){
 c.save();c.translate(fit.x,fit.y);c.rotate(fit.angle);c.scale(fit.scale,fit.scale);
 const width=N.CarmenTaser.profile(f.type)[1]+8;
 c.lineWidth=1.7;c.strokeStyle='#8ae6ff';c.lineJoin='round';c.globalAlpha=reduced?.8:.73+.17*Math.sin(age*19);
 c.beginPath();
 for(const side of [-1,1]){
  const phase=reduced?0:Math.floor(age*14);
  const x=side*width;
  line(c,[[x*.38,-119],[x*.81,-101],[x*.57,-95],[x+side*(phase%3),-79],
   [x*.62,-66],[x*.82,-52],[x*.37,-40],[x*.67,-19],[x*.43,-6]]);
 }
 c.stroke();c.restore();
}
function draw(c,f,t,reduced,paint,markerOverride){
 const marker=markerOverride??f.carmenShock;
 if(!marker||t<marker.at||t>=marker.until||!f.shock)return false;
 const {image,body,sample}=getSurface(),age=t-marker.at;
 body.resetTransform();body.globalCompositeOperation='source-over';body.clearRect(0,0,512,512);
 const priorShockPass=body.nightshadeShockPass493;body.nightshadeShockPass493=true;
 body.save();
 try{
  body.translate(256,368);
  painting++;try{paint(body);}finally{painting--;}
  const fit=measure(image,sample);
  if(fit){
   body.globalCompositeOperation='source-atop';
   body.fillStyle=reduced?'#15273455':'#071724a0';
   body.fillRect(-256,-368,512,512);
   body.save();body.translate(fit.x,fit.y);body.rotate(fit.angle);body.scale(fit.scale,fit.scale);
   body.globalAlpha=reduced?.66:.85+.13*Math.sin(age*19);
   skeleton(body,f.type);body.restore();
   body.globalCompositeOperation='source-over';
   current(body,f,fit,age,reduced);
  }
 }finally{body.restore();body.nightshadeShockPass493=priorShockPass;}
 c.drawImage(image,-256,-368);
 return true;
}
N.CarmenTaserView={draw,get inPass(){return painting>0;}};
})(globalThis);
