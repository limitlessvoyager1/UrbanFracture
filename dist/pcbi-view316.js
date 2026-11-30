/* Original authored PCBI frames; fixed identity scale, common sole anchor, attached weapons. */
(function(r){'use strict';const N=r.NeonCombat,B=N.PCBI316,S=r.PolishedSprites,D=r.PCBI316Data,images={};const core550Data={"src":"assets/repair550/talon-core.webp","frames":{"14":{"rect":[138,31,178,406],"ax":90.0,"ay":404,"opaqueHeight":402,"scale":0.42326732673267325},"15":{"rect":[574,32,188,403],"ax":95.0,"ay":401,"opaqueHeight":399,"scale":0.42326732673267325},"40":{"rect":[1000,54,237,381],"ax":118.0,"ay":379,"opaqueHeight":377,"scale":0.42326732673267325},"41":{"rect":[1444,68,256,366],"ax":130.0,"ay":364,"opaqueHeight":362,"scale":0.42326732673267325},"42":{"rect":[77,523,289,352],"ax":188.5,"ay":350,"opaqueHeight":348,"scale":0.42326732673267325},"39":{"rect":[527,513,284,359],"ax":141.5,"ay":357,"opaqueHeight":355,"scale":0.42326732673267325},"24":{"rect":[957,500,291,376],"ax":135.5,"ay":374,"opaqueHeight":372,"scale":0.42326732673267325}},"standingHeight":171,"calibration":{"rect":[1469,473,178,408],"ax":90.0,"ay":406,"opaqueHeight":404,"scale":0.42326732673267325}};const sources=[core550Data.src,...new Set(Object.values(D).flatMap(q=>[q.src,...q.frames.map(f=>f.src).filter(Boolean)]))];const ready=Promise.all(sources.map(src=>new Promise(done=>{const im=new Image();im.onload=()=>{images[src]=im;done(true);};im.onerror=()=>done(false);im.src=src;})));S.ready=Promise.all([S.ready,ready]);const leopardFrames=new WeakMap();
function recolor(frame,im){
 const [sx,sy,width,height]=frame.rect,canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(im,sx,sy,width,height,0,0,width,height);
 const rgba=ctx.getImageData(0,0,width,height),p=rgba.data;
 const [left,top,right,bottom]=frame.opaqueBounds,hand=frame.sockets.hand,muzzle=frame.sockets.muzzle;
 const standing=bottom-top>110;
 const equipment=(x,y)=>frame.weaponsBaked&&muzzle&&hand
  &&x>=hand[0]-3&&y>=Math.min(hand[1],muzzle[1])-10&&y<=Math.max(hand[1],muzzle[1])+10;
 const neutral=(r,g,b)=>Math.max(r,g,b)-Math.min(r,g,b)<28&&r-b<19;
 const lightShirt=(x,y)=>{
  const i=(y*width+x)*4;
  return p[i+3]>150&&p[i]>114&&neutral(p[i],p[i+1],p[i+2]);
 };
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const i=(y*width+x)*4,r=p[i],g=p[i+1],b=p[i+2],light=.28*r+.57*g+.15*b;
  if(!p[i+3]||!neutral(r,g,b)||light<24||equipment(x,y)||standing&&y>=bottom-10)continue;
  const upper=standing&&y>top+34&&y<top+92;
  const tie=upper&&light<116&&x>left+7&&x<right-6&&lightShirt(x-4,y)&&lightShirt(x+4,y);
  if(tie){
   p[i]=light*.90+30;p[i+1]=light*.69+5;p[i+2]=light*.74+12;
  }else if(light>114){
   p[i]=light*.83;p[i+1]=light*.90;p[i+2]=light*.96;
  }else{
   p[i]=light*.76;p[i+1]=light*.96+8;p[i+2]=light*1.13+17;
  }
 }
 ctx.putImageData(rgba,0,0);
 return canvas;
}
function frameImage(e,frame,family){
 const im=images[frame.src||family.src];
 if(!im||e.type!=='leopard')return im;
 if(!leopardFrames.has(frame))leopardFrames.set(frame,recolor(frame,im));
 return leopardFrames.get(frame);
}
function draw(c,f,t){if(!B.is(f))return false;const q=B.art(f),p=B.pose(f,t),core=f.type==='talon'&&core550Data.frames[p.index],frame=core||q.frames[p.index],im=core?images[core550Data.src]:frameImage(f,frame,q);if(!im)return false;c.save();c.scale(frame.scale||q.scale,frame.scale||q.scale);c.drawImage(im,...(f.type==='leopard'?[0,0,frame.rect[2],frame.rect[3]]:frame.rect),-frame.ax,-frame.ay,frame.rect[2],frame.rect[3]);if(f.type==='talon'&&frame.sockets?.weaponTip&&frame.sockets?.hand&&!f.down&&!f.heldBy){const a=frame.sockets.hand,b=frame.sockets.weaponTip,x1=a[0]-frame.ax,y1=a[1]-frame.ay,x2=b[0]-frame.ax,y2=b[1]-frame.ay;c.strokeStyle='#7fcdf3';c.lineWidth=1.2;c.beginPath();c.moveTo(x1,y1);for(let i=1;i<=5;i++){const u=i/5;c.lineTo(x1+(x2-x1)*u+(i%2?1.8:-1.8),y1+(y2-y1)*u);}c.stroke();}c.restore();return true;}const old=S.draw;S.draw=function(c,f,t,...a){if(f.pcbiAboard316)return true;if(N.Niko283?.ownsVisual(f)||N.LegThrow286?.ownsGround539(f))return old.call(this,c,f,t,...a);return draw(c,f,t)||old.call(this,c,f,t,...a);};function bullet(c,g,k){if(!k.pcbi316)return false;c.save();c.strokeStyle='#ffd88b';c.lineWidth=2;c.beginPath();c.moveTo(k.x-g.camera-k.dir*12,k.screenY);c.lineTo(k.x-g.camera,k.screenY);c.stroke();c.fillStyle='#fff0c0';c.fillRect(k.x-g.camera-2,k.screenY-1,4,2);c.restore();return true;}function portrait(c,e,x,y,size){if(!B.is(e))return false;const q=B.art(e),f=e.type==='talon'?core550Data.frames[14]:q.frames[q.animations.idle[0]],im=e.type==='talon'?images[core550Data.src]:frameImage(e,f,q);if(!im)return false;const crop=f.scale?[f.rect[0]+f.ax-23*q.scale/f.scale,f.rect[1],46*q.scale/f.scale,52*q.scale/f.scale]:[(e.type==='leopard'?0:f.rect[0])+f.ax-23,(e.type==='leopard'?0:f.rect[1])+f.opaqueBounds[1],46,52];c.save();c.fillStyle='#192839';c.fillRect(x,y,size,size);c.drawImage(im,...crop,x,y,size,size);c.restore();return true;}r.PCBI316View={core550Data,ready,images,draw,bullet,portrait,frameImage};
})(globalThis);
