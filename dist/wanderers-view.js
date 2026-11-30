(function(root){
'use strict';
const W=root.NeonCombat.Wanderers;
const width=416,height=286,boot=264;
const atlas=Object.fromEntries(Object.keys(W.profiles).map(id=>[id,new Image()]));
const ready=Promise.all(Object.entries(atlas).map(([id,image])=>new Promise((resolve,reject)=>{
 image.onload=resolve;
 image.onerror=()=>reject(Error('Missing Wanderers atlas: '+id));
 image.src='assets/wanderers/'+id+'.webp';
})));
root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,ready]);
function pose(e){
 const a=e.act;
 if(e.hp<=0||e.down||e.flight||e.stun||e.shock||e.heldBy)return 0;
 if(a?.wandererPair)return [14,26,40].some(f=>Math.abs(a.t*60-f)<5)?3:2;
 if(a?.wandererMove){
  if(a.wandererMove==='reload')return 0;
  const f=a.t*60,m=a.wandererData;
  if(f>m.hits.at(-1)+10)return 0;
  return m.hits.some(hit=>f>=hit-2&&f<hit+7)?3:2;
 }
 return e.walk&&e.walkPhase%1<.55?1:0;
}
function draw(c,e){
 const image=atlas[e.wanderer],profile=W.get(e);
 if(!profile||!image?.naturalWidth)return false;
 const scale=profile.height/245;
 c.save();c.imageSmoothingEnabled=true;
 if(e.down&&!e.flight){c.translate(0,-9);c.rotate(-Math.PI*.46);}
 if(e.hitFlash>0)c.filter='brightness(1.24)';
 const frame=pose(e);
 if(frame===1)c.translate(0,Math.sin(e.walkPhase*Math.PI*2)*2);
 c.drawImage(image,frame*width,0,width,height,-width*.5*scale,-boot*scale,width*scale,height*scale);
 c.restore();
 return true;
}
function portrait(c,e,x,y,size){
 const image=atlas[e.wanderer];
 if(!image?.naturalWidth)return false;
 c.fillStyle='#382e27';c.fillRect(x,y,size,size);
 c.drawImage(image,168,15,72,72,x,y,size,size);
 return true;
}
function effects(c,g){
 c.save();
 for(const e of g.enemies){
  const a=e.act;
  if(!W.get(e)||!['charge','crush','hammerSweep','shot'].includes(a?.wandererMove)||a.t>=a.hitAt)continue;
  const x=e.x-g.camera,y=e.y,d=a.wandererDir;
  c.strokeStyle=a.wandererMove==='shot'?'#eeb485b0':'#dc936bba';
  c.lineWidth=1.4;c.beginPath();
  if(a.wandererMove==='shot'){
   c.moveTo(x+d*52,y-79);c.lineTo(x+d*430,y-79);
  }else{
   const m=a.wandererData;
   c.ellipse(x+d*m.reach*.55,y,m.reach*.56,m.lane*.57,0,0,Math.PI*2);
  }
  c.stroke();
 }
 for(const q of g.projectiles){
  if(!q.wandererShot)continue;
  const x=q.x-g.camera;
  c.strokeStyle='#fff1c2';c.lineWidth=2;c.beginPath();
  c.moveTo(x-q.dir*19,q.y-79);c.lineTo(x,q.y-79);c.stroke();
 }
 c.restore();
}
root.WanderersView={ready,pose,draw,portrait,effects};
})(globalThis);
