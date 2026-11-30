
(function(root){'use strict';const S=root.PolishedSprites,pre=S.draw,N=root.NeonCombat,defs=[['assets/sprites/niko-motion185.webp',4,4],['assets/sprites/niko-grapples185.webp',4,3]],sheets=[],ready=[];
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
function isolate(im,x,y,w,h){const c=canvas(w,h),p=c.getContext('2d',{willReadFrequently:true});p.drawImage(im,x,y,w,h,0,0,c.width,c.height);const d=p.getImageData(0,0,c.width,c.height),data=d.data,W=c.width,H=c.height,seen=new Uint8Array(W*H),queue=new Int32Array(W*H);let largest=[];for(let i=0;i<seen.length;i++){if(seen[i]||data[i*4+3]<65)continue;let head=0,tail=0;queue[tail++]=i;seen[i]=1;while(head<tail){const at=queue[head++],xx=at%W;for(const q of[xx?at-1:-1,xx<W-1?at+1:-1,at>=W?at-W:-1,at+W<W*H?at+W:-1])if(q>=0&&!seen[q]&&data[q*4+3]>65){seen[q]=1;queue[tail++]=q;}}if(tail>largest.length)largest=Array.from(queue.subarray(0,tail));}const mask=new Uint8Array(W*H);let l=W,r=0,t=H,b=0;for(const i of largest){mask[i]=1;l=Math.min(l,i%W);r=Math.max(r,i%W);t=Math.min(t,Math.floor(i/W));b=Math.max(b,Math.floor(i/W));}for(let i=0;i<seen.length;i++)data[i*4+3]=mask[i]?255:0;p.putImageData(d,0,0);const out=canvas(r-l+1,b-t+1);out.getContext('2d').drawImage(c,l,t,out.width,out.height,0,0,out.width,out.height);return{image:out,w:out.width,h:out.height};}
for(const [url,cols,rows]of defs){const sheet={frames:[],scale:1};sheets.push(sheet);ready.push(new Promise(resolve=>{const im=new Image();im.onload=()=>{const w=im.naturalWidth/cols,h=im.naturalHeight/rows;for(let i=0;i<cols*rows;i++){let x=i%cols*w,y=Math.floor(i/cols)*h,ww=w;if(sheets.indexOf(sheet)===0&&i===14)ww=w*1.20;sheet.frames.push(isolate(im,x,y,Math.min(ww,im.naturalWidth-x),h));}sheet.scale=150/sheet.frames[0].h;resolve(true)};im.onerror=()=>resolve(false);im.src=url;}));}
// Canonical dress costume: lossless source frames, one anatomical scale.
const identity538=new Image();ready.push(new Promise(done=>{identity538.onload=()=>done(true);identity538.onerror=()=>done(false);identity538.src='assets/niko538/identity-six.webp';}));
function identityFrame538(c,index){if(!identity538.naturalWidth)return false;const k=150/491,x=index%3*512,y=Math.floor(index/3)*512;c.save();c.imageSmoothingEnabled=true;c.drawImage(identity538,x,y,512,512,-250*k,-500*k,512*k,512*k);c.restore();return true;}
const motion540Data={"src":"assets/repair540/nikoMotion.webp","frames":[{"rect":[99,49,135,278],"ax":36.95255474452555,"ay":151.09489051094891,"opaqueHeight":274,"scale":0.5474452554744526,"w":73.9051094890511,"h":152.1897810218978},{"rect":[354,50,184,276],"ax":50.36496350364963,"ay":150,"opaqueHeight":272,"scale":0.5474452554744526,"w":100.72992700729927,"h":151.09489051094891},{"rect":[682,50,191,277],"ax":52.28102189781022,"ay":150.54744525547446,"opaqueHeight":273,"scale":0.5474452554744526,"w":104.56204379562044,"h":151.64233576642334},{"rect":[991,64,201,262],"ax":55.01824817518248,"ay":142.33576642335765,"opaqueHeight":258,"scale":0.5474452554744526,"w":110.03649635036496,"h":143.43065693430657},{"rect":[56,373,204,242],"ax":55.83941605839416,"ay":131.38686131386862,"opaqueHeight":238,"scale":0.5474452554744526,"w":111.67883211678831,"h":132.4817518248175},{"rect":[363,376,208,241],"ax":56.934306569343065,"ay":130.83941605839416,"opaqueHeight":237,"scale":0.5474452554744526,"w":113.86861313868613,"h":131.93430656934308},{"rect":[660,379,248,237],"ax":67.88321167883211,"ay":128.64963503649636,"opaqueHeight":233,"scale":0.5474452554744526,"w":135.76642335766422,"h":129.74452554744525},{"rect":[987,372,205,245],"ax":56.113138686131386,"ay":133.02919708029196,"opaqueHeight":241,"scale":0.5474452554744526,"w":112.22627737226277,"h":134.12408759124088},{"rect":[48,661,211,227],"ax":57.75547445255474,"ay":123.17518248175182,"opaqueHeight":223,"scale":0.5474452554744526,"w":115.51094890510949,"h":124.27007299270073},{"rect":[343,656,220,232],"ax":60.21897810218978,"ay":125.91240875912409,"opaqueHeight":228,"scale":0.5474452554744526,"w":120.43795620437956,"h":127.00729927007299},{"rect":[669,689,212,200],"ax":58.02919708029197,"ay":108.3941605839416,"opaqueHeight":196,"scale":0.5474452554744526,"w":116.05839416058394,"h":109.48905109489051},{"rect":[997,648,208,241],"ax":56.934306569343065,"ay":130.83941605839416,"opaqueHeight":237,"scale":0.5474452554744526,"w":113.86861313868613,"h":131.93430656934308},{"rect":[52,950,257,193],"ax":70.34671532846716,"ay":104.56204379562044,"opaqueHeight":189,"scale":0.5474452554744526,"w":140.6934306569343,"h":105.65693430656934},{"rect":[374,945,200,241],"ax":54.74452554744526,"ay":130.83941605839416,"opaqueHeight":237,"scale":0.5474452554744526,"w":109.48905109489051,"h":131.93430656934308},{"rect":[645,1078,282,81],"ax":77.18978102189782,"ay":43.24817518248175,"opaqueHeight":77,"scale":0.5474452554744526,"w":154.37956204379563,"h":44.34306569343066},{"rect":[1010,997,190,163],"ax":52.00729927007299,"ay":88.13868613138686,"opaqueHeight":159,"scale":0.5474452554744526,"w":104.01459854014598,"h":89.23357664233576}],"scaleRule":"one150unit standing anatomical scale; no per-pose height normalization"},motion540Image=new Image();ready.push(new Promise(done=>{motion540Image.onload=()=>done(true);motion540Image.onerror=()=>done(false);motion540Image.src=motion540Data.src;}));
function motion540(c,i){const q=motion540Data.frames[i];if(!q||!motion540Image.naturalWidth)return false;c.save();c.imageSmoothingEnabled=true;c.drawImage(motion540Image,...q.rect,-q.ax,-q.ay,q.w,q.h);c.restore();return true;}
function frame(c,s,i){if(s===0&&(i===0||i===11)&&identityFrame538(c,i===11?2:0))return true;if(s===0&&motion540(c,i))return true;const sheet=sheets[s]?.frames[i]?sheets[s]:sheets[0],f=sheet?.frames[i]||sheets[0]?.frames[0];if(!f)return true;const k=sheet.scale;c.imageSmoothingEnabled=false;c.drawImage(f.image,-f.w*k/2,-f.h*k,f.w*k,f.h*k);return true}
// Source anchors follow the weighted side of the stance, with one foot baseline.
const newFrames=[
 ['h0',130,150/401,291,102], ['h1',258,150/674,572,157],
 ['h2',142,150/682,537,282], ['h3',77,150/401],
 ['h4',75,150/397,286,191], ['h5',225,139/680],
 ['h6',138,150/400], ['h7',134,150/400],
 ['h8',83,150/400],
 ['e0',166,150/570], ['e1',176,150/570],
 ['e2',155,150/570], ['e3',188,150/570]
].map(([name,x,k,contactX,contactY])=>{
 const im=new Image();
 ready.push(new Promise(resolve=>{im.onload=()=>resolve(true);im.onerror=()=>resolve(false);im.src='assets/niko-combo/'+name+'.webp';}));
 return {im,x,k,contactX,contactY};
});
function authored(c,index,dx=0,contactY=null){
 const {im,x,k}=newFrames[index];
 if(!im.complete||!im.naturalWidth)return false;
 c.imageSmoothingEnabled=true;
 const width=im.naturalWidth, height=im.naturalHeight, left=dx-x*k, top=-height*k;
 const seam=contactY===null?null:newFrames[index].contactY;
 if(seam==null)c.drawImage(im,left,top,width*k,height*k);
 else{
  const align=N.clamp(contactY,top+seam*k-26,top+seam*k+26);
  const shoulder=Math.min(seam-1,height*.17);
  const shoulderY=top+shoulder*k;
  c.drawImage(im,0,0,width,shoulder,left,top,width*k,shoulderY-top);
  c.drawImage(im,0,shoulder,width,seam-shoulder,left,shoulderY,width*k,align-shoulderY);
  c.drawImage(im,0,seam,width,height-seam,left,align,width*k,-align);
 }
 return true;
}
const blitzImage=new Image();
ready.push(new Promise(resolve=>{
 blitzImage.onload=()=>resolve(true);
 blitzImage.onerror=()=>resolve(false);
 blitzImage.src='assets/niko-blitz527/hero.webp';
}));
const blitzFrames=[
 [130,100,244,386,130],[639,46,222,371,129],[1083,36,369,452,174],
 [60,563,374,425,216],[632,551,266,438,115],[1143,600,312,389,107]
];
const blitzFallback=[8,12,5,8,0,10];
function drawBlitz(c,index){
 if(!blitzImage.naturalWidth)return frame(c,0,blitzFallback[index]);
 const [x,y,w,h,anchor]=blitzFrames[index],k=.36;
 c.imageSmoothingEnabled=true;
 c.drawImage(blitzImage,x,y,w,h,-anchor*k,-h*k,w*k,h*k);
 return true;
}
const followupImage=new Image();
ready.push(new Promise(resolve=>{
 followupImage.onload=()=>resolve(true);
 followupImage.onerror=()=>resolve(false);
 followupImage.src='assets/niko-blitz528/followups.webp';
}));
const followupFrames=[
 [10,45,114,145,62],[143,39,116,151,62],[275,39,120,151,54],
 [411,20,115,170,61],[566,31,73,159,39]
];
function drawBlitzFollowup(c,index){
 if(!followupImage.naturalWidth)return index===4?frame(c,0,12):drawBlitz(c,2);
 const [x,y,w,h,anchor]=followupFrames[index];
 c.imageSmoothingEnabled=true;
 c.drawImage(followupImage,x,y,w,h,-anchor,-h,w,h);
 return true;
}
function authoredNiko(c,f,t,scale){
 const a=f.act;
 const index=a?.name==='chargeHold130'?5:f.nikoPose185?.sheet===2?f.nikoPose185.index:null;
 if(index===null||f.hp<=0||f.down||f.stun||f.flight||f.shock||f.heldBy)return false;
 let dx=0, contactY=null;
 const contact=a?.contact185,frame=newFrames[index];
 if(a?.kind185==='combo'&&frame?.contactX&&contact&&t<contact.until){
  const target=contact.target, scaleX=scale||N.Forest125.scale(f);
  const ratio=Math.min(1.3,N.Forest125.scale(target)/scaleX);
  const points={'lead-palm':[-5,-91],'rear-palm':[-8,-90],'gut-kick':[-12,-65],'heel-drop':[-25,-105]};
  const [edge,height]=points[contact.kind];
  dx=N.clamp((target.x-f.x)*a.dir185/scaleX+edge*ratio-(frame.contactX-frame.x)*frame.k,-66,28);
  contactY=(target.y-f.y)/scaleX+height*ratio;
 }
 return authored(c,index,dx,contactY);
}
function reaction(c,f,t,draw){if(root.EnemyFeedbackView497?.canonicalMarcus539?.(f)||root.DowntownView348?.bodyInfo539(f))return false;
 const q=f.nikoReact185;
 if(!q||q.until<=t||f.flight||f.heldBy||f.pairVisual||f.act)return false;
 const age=t-q.at;
 if(q.kind==='heel-drop'&&!f.down)return false;
 const remaining=f.downTotal-f.downAge;
 if(q.kind==='heel-drop'&&age>=.068&&(f.type!=='thug'||remaining<=.49)){
  const rise=f.hp>0?[.07,.15,.24,.36,.49].findIndex(end=>remaining<end):-1;
  const stage={index:rise<0?1:6-rise,dir:-q.dir};
  if(root.BroxtonChokeslam497View?.proneVictim(c,f,stage))return true;
 }
 // Use character-specific art for Marcus. For other enemies, retain their own rendered body.
 if(f.type==='thug'&&!f.npcIdentity&&f.dir===-q.dir&&(q.kind!=='heel-drop'||f.hp<=0||remaining>.49)){
  const i=q.kind==='lead-palm'?9:q.kind==='rear-palm'||q.kind==='palms'?10:q.kind==='gut-kick'||age<.068?11:12;
  c.save();c.scale(-1,1);
  const result=authored(c,i);
  c.restore();if(result)return true;
 }
 if(q.kind==='heel-drop'&&age>=.09)return false;
 const gut=q.kind==='gut-kick'||q.kind==='heel-drop';
 const blend=q.kind==='gut-kick'?Math.min(1,(q.until-t)/.11):gut?1:Math.min(1,(q.until-t)/.12);
 const facing=q.dir*f.dir;
 c.save();
 if(gut)c.transform(1,0,facing*.33*blend,1-.31*blend,0,0);
 else c.transform(1,0,-facing*(q.kind==='lead-palm'?.10:.21)*blend,1,0,0);
 try{draw();return true;}finally{c.restore();}
}
function niko(c,f,t){const a=f.act;let pose=f.nikoPose185;if(f.hp<=0||f.down){const down=f.downAge||0;pose={sheet:0,index:down<.26?13:f.hp>0&&down>(f.downTotal||1.5)-.40?15:14};}else if(f.flight||f.shock||f.stun)pose={sheet:0,index:13};else if(f.heldBy||f.pairVisual)pose={sheet:0,index:13};else if(a?.grip124&&f.gripPose124?.phase==='PIVOT STEP'){c.save();if(f.gripPose124.turn>=.5)c.scale(-1,1);try{return frame(c,0,f.gripPose124.stepFrame<3?1:2);}finally{c.restore();}}else if(a?.name==='gripTransition124'||f.hold&&!a)pose={sheet:1,index:0};else if(!pose){if(f.blocking||t<=f.catchUntil)pose={sheet:0,index:11};else if(f.jump)pose={sheet:0,index:12};else if(a?.name==='chargeHold130')pose={sheet:0,index:f.walk?1+Math.floor((f.walkPhase||0)*2)%2:8};else if(f.walk)pose={sheet:0,index:f.running?3+Math.floor((f.runPhase||0)*2)%2:1+Math.floor((f.walkPhase||0)*2)%2};else pose={sheet:0,index:f.idleSmirk185?11:0};}return frame(c,pose.sheet,pose.index);}
S.draw=function(c,f,t,scale){if(f.type==='niko'){
 const pose=f.nikoPose185;
 if(pose&&pose.sheet>=3&&f.hp>0&&!f.down&&!f.stun&&!f.flight&&!f.shock&&!f.heldBy)
  return pose.sheet===4?drawBlitzFollowup(c,pose.index):drawBlitz(c,pose.index);
 return authoredNiko(c,f,t,scale)||niko(c,f,t);
}const q=f.injuries185,arm=q?.arm?.until>t,leg=q?.leg?.until>t;if((arm||leg)&&f.hp>0&&!f.down&&!f.flight&&!f.heldBy&&!f.pairVisual){c.save();if(leg&&f.walk)c.rotate(Math.max(0,Math.sin((f.walkPhase||0)*Math.PI*2))*.022);const r=pre(c,f,t,scale);c.restore();return r;}return pre(c,f,t,scale)};
function portrait(c,x,y,size){if(identity538.naturalWidth){c.fillStyle='#17273c';c.fillRect(x,y,size,size);c.drawImage(identity538,198,8,112,126,x,y,size,size);return true;}const f=sheets[0].frames[0];if(!f)return false;c.fillStyle='#17273c';c.fillRect(x,y,size,size);c.drawImage(f.image,f.w*.36,0,f.w*.58,f.h*.29,x,y,size,size);return true;}
function status(c,g,f,x,y,z,scale){const q=f.injuries185;if(!q||f.hp<=0)return;let n=0;for(const[key,color,label]of[['arm','#ffba75','A'],['leg','#8be0e8','L'],['concussion','#ffe579','C']]){if(q[key]?.until<=g.time||!q[key])continue;c.save();c.translate(x+(n++-1)*13,y-z-164*scale);c.fillStyle='#101c2c';c.fillRect(-6,-6,12,12);c.strokeStyle=color;c.strokeRect(-6,-6,12,12);c.fillStyle=color;c.font='bold 9px monospace';c.textAlign='center';c.fillText(label,0,3);c.restore();}if(q.concussion?.until>g.time&&!f.down&&!f.flight){c.save();c.fillStyle='#ffe579';for(let i=0;i<3;i++){const a=g.time*8+i*Math.PI*2/3,xx=x+Math.cos(a)*17,yy=y-z-151*scale+Math.sin(a)*4;c.fillRect(xx-2,yy-2,4,4);c.fillRect(xx-4,yy-.5,8,1);}c.restore();}}
function effects(c,g){
 const p=g.player,w=p.nikoBlitzWindow,e=w?.target;
 if(!e||!e.stun||g.time>=w.until||e.hp<=0||e.down||e.flight)return;
 const scale=N.Forest125.scale(e),x=e.x-g.camera,y=e.y-160*scale;
 c.save();
 c.fillStyle='#9ff2ff';
 for(const [dx,dy] of [[-9,1],[1,-6],[10,2]]){
  c.save();c.translate(x+dx*scale,y+dy*scale);c.rotate(Math.PI/4);
  c.fillRect(-2,-2,4,4);c.restore();
 }
 c.restore();
}
const snapAtlases={
 pair:[108,105,85,90,91,101,87,61],
 hero:[116,115,119,123,80,72,72,113]
};
for(const [family,anchors] of Object.entries(snapAtlases)){
 snapAtlases[family]=anchors.map((anchor,index)=>{
  const image=new Image();
  ready.push(new Promise(resolve=>{
   image.onload=()=>resolve(true);
   image.onerror=()=>resolve(false);
   image.src='assets/niko-arm-snap/'+family+'-'+index+'.webp';
  }));
  return {image,anchor};
 });
}
// Early counter owners bypass drawActor. Calibrate their existing paired canvas
// around the pair midpoint/common floor; never move Native actors or sockets.
const counterScale562=()=>1.10*(root.HeroSize562?.factor({type:'niko'})??(1/1.10));
function counterOrigin562(p,v,paired,k){return paired?(p.x+v.x)/2+(p.x-v.x)/2*k:p.x;}
function snapCounter(c,g,f,drawVictim){
 const p=g.player,a=p.act,v=a?.victim;
 if(!a?.definition248?.nikoSnap||(f!==p&&f!==v)||p.hp<=0||!g.enemies.includes(v))return false;
 const frame=a.t*60+1e-7,index=N.Counter248.nikoSnapPose(frame);
 const paired=v.type==='thug'&&!v.npcIdentity&&(frame<56||frame<64&&v.down>0);
 const calibration=counterScale562(),scale=N.Forest125.scale(p)*(g.zone===11?1.12:1)*calibration;
 const row=snapAtlases[paired?'pair':'hero'][index];
 if(!row.image.complete||!row.image.naturalWidth)return false;
 if(f===v){
  if(paired)return true;
  if(frame>=56||v.pairVisual?.action!==a)return false;
  c.save();
  c.translate(v.x-g.camera,v.y);
  const vk=root.NightshadeWorld348.visualFighterScale(v,g);
  c.scale(-a.dir248*vk,vk);
  if(index>=6)c.rotate(-.75);
  else if(index>=2&&index<=5)c.transform(1,0,.46,.78,0,0);
  try{drawVictim();}finally{c.restore();}
  return true;
 }
 const k=150/(paired?318:390),im=row.image;
 c.save();
 c.translate(counterOrigin562(p,v,paired,calibration)-g.camera,p.y);
 c.scale(a.dir248*scale,scale);
 c.imageSmoothingEnabled=true;
 c.drawImage(im,-row.anchor*k,-im.naturalHeight*k,im.naturalWidth*k,im.naturalHeight*k);
 c.restore();
 return true;
}
const forwardAtlas=[[110, 0.5154639175257731], [126, 0.4166666666666667], [121, 0.4166666666666667], [119, 0.4178272980501393], [131, 0.4155124653739612], [133, 0.414], [368, 0.18337408312958436], [110, 0.49504950495049505]].map(([anchor,scale],index)=>{
 const image=new Image();
 ready.push(new Promise(resolve=>{
  image.onload=()=>resolve(true);
  image.onerror=()=>resolve(false);
  image.src='assets/niko-forward/hero-'+index+'.webp';
 }));
 return {image,anchor,scale};
});
function forwardCounter(c,f){
 const a=f.act;
 if(f.type!=='niko'||!a?.definition248?.nikoForward)return false;
 const {image,anchor,scale}=forwardAtlas[N.Counter248.nikoForwardPose(a.t*60+1e-7)];
 if(!image.complete||!image.naturalWidth)return false;
 c.save();
 c.imageSmoothingEnabled=true;
 c.drawImage(image,-anchor*scale,-image.naturalHeight*scale,image.naturalWidth*scale,image.naturalHeight*scale);
 c.restore();
 return true;
}
const kickAtlas={};
for(const layer of ['pair','hero']){
 const image=new Image();
 kickAtlas[layer]=image;
 ready.push(new Promise(resolve=>{
  image.onload=()=>resolve(true);
  image.onerror=()=>resolve(false);
  image.src='assets/niko-kick-counter/'+layer+'.webp';
 }));
}
const kickCell={width:480,height:297,x:104,y:290,scale:.76};
const kickGrip=[[219,158],[230,159],[222,196],[215,202],[223,229],
 [232,55],[216,46],[247,164],[248,153]];
function kickCounter(c,g,f){
 const p=g.player,a=p.act,v=a?.victim;
 const catching=p.type==='niko'&&a?.name==='counterHold248'&&a.kind248==='kick';
 if((!catching&&!a?.definition248?.nikoKick)||(f!==p&&f!==v)||p.hp<=0||!g.enemies.includes(v))return false;
 if(a.nikoReleased248&&(!v.down||v.knockSerial!==a.knockSerial248)||v.fade<=0)return false;
 const index=catching?0:N.Counter248.nikoKickPose(a.t*60+1e-7);
 const paired=v.type==='thug'&&!v.npcIdentity;
 const image=kickAtlas[paired?'pair':'hero'];
 if(!image.complete||!image.naturalWidth)return false;
 const dir=a.dir248,calibration=counterScale562(),scale=N.Forest125.scale(p)*(g.zone===11?1.12:1)*calibration;
 if(f===v){
  if(paired)return true;
  // Other enemies retain their own source-textured body and ordinary knockdown.
  if(index<4||index>=9||v.pairVisual?.action!==a||!root.LegThrowView286)return false;
  const victimScale=root.NightshadeWorld348.visualFighterScale(v,g);
  const [sx,sy]=kickGrip[index];
  // Use the registered hand horizontally. The generic body uses its own limb
  // envelope, so low-resolution body textures are never stretched overhead.
  const ankle={x:p.x+dir*(sx-178)*kickCell.scale*scale,
   y:Math.max(p.y-52*victimScale,p.y+(sy-290)*kickCell.scale*scale)};
  const head={x:v.x+dir*60*victimScale,y:v.y-21*victimScale};
  c.save();
  c.translate(v.x-g.camera,v.y);
  c.scale(dir*victimScale,victimScale);
  try{
   return root.LegThrowView286.enemy(c,v,{dir,scale:victimScale,grounded:true,
    release:0,turn:1,head,ankle,frame:a.t*60,phase:a.phase248});
  }finally{c.restore();}
 }
 const {width,height,x,y,scale:k}=kickCell;
 c.save();
 c.translate(counterOrigin562(p,v,paired,calibration)-g.camera,p.y);
 c.scale(dir*scale,scale);
 c.imageSmoothingEnabled=true;
 try{
  c.drawImage(image,index%3*width,Math.floor(index/3)*height,width,height,-x*k,-y*k,width*k,height*k);
 }finally{c.restore();}
 return true;
}
const stompAtlas={};
for(const layer of ['pair','hero']){
 const image=new Image();
 stompAtlas[layer]=image;
 ready.push(new Promise(resolve=>{
  image.onload=()=>resolve(true);
  image.onerror=()=>resolve(false);
  image.src='assets/niko-stomp-counter/'+layer+'.webp';
 }));
}
function stompCounter(c,g,f){
 const p=g.player,a=p.act,v=a?.victim,layout=a?.stompView248;
 if(!a?.definition248?.nikoStomp||!layout||(f!==p&&f!==v)||p.hp<=0||!g.enemies.includes(v))return false;
 const paired=v.type==='thug'&&!v.npcIdentity&&v.fade>0&&
  (!a.nikoReleased248||v.down>0&&v.knockSerial===a.knockSerial248);
 const image=stompAtlas[paired?'pair':'hero'];
 if(!image.complete||!image.naturalWidth)return false;
 if(f===v)return paired;
 const index=N.Counter248.nikoStompPose(a.t*60+1e-7);
 if(!paired&&(index===5||index===6))return false;
 const calibration=counterScale562(),mid=paired?(p.x+v.x)/2:layout.anchor,anchor=mid+(layout.anchor-mid)*calibration,scale=layout.scale*calibration;
 const width=640,height=230;
 c.save();
 c.translate(anchor-g.camera,a.ground248);
 c.scale(a.dir248*scale,scale);
 c.imageSmoothingEnabled=true;
 try{
  c.drawImage(image,index%3*width,Math.floor(index/3)*height,width,height,-195,-222,width,height);
 }finally{c.restore();}
 return true;
}
root.NeonNikoView185={motion540,motion540Data,motion540Image,identityFrame538,identity538,ready:Promise.all(ready),sheets,frame,portrait,status,effects,reaction,snapCounter,forwardCounter,kickCounter,stompCounter};S.ready=Promise.all([S.ready,root.NeonNikoView185.ready]);
})(window);

