/* Flint's equipped prop and contact segment share the pose's anatomical grip. */
(function(root){
'use strict';
const N=root.NeonCombat;
const art=root.FlintArmed351,walk=root.FlintWalk362;
// Authored current-identity recovery poses; presentation samples the existing native down clock.
const wake493={"image":"assets/flint493/getup.webp?v=repair493","frames":[{"rect":[0,0,444,444],"ax":195.14000000000001,"ay":415,"scale":0.3711340206185567,"hand":[-17.80650421743205,-6.630646672914696]},{"rect":[444,0,443,444],"ax":195.14000000000001,"ay":409,"scale":0.3711340206185567,"hand":[-9.202521087160259,-44.80515463917525]},{"rect":[887,0,443,444],"ax":195.14000000000001,"ay":410,"scale":0.3711340206185567,"hand":[12.120393626991564,-67.62146204311152]},{"rect":[1330,0,444,444],"ax":195.14000000000001,"ay":412,"scale":0.3711340206185567,"hand":[56.636654170571695,-3.6468134957825633]},{"rect":[0,444,444,443],"ax":195.14000000000001,"ay":416,"scale":0.3711340206185567,"hand":[48.40675726335522,-57.503420805998125]},{"rect":[444,444,443,443],"ax":195.14000000000001,"ay":413,"scale":0.3711340206185567,"hand":[45.414067478912855,-56.015932521087144]},{"rect":[887,444,443,443],"ax":195.14000000000001,"ay":413,"scale":0.3711340206185567,"hand":[10.249962511715092,-53.77141518275539]},{"rect":[1330,444,444,443],"ax":195.14000000000001,"ay":414,"scale":0.3711340206185567,"hand":[13.616738519212745,-79.9544985941893]}]};
function recoveryFrame493(e){
 if(e.heldBy||e.pairVisual||e.flight||e.down>0&&!e.landed&&(e.downAge||0)<.24)return null;
 if(e.hp<=0)return {index:0,phase:'defeated',nativeGuard493:false,wake493:true,tilt:0,lift:0};
 if(!(e.down>0))return null;
 const span=Math.min(.70,(e.downTotal||1.45)*.55),u=N.clamp((span-e.down)/span,0,1);
 const index=u===0?0:Math.min(7,1+Math.floor(u*7));
 return {index,phase:u>0?'get-up':'knockdown',nativeGuard493:index===7,wake493:true,tilt:0,lift:0};
}

if(!art)return;
const geometry=Object.freeze({knife:36,pipe:56,plank:62,bat:82});
const length=weapon=>geometry[N.Flint211.key(weapon)];
const dropScale=(g,e,weapon=e.weapon)=>e.type==='flint'&&length(weapon)?N.Forest125.scale(e)*(g.zone===11?1.12:1):undefined;
function swing(e,a,t,q){
 const d=a.def211,f=t*60,stage=d.stages[q.stage],age=f-stage.from;
 let cell;
 if(q.phase==='recovery')cell=f-d.recoveryStart*60<8?6:7;
 else if(q.phase==='rear swing')cell=3;
 else if(q.phase==='forward swing')cell=4;
 else if(q.phase==='follow-through')cell=age-stage.at<d.active+3?5:6;
 else if(q.phase==='transition')cell=7;
 else cell=age<d.startup*.28?0:age<d.startup*.60?1:2;
 const [x,y]=art.frames[cell].hand,L=length(d.weapon);
 const theta=q.theta;
 return {...q,armIndex351:cell,hand:{x,y},tip:{x:x+Math.cos(theta)*L,y:y+Math.sin(theta)*L},length:L};
}
N.FlintGrip={length,swing,dropScale};
N.FlintGrip.recoveryFrame493=recoveryFrame493;
const S=root.PolishedSprites;
if(!S)return;
function source(path){
 const im=new Image();
 const ready=new Promise((resolve,reject)=>{
  im.onload=resolve;
  im.onerror=()=>reject(Error('Cannot load Flint art '+path));
  im.src=path;
 });
 return {im,ready};
}
const armed=source(art.image),gait=source('assets/visual362/flint-walk.webp'),plank=source('assets/visual362/plank.webp');
const wakeup=source(wake493.image);
S.ready=Promise.all([S.ready,armed.ready,gait.ready,plank.ready,wakeup.ready]);
function prop(c,weapon,x,y,angle){
 const L=length(weapon);
 if(weapon==='knife'&&root.StandardKnife363?.draw(c,x,y,angle,L-4))return;
 c.save();
 c.translate(x,y);c.rotate(angle);
 if(weapon==='pipe'){
  // The butt stops inside the fist; the previous shared pipe had18units behind the grip.
  const steel=c.createLinearGradient(0,-3,0,3);steel.addColorStop(0,'#e8eff0');steel.addColorStop(.3,'#a9bac4');steel.addColorStop(.65,'#526571');steel.addColorStop(1,'#b7c6cd');
  c.fillStyle=steel;c.strokeStyle='#24333c';c.lineWidth=.8;c.beginPath();c.roundRect(-5,-3,L+5,6,1.2);c.fill();c.stroke();
  c.fillStyle='#34454d';c.beginPath();c.ellipse(L,0,1.3,2.5,0,0,Math.PI*2);c.fill();
 }
 else if(weapon==='plank'){
  const height=(L+6)*plank.im.height/plank.im.width;
  c.drawImage(plank.im,-6,-height/2,L+6,height);
 }else{
  c.strokeStyle='#212128';c.lineWidth=8;c.lineCap='round';
  c.beginPath();c.moveTo(-7,0);c.lineTo(L-4,0);c.stroke();
  c.strokeStyle=weapon==='knife'?'#dce5eb':'#a8804d';
  c.lineWidth=weapon==='knife'?3:5;c.beginPath();c.moveTo(-2,0);c.lineTo(L-3,0);c.stroke();
  if(weapon==='bat'){
   c.lineWidth=10;c.beginPath();c.moveTo(L*.56,0);c.lineTo(L-5,0);c.stroke();
  }
 }
 c.restore();
}
N.FlintGrip.prop=prop;
// Use the same current armed identity for the HUD as the complete-body renderer.
N.FlintGrip.portrait=function(c,e,x,y,size){
 if(e?.type!=='flint'||!armed.im.naturalWidth)return false;
 const [left,top,w,h]=art.frames[0].rect;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(armed.im,left+w*.28,top,w*.44,h*.27,x,y,size,size);
 c.restore();return true;
};
function recoveryPose(e){
 const authored=recoveryFrame493(e);if(authored&&wakeup.im.naturalWidth)return authored;
 if(e.down>0){
  const fall=N.clamp(e.downAge/.24,0,1),rise=N.clamp((.42-e.down)/.42,0,1);
  const tilt=-fall*(1-rise)*Math.PI/2;
  // Measured outer heel and sole points of armed atlas cell 7.
  const floor=Math.max(-46.9*Math.sin(tilt)-3.7*Math.cos(tilt),-38*Math.sin(tilt)+.4*Math.cos(tilt));
  return {index:7,phase:rise>0?'get-up':'knockdown',tilt,lift:-floor};
 }
 if(e.flight)return {index:7,phase:'flight',tilt:-.24,lift:0};
 if(e.stun||e.shock)return {index:7,phase:'hit reaction',tilt:-.18*N.clamp(e.stun/.22,.45,1),lift:0};
 if(e.heldBy||e.pairVisual)return {index:7,phase:'held',tilt:-.12,lift:0};
 return null;
}
const fingerTiles=new WeakMap();
function fingers(c,im,fr,x,y,pipe=false){
 const [left,top]=fr.rect,size=pipe?14:10,k=fr.scale;
 const sx=left+fr.ax+(x-size/2)/k,sy=top+fr.ay+(y-size/2)/k;
 let byFrame=fingerTiles.get(im);if(!byFrame)fingerTiles.set(im,byFrame=new Map());
 const key=[sx,sy,size/k].join(',');let tile=byFrame.get(key);
 if(!tile){
  tile=document.createElement('canvas');tile.width=tile.height=Math.ceil(size/k);
  const pen=tile.getContext('2d',{willReadFrequently:true});pen.drawImage(im,sx,sy,size/k,size/k,0,0,tile.width,tile.height);
  const pixels=pen.getImageData(0,0,tile.width,tile.height),data=pixels.data,skin=new Uint8Array(tile.width*tile.height);
  for(let i=0;i<skin.length;i++){const j=i*4,R=data[j],G=data[j+1],B=data[j+2];skin[i]=data[j+3]>72&&R>55&&G>28&&B>18&&R>G*1.08&&R>B*1.15?1:0;}
  // Repaint fingers and their immediate ink edge, never the crop's matte/background.
  for(let i=0;i<skin.length;i++){const x=i%tile.width,y=Math.floor(i/tile.width);let keep=false;for(let dy=-1;dy<=1&&!keep;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<tile.width&&yy>=0&&yy<tile.height&&skin[yy*tile.width+xx]){keep=true;break;}}if(!keep)data[i*4+3]=0;}
  pen.putImageData(pixels,0,0);byFrame.set(key,tile);
 }
 c.save();c.beginPath();c.ellipse(x,y,pipe?6:5,pipe?5:4,0,0,Math.PI*2);c.clip();
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(tile,x-size/2,y-size/2,size,size);c.restore();
}
function nikoBody539(e){return !!(N.Niko283?.ownsVisual(e)||N.LegThrow286?.ownsGround539(e));}
function body539(c,e,ground=false){if(e.type!=='flint')return false;const im=ground?wakeup.im:armed.im,fr=ground?wake493.frames[0]:art.frames[0];if(!im.naturalWidth)return false;c.save();c.imageSmoothingEnabled=true;c.drawImage(im,...fr.rect,-fr.ax*fr.scale,-fr.ay*fr.scale,fr.rect[2]*fr.scale,fr.rect[3]*fr.scale);c.restore();return true;}
root.FlintGripView539={body539,images:{standing:armed.im,prone:wakeup.im}};
const previous=S.draw;
S.draw=function(c,e,t,k){if(nikoBody539(e)){delete e.weaponVisualGrip;return previous.call(this,c,e,t,k);}
 if(!N.Flint211.armed(e)||!armed.im.naturalWidth||!gait.im.naturalWidth){
  if(e.type==='flint')delete e.weaponVisualGrip;
  return previous.call(this,c,e,t,k);
 }
 const pair=e.pairVisual,a=e.act,weapon=N.Flint211.key(e.weapon);
 // The synchronized disarm paths already draw the captured prop at the paired hand socket.
 if(pair?.contact122||pair?.contactCounter127){
  delete e.weaponVisualGrip;
  return previous.call(this,c,e,t,k);
 }
 let fr,im=armed.im,index=0,phase='idle',angle=weapon==='knife'?-.2:-1.08,tilt=0,lift=0;
 const reaction=recoveryPose(e);
 if(reaction){({index,phase,tilt,lift}=reaction);if(reaction.wake493){fr=reaction.nativeGuard493?art.frames[0]:wake493.frames[index];im=reaction.nativeGuard493?armed.im:wakeup.im;if(!reaction.nativeGuard493)angle=[0,.25,-.15,-.2,-.2,-.2,-.2][index];}}
 else if(a?.flint211&&a.weapon211===weapon){
  const q=N.Flint211.sample(e,a);
  index=q.armIndex351;phase=q.phase;angle=q.theta;
 }else if(e.walk&&!a){
  index=Math.floor(((e.walkPhase||0)%1+1)%1*walk.length);
  fr=walk[index];im=gait.im;phase=e.running?'run':'walk';
 }else if(e.recovering>0){index=0;phase='recovery';}
 fr??=art.frames[index];
 const [nativeX,nativeY]=fr.hand,L=length(weapon);
 // Presentation sockets only. Shared swing/weapon-contact metadata stays unchanged.
 const offsets=!reaction?.wake493&&weapon==='pipe'?(phase==='walk'||phase==='run'?[[0,0],[0,0],[0,1],[0,0],[0,0],[13.5,0],[0,0],[0,0]]:[[0,0],[0,3],[0,0],[0,2],[0,6],[-1,0],[0,1],[0,-5]]):null;
 const [dx,dy]=offsets?.[index]??(weapon==='knife'&&(phase==='walk'||phase==='run')&&index===5?[13.5,0]:[0,0]),x=nativeX+dx,y=nativeY+dy;
 c.save();
 c.translate(0,lift);c.rotate(tilt);
 if(e.hitFlash>0||e.armorFlash211>0)c.filter='brightness(1.25)';
 c.drawImage(im,...fr.rect,-fr.ax*fr.scale,-fr.ay*fr.scale,fr.rect[2]*fr.scale,fr.rect[3]*fr.scale);
 prop(c,weapon,x,y,angle);
 fingers(c,im,fr,x,y,weapon==='pipe');
 c.restore();
 e.weaponVisualGrip={weapon,hand:fr.hand,visualHand:[x,y],visualOnly480:true,recovery493:!!reaction?.wake493,nativeGuard493:!!reaction?.nativeGuard493,length:L,index,phase,angle,tilt,lift,tip:[x+Math.cos(angle)*L,y+Math.sin(angle)*L]};
 return true;
};
})(globalThis);
