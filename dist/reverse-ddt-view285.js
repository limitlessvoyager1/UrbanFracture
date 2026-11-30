/* Source-textured articulated bodies: every native enemy keeps its own identity and one head anchor. */
(function(r){'use strict';const S=r.PolishedSprites,pre=S.draw,N=r.NeonCombat,D=r.ReverseArt285,poses=[],bodies=new WeakMap();const ready=Promise.all(D.map((q,i)=>new Promise(resolve=>{const image=new Image();image.onload=()=>{poses[i]={...q,image};resolve(true)};image.onerror=()=>resolve(false);image.src=q.src;})));S.ready=Promise.all([S.ready,ready]);
const pairRects=[[0,0,190,158,59,158],[290,0,194,157,45,157],[580,0,203,166,37,166],[0,182,210,125,26,125],[290,182,226,95,25,95],[580,182,227,77,26,78],[0,364,223,94,34,94],[290,364,222,126,26,126],[580,364,218,75,25,76],[0,580,146,31,68,31]];
const pairAtlas=new Image();
const pairReady=new Promise(resolve=>{
  pairAtlas.onload=()=>resolve(true);
  pairAtlas.onerror=()=>resolve(false);
  pairAtlas.src='/assets/niko-reverse532/pair.webp';
});
S.ready=Promise.all([S.ready,pairReady]);

function pairCel(c,index){
  const [x,y,w,h,ax,ay]=pairRects[index];
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(pairAtlas,x,y,w,h,-ax,-ay,w,h);
  c.restore();
}
const updateRects=[[0,0,195,159,55.76,157.16],[224,0,186,156,58.52,157.48],[447,0,217,128,66.72,126.52],[0,165,98,94,29.68,88.52],[161,165,83,95,34.68,90.52],[322,165,85,78,32.68,77.0],[483,165,92,101,35.36,99.44],[644,165,86,133,33.32,131.28]];
const updateAtlas=new Image();
const updateReady=new Promise(resolve=>{
  updateAtlas.onload=()=>resolve(true);
  updateAtlas.onerror=()=>resolve(false);
  updateAtlas.src='/assets/niko-reverse534/hold-roll.webp';
});
S.ready=Promise.all([S.ready,updateReady]);

function updatedCel(c,index){
  if(!updateAtlas.naturalWidth)return false;
  const [x,y,w,h,ax,ay]=updateRects[index];
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(updateAtlas,x,y,w,h,-ax,-ay,w,h);
  c.restore();
  return true;
}

function usesNewHold(s){return s.ordinary&&s.stage>=1&&s.stage<=3;}

function settledOpponent(c,scaleRatio){
  c.save();
  c.scale(scaleRatio,scaleRatio);
  pairCel(c,9);
  c.restore();
}
function bodyOwner538(f){const v=(f.leg286?.action||f.reverse285?.action||f.pairVisual?.action)?.victim;if(v&&v.id===f.id&&v.type===f.type)return v;const g=r.DowntownRuntime345;if(g?.enemies?.includes(f))return f;return g?.enemies?.find(e=>e.id===f.id&&e.type===f.type)||f;}
function capture(f){const owner=bodyOwner538(f),profile539=f.type==='flint'&&r.FlintGripView539?.images.prone.naturalWidth?'flint493':f.prisonGuard224&&r.GuardView331?.im.naturalWidth?'guard331':N.PCBI316?.is(f)?'pcbi':r.DowntownView348?.bodyInfo539(f,0)?'realistic':'native';if(bodies.get(owner)?.profile539===profile539)return bodies.get(owner);const im=document.createElement('canvas');im.width=512;im.height=384;const c=im.getContext('2d',{willReadFrequently:true});c.translate(256,360);const snapshot={...f,dir:1,act:null,hold:null,heldBy:null,reverse285:null,reverseGround285:null,niko283:null,nikoGround283:null,nikoFloor185:null,pairVisual:null,grappleSession119:null,forestLock125:null,weapon:null,heldWeapon248:null,down:0,downAge:0,flight:null,jump:0,walk:0,running:false,stun:0,shock:0,hitFlash:0,blocking:false,guarding:0,hp:Math.max(1,f.hp)};if(!r.FlintGripView539?.body539(c,snapshot,false)&&!r.GuardView331?.body539(c,snapshot,0,0)&&!r.PCBI316View?.draw(c,snapshot,0)&&!r.DowntownView348?.body539(c,snapshot,0))pre(c,snapshot,0,1);const px=c.getImageData(0,0,512,384).data;let l=512,t=384,b=0,rr=0;for(let y=0;y<384;y++)for(let x=0;x<512;x++)if(px[(y*512+x)*4+3]>96){l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);}if(rr<=l||b<=t)return null;let hx=0,n=0;for(let y=Math.floor(t+(b-t)*.06);y<t+(b-t)*.18;y++)for(let x=l;x<=rr;x++)if(px[(y*512+x)*4+3]>96){hx+=x;n++;}const out=document.createElement('canvas');out.width=rr-l+1;out.height=b-t+1;out.getContext('2d').drawImage(im,l,t,out.width,out.height,0,0,out.width,out.height);const q={image:out,x:l-256,y:t-360,w:out.width,h:out.height,head:[(n?hx/n:(l+rr)/2)-256,t-360+(b-t)*.11],identity:f.type,profile539};bodies.set(owner,q);return q;}
function mesh(c,q,map){const W=q.image.naturalWidth||q.image.width,H=q.image.naturalHeight||q.image.height,cols=10,rows=16,ps=[];for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const xx=q.x+x/cols*q.w,yy=q.y+y/rows*q.h,[a,b]=map(xx,yy);ps.push({sx:x/cols*W,sy:y/rows*H,x:a,y:b});}function tri(a,b,d){const xx=b.sx-a.sx,xy=b.sy-a.sy,yx=d.sx-a.sx,yy=d.sy-a.sy,det=xx*yy-xy*yx,ux=b.x-a.x,uy=b.y-a.y,vx=d.x-a.x,vy=d.y-a.y,A=(ux*yy-vx*xy)/det,B=(uy*yy-vy*xy)/det,C=(vx*xx-ux*yx)/det,E=(vy*xx-uy*yx)/det;c.save();c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.closePath();c.clip();c.transform(A,B,C,E,a.x-A*a.sx-C*a.sy,a.y-B*a.sx-E*a.sy);c.drawImage(q.image,0,0);c.restore();}c.save();c.imageSmoothingEnabled=false;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=ps[y*(cols+1)+x],b=ps[y*(cols+1)+x+1],d=ps[(y+1)*(cols+1)+x],e=ps[(y+1)*(cols+1)+x+1];tri(a,b,d);tri(b,e,d);}c.restore();return ps;}
function mapBody(q,s,target){const H=q.h,ca=Math.cos(s.angle),sa=Math.sin(s.angle),arch=s.arch;function raw(x,y){const neck=q.head[1]+H*.14,hw=N.clamp((neck-y)/(H*.17),0,1),turn=-1.1*arch*(1-s.drop)*hw,dx=x-q.head[0],dy=y-neck;x=q.head[0]+Math.cos(turn)*dx-Math.sin(turn)*dy;y=neck+Math.sin(turn)*dx+Math.cos(turn)*dy;const upper=N.clamp((-y/H-.45)/.4,0,1),lower=N.clamp((y+H*.48)/(H*.48),0,1),bend=Math.sin(lower*Math.PI)*arch*(1-s.drop);x-=upper*arch*H*.16;x+=bend*H*.13;y+=upper*arch*H*.06+bend*H*.08;const yy=y+H*.48;return[x*ca-yy*sa,x*sa+yy*ca-H*.48];}const h=raw(...q.head);return(x,y)=>{const p=raw(x,y);const yy=p[1]-h[1]+target[1]-H*.18*s.drop*N.clamp(Math.hypot(x-q.head[0],y-q.head[1])/(H*.3),0,1);const side=x<0?-1:1;function bone(ay,by,ax,bx,tx,ty,ux,uy){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),vx=ux-tx,vy=uy-ty,T=Math.hypot(vx,vy),u=((x-ax)*dx+(y-ay)*dy)/(L*L),v=(-(x-ax)*dy+(y-ay)*dx)/(L*L);return[tx+u*vx-v*vy,ty+u*vy+v*vx];}const hip=[target[0]+H*.45,-22+side*4],knee=[target[0]+H*.70,-20+side*5],ankle=[target[0]+H*.95,-18+side*5],a=bone(-H*.48,-H*.25,side*H*.10,side*H*.16,...hip,...knee),b=bone(-H*.25,-H*.03,side*H*.16,side*H*.20,...knee,...ankle),u=N.clamp((y+H*.29)/(H*.08),0,1),leg=N.clamp(((s.frame||0)-68)/14,0,1)*N.clamp((y+H*.48)/(H*.12),0,1),xx=p[0]-h[0]+target[0],ly=yy+(a[1]+(b[1]-a[1])*u-yy)*leg,heldFoot=N.clamp((y+H*.15)/(H*.15),0,1)*(1-s.drop),floor=Math.min(-.5,ly);return[xx+(a[0]+(b[0]-a[0])*u-xx)*leg,floor+(-.5-floor)*heldFoot];};}
function enemy(c,f,s){const q=capture(f);if(!q)return false;const a=s.action,d=a?.dir185??s.dir,scale=s.scale||N.Forest125.scale(f),head=s.head,target=[(head.x-f.x)/(d*scale),(head.y-f.y)/scale],ps=mesh(c,q,mapBody(q,s,target));f.reverseRender285={frame:s.frame,phase:s.phase,identity:q.identity,head:{...head},bottom:Math.max(...ps.map(p=>p.y))*scale+f.y,vertices:ps.length};return true;}
S.draw=function(c,f,t,k){const s=f.reverse285;if(f.type==='niko'&&s?.action===f.act){const updated=s.recoveryCel>=0
    ? updatedCel(c,s.recoveryCel+3)
    : usesNewHold(s)&&updatedCel(c,s.stage-1);
 if(updated){
  f.reverseRender285={frame:s.frame,pose:s.pose,phase:s.phase};
  return true;
 }
 if(s.ordinary&&pairAtlas.naturalWidth){
  pairCel(c,s.pose);
  f.reverseRender285={frame:s.frame,pose:s.pose,phase:s.phase};
  return true;
 }const q=poses[s.fallbackPose??s.pose];if(!q)return pre(c,{...f,reverse285:null,nikoPose185:null,act:null,walk:0},t,k);if(s.released){c.save();c.imageSmoothingEnabled=false;c.drawImage(q.image,-q.ax,-q.ay,q.w,q.h);c.restore();f.reverseRender285={frame:s.frame,pose:s.pose,phase:s.phase};return true;}const target=[(s.head.x-f.x)/(f.dir*s.scale),(s.head.y-f.y)/s.scale],delta=[target[0]-q.socket[0],target[1]-q.socket[1]];mesh(c,{...q,x:-q.ax,y:-q.ay},(x,y)=>{const dist=Math.hypot(x-q.socket[0],y-q.socket[1]),w=Math.max(0,1-dist/52),u=w*w*(3-2*w);return[x+delta[0]*u,Math.min(0,y+delta[1]*u)];});f.reverseRender285={frame:s.frame,pose:s.pose,head:{...s.head},phase:s.phase};return true;}if(s&&s.action===f.pairVisual?.action){
  if(s.recoveryCel>=0&&s.ordinary&&pairAtlas.naturalWidth){
   settledOpponent(c,s.heroScale/s.scale);
   return true;
  }
  if(usesNewHold(s)&&updateAtlas.naturalWidth||s.ordinary&&pairAtlas.naturalWidth)return true;
  c.save();
  c.translate(0,-(s.rebound||0));
  const drawn=enemy(c,f,s);
  c.restore();
  return drawn||pre(c,f,t,k);
 }const g=f.reverseGround285;if(g&&N.LegThrow286.ownsGround539(f)){c.save();if(f.dir!==g.dir)c.scale(-1,1);if(g.ordinary&&pairAtlas.naturalWidth){
  settledOpponent(c,(g.heroScale||g.scale)/(g.scale||N.Forest125.scale(f)));
  c.restore();
  return true;
 }const out=enemy(c,f,{dir:g.dir,angle:-Math.PI/2,arch:1,drop:1,head:g.head,frame:94,phase:'Grounded',scale:g.scale||N.Forest125.scale(f)});c.restore();if(out)return true;}return pre(c,f,t,k);};r.ReverseView285={bodyOwner538,ready,poses,bodies,capture,mesh,mapBody};})(globalThis);
