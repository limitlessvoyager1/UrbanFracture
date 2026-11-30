(function(root){
'use strict';
const N=root.NeonCombat,S=root.PolishedSprites,K=N.ForestGrab501;
if(typeof root.Image!=='function'||!S)return;
const assets={};
const front550=new Image(),dog550=new Image(),rear551=new Image();
const rearRoots551=[[195, 480], [193, 480], [220, 480], [190, 488], [216, 488], [209, 488]];
S.ready=Promise.all([S.ready,new Promise((ok,fail)=>{rear551.onload=ok;rear551.onerror=()=>fail(new Error('Forest551 rear art unavailable'));rear551.src='assets/repair551/forest-rear-hold.webp';})]);
S.ready=Promise.all([S.ready,new Promise((ok,fail)=>{dog550.onload=ok;dog550.onerror=()=>fail(new Error('Gunner550 hold art unavailable'));dog550.src='assets/repair550/gunner-hold.webp';})]);
S.ready=Promise.all([S.ready,new Promise((ok,fail)=>{front550.onload=ok;front550.onerror=()=>fail(new Error('Forest550 front art unavailable'));front550.src='assets/repair550/forest-front-hold.webp';})]);
const keys=Object.keys(K.frames);
S.ready=Promise.all([S.ready,...keys.map(key=>new Promise((ok,fail)=>{
 const im=(globalThis.UFStartupArtwork?.createImage() ?? new Image());
 im.onload=()=>{assets[key]=im;ok();};
 im.onerror=()=>fail(new Error('Forest grapple art failed to load: '+key));
 im.src='assets/forest-grab501/'+key+'.avif';
}))]);
function current(g,q){
 if(q.phase==='hold'){
  const n=(g.time-q.contact)*60;
  return [q.rear?'rearHold':'frontHold',n<12?0:1+Math.floor((n-12)/14)%2];
 }
 if(q.phase==='escape'){
  // The existing 23-frame release owns three authored poses, not just its end.
  const n=(g.time-q.escapeAt)*60;
  return [q.rear?'rearHold':'frontHold',n<6?3:n<14?4:5];
 }
 if(q.phase==='throw')return [q.key,K.frame(q.key,q.action.t*60)];
 return null;
}
function eligible519(g){
 const q=g.forestGrab501,p=g.player,v=q?.victim;
 // This atlas depicts ordinary unarmed Marcus only. Never repaint a worker,
 // alternate skin, weapon carrier or boss with the sheet's different identity.
 if(!q||p?.type!=='forest'||v?.type!=='thug'||!N.Street209?.is(v)||N.Workers233?.is(v)||
    v.prisonGuard224||v.labWorker166||v.sterlingGuard152||v.yachtBodyguard195||v.team370||
    v.variant||v.skin||v.weapon||v.heldWeapon248||!g.enemies.includes(v)||p.act!==q.action)return false;
 if(!['hold','throw','escape'].includes(q.phase))return false;
 if(q.phase!=='escape'&&v.forestLock125!==q.action)return false;
 if(Math.abs(p.x-q.fromX)>2||Math.abs(p.y-q.groundY)>2)return false;
 // Release unlocks the victim before its last pose. Once the real actor moves,
 // resume individual rendering instead of leaving a stationary visual double.
 if(q.phase==='escape'&&(Math.abs(v.x-q.origin)>2||Math.abs(v.y-q.groundY)>2))return false;
 return true;
}
function frontEligible550(g){const q=g.forestGrab501;return eligible519(g)&&!q.rear&&['hold','escape'].includes(q.phase)&&Math.abs((q.victim.x-q.fromX)*q.dir-115*.385)<=5;}
function rearEligible551(g){const q=g.forestGrab501;return eligible519(g)&&q.rear&&['hold','escape'].includes(q.phase)&&Math.abs((q.victim.x-q.fromX)*q.dir-41)<=5;}
function paired(c,g,f){
 const q=g.forestGrab501;
 if(!eligible519(g))return false;
 const p=g.player,v=q.victim;
 if(f!==p&&f!==v&&f!==g.gunner125)return false;
 const pose=current(g,q);
 if(!pose||!assets[pose[0]])return false;

 const [key,index]=pose;
 const rearArt551=rearEligible551(g)&&rear551.naturalWidth;
 if(rearArt551||frontEligible550(g)&&front550.naturalWidth){
  // The replacement contains two people, not the companion. Keep Native dog movement visible.
  if(f===g.gunner125){
   if(q.phase!=='hold'||f.z||!dog550.naturalWidth)return false;
   const n=Math.floor((g.time-q.contact)*4.5)%2,scale=root.WrestlingArena?.ringScale(g,f.y)??1;
   c.save();c.translate(f.x-g.camera,f.y);c.scale(f.dir*scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   const dogScale552=.18,dogRoot552=[990,1014][n]-64/dogScale552;c.drawImage(dog550,1086*n,0,1086,724,-dogRoot552*dogScale552,-604*dogScale552,1086*dogScale552,724*dogScale552);c.restore();return true;
  }
  if(f!==p)return true;
  const scale=root.WrestlingArena?.ringScale(g,q.groundY)??1;
  c.save();c.translate(q.fromX-g.camera,q.groundY);c.scale(q.dir*scale,scale);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const x of [0,(v.x-q.fromX)*q.dir]){c.fillStyle='#060b1699';c.beginPath();c.ellipse(x,2,24,5,0,0,2*Math.PI);c.fill();}
  const root551=rearArt551?rearRoots551[index]:[130,480];
  if(root.HeroSize562)root.HeroSize562.drawForestComposite562(c,rearArt551?rear551:front550,512*(index%3),512*Math.floor(index/3),512,512,-root551[0]*.385,-root551[1]*.385,512*.385,512*.385,g,q);else c.drawImage(rearArt551?rear551:front550,512*(index%3),512*Math.floor(index/3),512,512,-root551[0]*.385,-root551[1]*.385,512*.385,512*.385);
  c.restore();return true;
 }

 const hold=key==='frontHold'||key==='rearHold';
 if(f===g.gunner125&&!hold&&!(key==='spine'&&index<2||key==='poison'&&index===0||key==='kick'&&index===0||key==='stab'&&(index===0||index>=7)))return false;
 if(f!==p)return true;
 const im=assets[key],w=im.naturalWidth/3,h=im.naturalHeight/Math.ceil(K.frames[key].length/3);
 const scale=root.WrestlingArena?.ringScale(g,q.groundY)??1;
 c.save();
 c.translate(Math.round(q.fromX-g.camera),Math.round(q.groundY));
 c.scale(q.dir*scale,scale);
 c.imageSmoothingEnabled=true;
 for(const x of [0,(v.x-q.fromX)*q.dir]){
  c.fillStyle='#060b1699';
  c.beginPath();c.ellipse(x,2,24,5,0,0,2*Math.PI);c.fill();
 }
 const width=305,height=286*width/360,ground=268*width/360;
 if(root.HeroSize562)root.HeroSize562.drawForestComposite562(c,im,w*(index%3),h*Math.floor(index/3),w,h,-48,-ground,width,height,g,q);else c.drawImage(im,w*(index%3),h*Math.floor(index/3),w,h,-48,-ground,width,height);
 c.restore();
 return true;
}
const draw=S.draw;
S.draw=function(c,f,t,...args){
 const pose=f.forestPose177;
 if(f.type==='forest'&&f.act?.name==='forestThrow501'&&pose?.action===f.act){
  // The original enemy remains rendered for classes outside the paired sheet.
  const old=f.act.grapple177;
  f.act.grapple177=true;
  try{return draw.call(this,c,f,t,...args);}
  finally{if(old===undefined)delete f.act.grapple177;else f.act.grapple177=old;}
 }
 if(f.forestLock125?.name==='gunnerHold501'&&!f.down){
  c.save();
  c.transform(1,0,Math.sin(t*22)*.13-.1,1,0,0);
  const out=draw.call(this,c,f,t,...args);
  c.restore();
  return out;
 }
 return draw.call(this,c,f,t,...args);
};
function bolt(c,g,f){
 const q=g.forestGrab501,b=f.forestBolt501;
 if(!b||b.until<=g.time||f===g.player||q?.victim===f&&f.type==='thug')return;
 c.save();
 c.strokeStyle='#b88e50';
 c.lineWidth=2;
 c.beginPath();
 const x=f.x-g.camera+8*b.dir,y=f.y-23;
 c.moveTo(x,y);c.lineTo(x-24*b.dir,y-22);c.stroke();
 c.restore();
}
root.ForestGrabView501={rear551,rearRoots551,rearEligible551,dog550,front550,frontEligible550,paired,bolt,sample519(g){return eligible519(g)?current(g,g.forestGrab501):null;}};
})(globalThis);