/* Independent Niko counter body and identity-preserving victim presentation. Native248 remains authoritative. */
(function(r){'use strict';const N=r.NeonCombat,S=r.PolishedSprites,D={"revision":"niko-stomp563-v8","path":"assets/repair563/niko-stomp.png","sha256":"380da5896950f78d356e8efad3c39627179bdee36b528eb99f8d9d9703ec92bb","width":972,"height":1619,"scale":0.5084745762711864,"active":true,"status":"unpublished-candidate-not-certified","scope":"Niko independent body only. Victim/contact rig not yet accepted. One family scale from standing frame4; no per-pose height normalization.","frames":[{"index":0,"rect":[0,0,324,324],"bounds":[17,21,305,311],"height":291,"anchor":[135,312],"face":1,"hands":[278,124]},{"index":1,"rect":[324,0,324,324],"bounds":[20,23,274,311],"height":289,"anchor":[136,312],"face":1,"hands":[265,122]},{"index":2,"rect":[648,0,324,324],"bounds":[17,35,269,311],"height":277,"anchor":[140,312],"face":1,"hands":[250,165]},{"index":3,"rect":[0,324,324,324],"bounds":[30,42,267,312],"height":271,"anchor":[140,313],"face":1,"hands":[240,178]},{"index":4,"rect":[324,324,324,324],"bounds":[49,18,273,312],"height":295,"anchor":[160,313],"face":1},{"index":5,"rect":[648,324,324,324],"bounds":[32,18,304,312],"height":295,"anchor":[162,313],"face":1},{"index":6,"rect":[0,648,324,323],"bounds":[77,15,291,304],"height":290,"anchor":[180,305],"face":1},{"index":7,"rect":[324,648,324,323],"bounds":[59,22,284,306],"height":285,"anchor":[170,307],"face":-1},{"index":8,"rect":[648,648,324,323],"bounds":[61,12,220,308],"height":297,"anchor":[140,309],"face":-1,"strikeFoot":[202,197]},{"index":9,"rect":[0,971,324,324],"bounds":[59,31,278,302],"height":272,"anchor":[150,303],"face":-1,"strikeFoot":[225,301]},{"index":10,"rect":[324,971,324,324],"bounds":[61,11,225,303],"height":293,"anchor":[140,304],"face":-1,"strikeFoot":[205,198]},{"index":11,"rect":[648,971,324,324],"bounds":[42,40,278,303],"height":264,"anchor":[145,304],"face":-1,"strikeFoot":[248.14285714285714,297]},{"index":12,"rect":[0,1295,324,324],"bounds":[61,10,227,309],"height":300,"anchor":[145,310],"face":-1,"strikeFoot":[206,201]},{"index":13,"rect":[324,1295,324,324],"bounds":[41,33,270,311],"height":279,"anchor":[145,312],"face":-1,"strikeFoot":[248,307]},{"index":14,"rect":[648,1295,324,324],"bounds":[38,10,257,311],"height":302,"anchor":[150,312],"face":-1}],"catch":{"path":"assets/repair563/niko-catch.png","sha256":"c6849244a7748bbba0f653dad3356e1fbbaac283049a86f485a1689c0abbe594","width":1254,"height":1254,"frames":[{"index":0,"rect":[0,0,627,627],"bounds":[55,11,548,617],"height":607,"anchor":[300,618],"scale":0.2471169686985173,"hands":[356,177]},{"index":1,"rect":[627,0,627,627],"bounds":[56,11,548,617],"height":607,"anchor":[300,618],"scale":0.2471169686985173,"hands":[404,177]},{"index":2,"rect":[0,627,627,627],"bounds":[56,12,548,617],"height":606,"anchor":[300,618],"scale":0.2471169686985173,"hands":[438,168]},{"index":3,"rect":[627,627,627,627],"bounds":[56,12,548,617],"height":606,"anchor":[300,618],"scale":0.2471169686985173,"hands":[507,167]}]}},im=new Image(),catchImage=new Image(),textures=new Map(),records=new WeakMap();let loaded=false;
const smooth=v=>{v=N.clamp(v,0,1);return v*v*(3-2*v);},mix=(a,b,u)=>a+(b-a)*u;
function texture(i){if(textures.has(i))return textures.get(i);const isCatch=typeof i==='string',f=isCatch?D.catch.frames[Number(i.slice(6))]:D.frames[i],source=isCatch?catchImage:im,cv=document.createElement('canvas');cv.width=f.rect[2];cv.height=f.rect[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(source,...f.rect,0,0,cv.width,cv.height);const pixels=c.getImageData(0,0,cv.width,cv.height),removed=r.LegThrowView286.cleanFamily558(pixels,cv.width,cv.height);c.putImageData(pixels,0,0);const k=f.scale||D.scale,q={image:cv,x:-f.anchor[0]*k,y:-f.anchor[1]*k,w:cv.width*k,h:cv.height*k,removed};textures.set(i,q);return q;}
function worldPoint(c,x,y){const m=c.getTransform();return{x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f};}
function context(g,c,x,y,dir,k){c.translate(x-g.camera,y);c.scale(dir*k,k);}
const standingCache563=new WeakMap();
function captureStanding563(f){if(standingCache563.has(f))return standingCache563.get(f);const cv=document.createElement('canvas');cv.width=1536;cv.height=1152;const c=cv.getContext('2d',{willReadFrequently:true});c.scale(3,3);c.translate(256,360);const copy={...f,dir:1,act:null,hold:null,heldBy:null,pairVisual:null,leg286:null,legGround286:null,niko283:null,nikoGround283:null,nikoFloor185:null,reverse285:null,reverseGround285:null,grappleSession119:null,forestLock125:null,weapon:null,heldWeapon248:null,down:0,downAge:0,flight:null,jump:0,walk:0,running:false,stun:0,shock:0,hitFlash:0,blocking:false,guarding:0,hp:Math.max(1,f.hp)};S.draw(c,copy,0,1);const pixels=c.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,right=-1,bottom=-1;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(pixels[(y*cv.width+x)*4+3]>100){l=Math.min(l,x);right=Math.max(right,x);t=Math.min(t,y);bottom=Math.max(bottom,y);}if(right<=l)return null;const crop=document.createElement('canvas');crop.width=right-l+1;crop.height=bottom-t+1;crop.getContext('2d').drawImage(cv,l,t,crop.width,crop.height,0,0,crop.width,crop.height);const q={image:crop,x:l/3-256,y:t/3-360,w:crop.width/3,h:crop.height/3,head:[0,t/3-360+(bottom-t)/3*.11],profile539:'late563',identity:f.type};standingCache563.set(f,q);return q;}
const legInfoCache=new WeakMap();
function legInfo(q){if(legInfoCache.has(q))return legInfoCache.get(q);const W=q.image.width,H=q.image.height,d=q.image.getContext('2d').getImageData(0,0,W,H).data,band=Math.floor(H*.85),opaque=x=>{for(let y=band;y<H;y++)if(d[(y*W+x)*4+3]>100)return true;return false;};let right=W-1;while(right>0&&!opaque(right))right--;let left=right;while(left>0&&(opaque(left-1)||left>1&&opaque(left-2)))left--;let sole=-1,xs=[];for(let y=band;y<H;y++)for(let x=left;x<=right;x++)if(d[(y*W+x)*4+3]>100){if(y>sole){sole=y;xs=[];}if(y===sole)xs.push(x);}const ankle=[q.x+(xs.reduce((a,b)=>a+b,0)/Math.max(1,xs.length)+.5)/W*q.w,q.y+(sole+1)/H*q.h],hip=[q.x+q.w*.55,q.y+q.h*.52],knee=[mix(hip[0],ankle[0],.5),q.y+q.h*.76],len1=Math.hypot(knee[0]-hip[0],knee[1]-hip[1]),len2=Math.hypot(ankle[0]-knee[0],ankle[1]-knee[1]),contour=[];for(let x=0;x<W;x+=2){let t=0,b=H-1;while(t<H&&d[(t*W+x)*4+3]<=100)t++;while(b>=0&&d[(b*W+x)*4+3]<=100)b--;if(t<H)contour.push([q.x+x/W*q.w,q.y+t/H*q.h],[q.x+x/W*q.w,q.y+(b+1)/H*q.h]);}const value={ankle,hip,knee,len1,len2,shoe:[left,right,sole],contour};legInfoCache.set(q,value);return value;}
const layerCache563=new WeakMap();
function legLayers(q){if(layerCache563.has(q))return layerCache563.get(q);const joints=legInfo(q),W=q.image.width,H=q.image.height,innerFoot=Math.max(.44,Math.min(.60,joints.shoe[0]/W-.03)),poly=[[.48,.495],[.77,.495],[.88,.73],[1,1],[innerFoot,1],[Math.min(.54,innerFoot),.80],[.43,.62]].map(([x,y])=>[x*W,y*H]),layer=(kind)=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.drawImage(q.image,0,0);c.save();if(kind==='base')c.globalCompositeOperation='destination-out';else c.globalCompositeOperation='destination-in';c.beginPath();for(const[i,[x,y]]of poly.entries())c[i?'lineTo':'moveTo'](x,y);c.closePath();c.fill();c.restore();if(kind==='hip'){c.globalCompositeOperation='destination-in';c.beginPath();c.arc((joints.hip[0]-q.x)/q.w*W,(joints.hip[1]-q.y)/q.h*H,W*.14,0,Math.PI*2);c.fill();}if(kind==='upper'||kind==='lower'){const cut=(joints.knee[1]-q.y)/q.h*H;c.clearRect(0,kind==='upper'?cut+6:0,W,kind==='upper'?H:H&&cut-6);}return{...q,image:cv,layer:kind};};const value={base:layer('base'),upper:layer('upper'),lower:layer('lower'),hip:layer('hip')};layerCache563.set(q,value);return value;}
function paintLayer(c,q){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.image,q.x,q.y,q.w,q.h);}
function rigidBone(c,q,from,to,angle){c.save();c.translate(...to);c.rotate(angle);c.translate(-from[0],-from[1]);paintLayer(c,q);c.restore();}
function standing(s){const q=captureStanding563(s.v);if(!q)return null;const joints=legInfo(q),lean=.55*smooth((Math.abs(s.v.x-s.p.x)-100)/100),angle=s.frame<15?lean:mix(lean,-Math.PI/2,smooth((s.frame-15)/6)),turn=-angle/(Math.PI/2),rootOffset=s.a.dir248*Math.min(24,Math.max(0,85-Math.abs(s.v.x-s.p.x)))*(1-smooth(s.frame/8)),rootX=N.clamp(s.v.x+rootOffset,s.g.combatBounds.min,s.g.combatBounds.max),ca=Math.cos(angle),sa=Math.sin(angle),bottom=Math.max(...joints.contour.map(([x,y])=>sa*x+ca*y)),world=pt=>({x:rootX-s.a.dir248*s.vk*(ca*pt[0]-sa*pt[1]),y:s.v.y+s.vk*(sa*pt[0]+ca*pt[1]-bottom)-.5});return{q,turn,angle,ca,sa,bottom,world,rootX,rootOffset,...joints};}
function gripGoal(s){if(!s.f.hands||s.frame>=15)return null;const pose=standing(s);if(!pose)return null;const point=s.point(s.f.hands),hip=pose.world(pose.hip),legRadius=(pose.len1+pose.len2)*s.vk;return{point,legReach:Math.hypot(point.x-hip.x,point.y-hip.y)/legRadius};}
function sample(g){const p=g.player,a=p.act,v=a?.victim;if(!loaded||p.type!=='niko'||!a?.definition248?.nikoStomp||!a.stompView248||!v||!g.enemies.includes(v))return null;const frame=a.t*60,index=N.Counter248.nikoStompPose(frame+1e-7),catchIndex=frame<4?0:frame<8?1:frame<11?2:3,catching=frame<15,f=catching?D.catch.frames[catchIndex]:D.frames[index],textureKey=catching?'catch-'+catchIndex:index,unit=f.scale||D.scale,k=r.NightshadeWorld348.visualFighterScale(p,g)*(r.WrestlingArena?.ringScale(g,p.y)||1),dir=index<7?a.dir248:-a.dir248,point=pt=>({x:p.x+dir*(pt[0]-f.anchor[0])*unit*k,y:p.y+(pt[1]-f.anchor[1])*unit*k}),ground=r.LegThrowView286.groundBody(v),vk=r.NightshadeWorld348.visualFighterScale(v,g)*(r.WrestlingArena?.ringScale(g,v.y)||1),head=ground?{x:v.x+a.dir248*ground.head[0]*vk,y:v.y+ground.head[1]*vk}:null;const s={g,p,a,v,frame,index,textureKey,unit,f,k,dir,point,ground,vk,head};s.grip=gripGoal(s);return s;}
function drawHero(c,g,s){const {p,index,f,k,dir,point,head}=s,q=texture(s.textureKey);c.save();context(g,c,p.x,p.y,dir,k);let foot=null,hand=null;if(s.grip){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.image,q.x,q.y,q.w,q.h);const from=[(f.hands[0]-f.anchor[0])*s.unit,(f.hands[1]-f.anchor[1])*s.unit];hand={actual:s.grip.point,target:s.grip.point,source:from,delta:[0,0],reach:s.grip};}else if(f.strikeFoot&&[9,11,13].includes(index)&&head){const from=[(f.strikeFoot[0]-f.anchor[0])*D.scale,(f.strikeFoot[1]-f.anchor[1])*D.scale],to=[(head.x-p.x)/(dir*k),(head.y-p.y)/k],dx=to[0]-from[0],dy=to[1]-from[1],map=(x,y)=>{const w=smooth((y+72)/48)*smooth((x+8)/24);return[x+dx*w,y+dy*w];};r.ReverseView285.mesh(c,q,map);const at=map(...from);foot={actual:{x:p.x+dir*at[0]*k,y:p.y+at[1]*k},target:head,delta:[dx,dy],source:from};}else{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.image,q.x,q.y,q.w,q.h);}c.restore();const row={index,frame:s.frame,heroRoot:[p.x,p.y],scale:k,textureKey:s.textureKey,logicalScale:s.unit,source:s.frame<15?D.catch.path:D.path,hand,foot,removed:q.removed};records.set(g,{...records.get(g),...row});return true;}
const groundHeadCache=new WeakMap();
function groundLayers(q){if(groundHeadCache.has(q))return groundHeadCache.get(q);const W=q.image.width,H=q.image.height,at=W*.82,make=(head)=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.drawImage(q.image,0,0);c.clearRect(head?0:at,0,head?at:W,H);return{...q,image:cv};};const value={body:make(false),head:make(true)};groundHeadCache.set(q,value);return value;}
function paintGround(c,s){const q=s.ground,last=s.a.definition248.events.filter(e=>s.frame>=e[0]&&s.a.events248.has(e[0])).at(-1),age=last?s.frame-last[0]:99,amount=age<10?Math.sin(Math.PI*Math.min(1,(age+1)/11))*(last[0]===90?-.12:-.08):0;if(!amount)return paintLayer(c,q);const layers=groundLayers(q);paintLayer(c,layers.body);c.save();c.translate(...q.head);c.rotate(amount);c.translate(-q.head[0],-q.head[1]);paintLayer(c,layers.head);c.restore();}
function drawVictim(c,g,s){const {v,a,frame,vk,ground}=s;if(frame>=a.definition248.frames)return false;
 if(frame>=a.definition248.groundFrame){if(!ground)return false;c.save();context(g,c,v.x,v.y,a.dir248,vk);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';paintGround(c,s);c.restore();return true;}
 const pose=standing(s);if(!pose)return false;const {q,turn,angle,bottom,hip,knee,ankle,len1,len2,rootX,rootOffset}=pose,grip=!!s.grip;let goal=s.grip?.point;
 if(!goal){const f=D.catch.frames[3],held={x:s.p.x+a.dir248*(f.hands[0]-f.anchor[0])*f.scale*s.k,y:s.p.y+(f.hands[1]-f.anchor[1])*f.scale*s.k},rest=pose.world(ankle),u=smooth((frame-15)/6),center=pose.world(hip),radius=(len1+len2-.001)*vk;goal={x:mix(held.x,rest.x,u),y:mix(held.y,rest.y,u)};const dx=goal.x-center.x,dy=goal.y-center.y,len=Math.hypot(dx,dy);if(len>radius)goal={x:center.x+dx*radius/len,y:center.y+dy*radius/len};}
 c.save();context(g,c,rootX,v.y,-a.dir248,vk);c.translate(0,-bottom-.5/vk);c.rotate(angle);let info={frame,turn,rootOffset,grip:!!grip};
 if(goal){const m=c.getTransform(),inv=m.inverse(),target=[inv.a*(goal.x-g.camera)+inv.c*goal.y+inv.e,inv.b*(goal.x-g.camera)+inv.d*goal.y+inv.f],dx=target[0]-hip[0],dy=target[1]-hip[1],dist=Math.max(.01,Math.hypot(dx,dy)),reach=Math.min(dist,len1+len2-.001),theta=Math.atan2(dy,dx),bend=Math.acos(N.clamp((len1*len1+reach*reach-len2*len2)/(2*len1*reach),-1,1)),knees=[-1,1].map(sign=>[hip[0]+len1*Math.cos(theta+sign*bend),hip[1]+len1*Math.sin(theta+sign*bend)]),newKnee=knees.sort((aa,bb)=>pose.world(aa).y-pose.world(bb).y)[0],layers=legLayers(q),upperAngle=Math.atan2(newKnee[1]-hip[1],newKnee[0]-hip[0])-Math.atan2(knee[1]-hip[1],knee[0]-hip[0]),lowerAngle=Math.atan2(target[1]-newKnee[1],target[0]-newKnee[0])-Math.atan2(ankle[1]-knee[1],ankle[0]-knee[0]);paintLayer(c,layers.base);rigidBone(c,layers.lower,knee,newKnee,lowerAngle);rigidBone(c,layers.upper,hip,hip,upperAngle);paintLayer(c,layers.hip);const local={x:newKnee[0]+Math.cos(lowerAngle)*(ankle[0]-knee[0])-Math.sin(lowerAngle)*(ankle[1]-knee[1]),y:newKnee[1]+Math.sin(lowerAngle)*(ankle[0]-knee[0])+Math.cos(lowerAngle)*(ankle[1]-knee[1])},actual=worldPoint(c,local.x,local.y);actual.x+=g.camera;info={...info,target:goal,actual,stretch:dist/(len1+len2),source:ankle,rigidBones:true,releaseBlend:!grip};}else{c.imageSmoothingEnabled=true;c.drawImage(q.image,q.x,q.y,q.w,q.h);}c.restore();const old=records.get(g)||{};records.set(g,{...old,victim:info});return true;}
function draw(c,g,f){const s=sample(g);if(!s||(f!==s.p&&f!==s.v))return null;if(f===s.v)return true;records.delete(g);const victimDrawn=drawVictim(c,g,s),heroDrawn=drawHero(c,g,s);const record=records.get(g);if(record)record.victimDrawn=victimDrawn;return heroDrawn;}
const ready=new Promise((ok,no)=>{im.onload=()=>{if(im.naturalWidth!==D.width||im.naturalHeight!==D.height)return no(Error('Stomp563 dimensions'));loaded=true;ok(true);};im.onerror=()=>no(Error('Stomp563 artwork unavailable'));im.src=D.path;});const catchReady=new Promise((ok,no)=>{catchImage.onload=()=>catchImage.naturalWidth===D.catch.width&&catchImage.naturalHeight===D.catch.height?ok(true):no(Error('Catch563 dimensions'));catchImage.onerror=()=>no(Error('Catch563 artwork unavailable'));catchImage.src=D.catch.path;});const allReady=Promise.all([ready,catchReady]);S.ready=Promise.all([S.ready,allReady]);const prior=r.NikoStomp563?.prior||r.NeonNikoView185.stompCounter;r.NikoStomp563={ready:allReady,sample,texture,draw,records,data:D,prior,standing,gripGoal,captureStanding563,legLayers};r.NeonNikoView185.stompCounter=(c,g,f)=>{const s=sample(g);if(s){const answer=draw(c,g,f);if(answer!==null)return answer;}return prior(c,g,f);};
})(globalThis);
