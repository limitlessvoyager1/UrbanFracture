/* Current complete bodies; install after gait359 and BEFORE backup-view365's one body policy. */
(function(r){'use strict';const S=r.PolishedSprites,previous=S.draw,images={navy:[],burgundy:[]};
// One anatomical scale per outfit, measured against the previous 369 idle's
// 417 opaque rows. Pose-specific sole registration never stretches a body.
const registration={navy:{height:688,soles:[[183.5,698],[155.5,546],[125,547],[194.5,707]]},burgundy:{height:707,soles:[[182.5,711],[158,564],[132,557],[201.5,706]]}},referenceScale=151.8/416,targetHeight=r.NeonCombat?.Broxton179?.bodyPolicy.standingHeight??417*referenceScale,targetSole=[-39*referenceScale,-referenceScale];
const ready=Promise.all(Object.keys(images).flatMap(outfit=>[0,1,2,3].map(index=>new Promise((yes,no)=>{const im=images[outfit][index]=new Image();im.onload=yes;im.onerror=()=>no(Error('Missing Broxton497 HD pose '+outfit+'/'+index));im.src='assets/broxton497/'+outfit+'-'+index+(outfit==='burgundy'?'-review':'')+'.webp?v=497hd1';}))));S.ready=Promise.all([S.ready,ready]);
const reactions=r.BroxtonReactions513Data;
const atlases={reaction:reactions,recovery:reactions?.recovery,combat:reactions?.combat};
const atlasImages={};
for(const [name,atlas] of Object.entries(atlases)){
 if(!atlas)continue;
 const loaded=new Promise((resolve,reject)=>{
  const im=atlasImages[name]=new Image();
  im.onload=resolve;
  im.onerror=()=>reject(Error('Missing Broxton '+name+' artwork'));
  im.src=atlas.src;
 });
 S.ready=Promise.all([S.ready,loaded]);
}
function reaction(f){
 if(f.type!=='broxton'||f.pairVisual)return null;
 if(f.flight)return 3;
 if(f.hp<=0||f.down)return null;
 if(f.shock>0)return 0;
 if(f.heldBy)return 2;
 if(f.stun)return f.hitFlash>.035?0:1;
 return null;
}
function drawAtlas(c,f,time,name,index){
 const im=atlasImages[name];
 if(index==null||!im?.naturalWidth)return false;
 const outfit=r.NeonCombat.Broxton179.outfit179(f),p=atlases[name].frames[outfit][index];
 const shocked=name==='reaction'&&f.shock>0&&!f.flight;
 c.save();
 try{
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  if(f.hitFlash>0||f.blockFlash>0)c.filter='brightness(1.22)';
  if(shocked)c.translate(Math.sin(time*70)*2,0);
  c.drawImage(im,...p.rect,-p.anchor[0]*p.scale,-p.anchor[1]*p.scale,p.rect[2]*p.scale,p.rect[3]*p.scale);
  if(shocked){
   c.strokeStyle='#a8ebff';
   c.lineWidth=1.4;
   for(let i=0;i<3;i++){
    const x=-28+i*26,wave=Math.sin(time*37+i)*3;
    c.beginPath();
    c.moveTo(x,-117);
    c.lineTo(x+8+wave,-95);
    c.lineTo(x-3,-77);
    c.lineTo(x+9,-54);
    c.stroke();
   }
  }
 }finally{c.restore();}
 return true;
}
function drawRecovery(c,f,time){
 if(f.pairVisual||f.flight||(!f.down&&f.hp>0))return false;
 const remaining=f.downTotal-f.downAge;
 if(f.hp>0&&remaining<=.10&&drawAtlas(c,f,time,'combat',3))return true;
 let index=1;
 if(f.hp>0&&remaining<=.24)index=3;
 else if(f.hp>0&&remaining<=.48)index=2;
 else if(f.downAge<.28&&!f.noBounce)index=0;
 return drawAtlas(c,f,time,'recovery',index);
}
function drawPose(c,f,time,q){
 const index={'front-guard':0,'uppercut-windup':0,uppercut:1,'uppercut-recovery':0,
  takeoff:3,tuck:2,extend:3,land:3}[q.phase];
 return drawAtlas(c,f,time,'combat',index)||paint(c,f,q);
}
function pose(f){if(f.type!=='broxton'||f.hp<=0||f.down||f.flight||f.stun||f.shock||f.heldBy||f.hold||f.pairVisual||f.heldWeapon248)return null;const a=f.act;if(a){const frame=a.t*60;return a.name==='broxCombo179'&&a.combo===3?{id:frame>=10&&frame<28?'hd/3':'hd/0',index:frame>=10&&frame<28?3:0,phase:frame<10?'uppercut-windup':frame<28?'uppercut':'uppercut-recovery'}:null;}if(f.blocking||f.blockFlash>0||f.guarding>0||f.counter248)return{id:'hd/0',index:0,phase:'front-guard'};if(f.jump){const u=Math.max(0,Math.min(1,1-f.jump/.68)),index=u<.15?1:u<.70?2:u<.88?0:1;return{id:'hd/'+index,index,phase:u<.15?'takeoff':u<.70?'tuck':u<.88?'extend':'land'};}if(!f.walk)return{id:'hd/0',index:0,phase:'idle'};return null;}
function paint(c,f,q){const outfit=r.BroxtonCostume?.hooded(f)?'burgundy':'navy',im=images[outfit][q.index];if(!im?.naturalWidth)return false;const data=registration[outfit],k=targetHeight/data.height,[sx,sy]=data.soles[q.index],x=targetSole[0]-sx*k,y=targetSole[1]-sy*k;c.save();try{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(f.hitFlash>0)c.filter='brightness(1.22)';c.drawImage(im,x,y,im.naturalWidth*k,im.naturalHeight*k);}finally{c.restore();}return true;}
S.draw=function(c,f,time,...args){
 if(f.type==='broxton'&&(drawRecovery(c,f,time)||drawAtlas(c,f,time,'reaction',reaction(f))))return true;
 const q=pose(f);
 if(q?.phase==='idle'&&r.BroxtonGait359?.idle(c,f,time))return true;
 if(q&&drawPose(c,f,time,q))return true;
 return previous.call(this,c,f,time,...args);
};
r.BroxtonView497={ready,images,registration,targetHeight,targetSole,pose,paint,reaction};
})(globalThis);
