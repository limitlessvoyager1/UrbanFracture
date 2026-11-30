/* One connected body per pose, source sockets for knife grip, native pair-clock selection. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,pre=S.draw,D=r.Niko283Data,sets={};const loading=Promise.all(Object.entries(D).map(async([key,list])=>{sets[key]=await Promise.all(list.map(q=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve({...q,image});image.onerror=()=>resolve(null);image.src=q.src;})));}));const ready=loading.then(()=>{for(const [n,b]of [[13,1],[14,2]]){const top=sets.niko[n],bottom=sets.stomp[b],image=document.createElement('canvas');image.width=400;image.height=260;const c=image.getContext('2d');c.translate(200,240);c.imageSmoothingEnabled=false;c.save();c.beginPath();c.rect(-200,-66,400,86);c.clip();paint(c,bottom,false);c.restore();c.save();c.beginPath();c.rect(-200,-240,400,174);c.clip();paint(c,top,false);c.restore();sets.niko[n]={...top,image,w:400,h:260,ax:200,ay:240,composite283:true};}});S.ready=Promise.all([S.ready,ready]);
function paint(c,q,canonical=true){if(!q)return false;c.save();c.imageSmoothingEnabled=false;if(canonical&&q.facing===-1)c.scale(-1,1);c.drawImage(q.image,-q.ax,-q.ay,q.w,q.h);c.restore();return true;}
// A source-textured deformation moves the captured hand, never adds a second arm silhouette.
function rawMesh(c,q,target){const delta=[target[0]-q.hand[0],target[1]-q.hand[1]];if(!q.controls&&Math.hypot(...delta)<1)return paint(c,q);const W=q.image.naturalWidth||q.image.width,H=q.image.naturalHeight||q.image.height,cols=12,rows=14,points=[];for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const sx=x/cols*W,sy=y/rows*H,lx=-q.ax+x/cols*q.w,ly=-q.ay+y/rows*q.h,d=Math.hypot(lx-q.hand[0],ly-q.hand[1]),w=Math.max(0,1-d/42),weight=w*w*(3-2*w);let dx=delta[0]*weight,dy=delta[1]*weight;if(q.controls){let total=0,xx=0,yy=0,nearest=999;for(const z of q.controls){const dist=Math.hypot(lx-z.from[0],ly-z.from[1]),weight=1/Math.pow(dist+.001,4);nearest=Math.min(nearest,dist);xx+=(z.to[0]-z.from[0])*weight;yy+=(z.to[1]-z.from[1])*weight;total+=weight;}const w=Math.max(0,1-nearest/42),factor=w*w*(3-2*w);dx=xx/total*factor;dy=yy/total*factor;}points.push({sx,sy,x:lx+dx,y:ly+dy});}function tri(a,b,d){const sx=b.sx-a.sx,sy=b.sy-a.sy,tx=d.sx-a.sx,ty=d.sy-a.sy,det=sx*ty-sy*tx,ax=b.x-a.x,ay=b.y-a.y,bx=d.x-a.x,by=d.y-a.y,A=(ax*ty-bx*sy)/det,B=(ay*ty-by*sy)/det,C=(bx*sx-ax*tx)/det,D=(by*sx-ay*tx)/det;c.save();c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.closePath();c.clip();c.transform(A,B,C,D,a.x-A*a.sx-C*a.sy,a.y-B*a.sx-D*a.sy);c.drawImage(q.image,0,0);c.restore();}c.save();c.imageSmoothingEnabled=false;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=points[y*(cols+1)+x],b=points[y*(cols+1)+x+1],d=points[(y+1)*(cols+1)+x],e=points[(y+1)*(cols+1)+x+1];tri(a,b,d);tri(b,e,d);}c.restore();return true;}
const meshCache=new Map();function mesh(c,q,target){const key=q.src+'|'+target.map(v=>Math.round(v*2)/2).join(',')+'|'+q.hand.join(',')+'|'+JSON.stringify(q.controls||null);let out=meshCache.get(key);if(!out){const image=document.createElement('canvas');image.width=640;image.height=520;const pen=image.getContext('2d');pen.scale(2,2);pen.translate(160,240);rawMesh(pen,q,target);out=image;meshCache.set(key,out);if(meshCache.size>64)meshCache.delete(meshCache.keys().next().value);}c.drawImage(out,-160,-240,320,260);return true;}
function shoulderGrip(c,f,q){const v=f.hold?.victim;if(!v||!ordinary(v))return mesh(c,q,q.grip||q.hand);const current552=r.LegThrowView286?.heldInfo552(v);if(current552){const g=r.DowntownRuntime345,PS=r.NightshadeWorld348.visualFighterScale(f,g),VS=r.NightshadeWorld348.visualFighterScale(v,g),controls=[[204,100],[254,100]].map((hand,i)=>({from:[(hand[0]-150)*q.sourceScale,(hand[1]-q.sourceRoot[1])*q.sourceScale],to:[(v.x-f.x+v.dir*current552.sockets[i][0]*VS)/(f.dir*PS),(v.y-f.y+current552.sockets[i][1]*VS)/PS]}));return mesh(c,{...q,controls},q.hand);}const body=D.marcus[0],PS=N.Forest125.scale(f),VS=N.Forest125.scale(v),[ax,bottom]=body.sourceRoot,scale=body.sourceScale;const controls=[[204,100],[254,100]].map((hand,i)=>{const source=[[115,110],[188,110]][i];return{from:[(hand[0]-150)*q.sourceScale,(hand[1]-q.sourceRoot[1])*q.sourceScale],to:[(v.x-f.x+(v.dir*body.facing)*(source[0]-ax)*scale*VS)/(f.dir*PS),(source[1]-bottom)*scale*VS/PS]};});return mesh(c,{...q,controls},q.hand);}
function pairedMarcus(c,f,q){const s=f.niko283,pv=f.pairVisual;if(!s?.contactWorld||s.recover)return paint(c,q);const VS=N.Forest125.scale(f)*(s.action.zone283===11?1.12:1),face=q.facing||1,target=[(s.contactWorld.x-pv.cx)/(pv.sourceDir*VS)*face,(s.contactWorld.y-pv.cy)/VS];c.save();if(face===-1)c.scale(-1,1);mesh(c,q,target);c.restore();f.wristRender283={target,source:q.hand,method:'source-textured connected mesh'};return true;}
const marcus=f=>N.Street209.is(f)&&f.type==='thug',ordinary=f=>N.Street209.armorless(f)&&f.type==='thug';
function arm(c,q,hand){if(!q||!hand)return;const sx=(hand[0]+q.ax)/q.w*q.image.naturalWidth,sy=(hand[1]+q.ay)/q.h*q.image.naturalHeight;c.drawImage(q.image,sx-4,sy-4,8,8,hand[0]-4*q.w/q.image.naturalWidth,hand[1]-4*q.h/q.image.naturalHeight,8*q.w/q.image.naturalWidth,8*q.h/q.image.naturalHeight);}
function knife(c,f,q,n){paint(c,q);const face=q.facing||1,h=[q.hand[0]*face,q.hand[1]],angle=n===15?-.12:-.35;c.save();c.translate(...h);r.CombatView248.weapon(c,'knife',angle,false,f._viewTime248||0);c.restore();c.save();if(face===-1)c.scale(-1,1);arm(c,q,q.hand);c.restore();f.knifeVisual283={hand:h,source:q.src,pose:n,attached:true};return true;}
function fallbackVictim(c,f,t,k){if(f.niko283?.grounded){if(r.NightshadeView251?.prone262(c,f))return true;return pre(c,{...f,niko283:null,pairVisual:null,heldBy:null,hold:null,act:null,down:1,downAge:.4,downTotal:999,flight:null,grounded114:true},t,k);}const q=S.heldFrame262(f);if(!q?.frame)return pre(c,f,t,k);const s=f.niko283,fr=q.frame,scale=q.scale;c.save();if(s.stage>=2&&!s.grounded){const u=Math.min(1,(s.frame-(s.away?20:16))/(s.away?24:32)),angle=(s.away?-1:1)*Math.PI*.48*u;c.translate(0,-Math.sin(u*Math.PI)*24);c.translate(0,-60);c.rotate(angle);c.translate(0,60);}if(s.grounded){c.translate(0,-12);c.rotate(Math.PI*.5);c.translate(0,60);}c.drawImage(fr.image,Math.round(fr.x*scale),Math.round(fr.y*scale),Math.round(fr.w*scale),Math.round(fr.h*scale));c.restore();return true;}
const AWAY_RECTS={"pair":[[0,0,126,162,34,162],[242,0,189,141,47,141],[484,0,215,112,34,112],[726,0,201,89,46,89],[0,188,222,90,37,90],[242,188,225,70,40,70],[484,188,216,92,35,92],[726,188,224,119,45,119],[0,376,220,114,39,114],[242,376,221,122,37,122],[484,376,225,150,33,150],[726,376,140,52,55,52]],"hero":[[0,0,88,162,37.84,162],[185,0,90,138,41.4,138],[370,0,107,109,48.15,109],[555,0,118,83,40.12,83],[0,193,131,89,41.92,89],[185,193,145,74,44.95,74],[370,193,126,96,54.18,96],[555,193,98,119,48.02,119],[0,386,105,118,52.5,118],[185,386,86,135,39.56,135],[370,386,88,153,40.48,153]]};
const awaySheets={};
const awayReady=Promise.all(Object.keys(AWAY_RECTS).map(key=>new Promise(resolve=>{
 const image=new Image();
 awaySheets[key]=image;
 image.onload=()=>resolve(true);
 image.onerror=()=>resolve(false);
 image.src='/assets/niko-away531/'+key+'.webp';
})));
S.ready=Promise.all([S.ready,awayReady]);

function drawAwayCel(c,key,index){
 const img=awaySheets[key];
 if(!img?.naturalWidth)return false;
 const [x,y,w,h,ax,ay]=AWAY_RECTS[key][index];
 c.save();
 c.imageSmoothingEnabled=false;
 c.drawImage(img,x,y,w,h,-ax,-ay,w,h);
 c.restore();
 return true;
}

function drawAwayOpponent(c,f,s){
 const body=r.ReverseView285?.capture({...f,niko283:null,nikoGround283:null});
 if(!body)return false;
 const turn=s.descent??1;
 const tilt=-Math.PI/2*turn+.53*(s.rise||0);
 const squash=1-.33*Math.sin(Math.PI*turn);
 const extent=(body.w*squash*Math.abs(Math.sin(tilt))+body.h*Math.abs(Math.cos(tilt)))/2;
 const air=s.grounded?0:10*Math.sin(turn*Math.PI);
 c.save();
 c.translate(0,-extent-air);
 c.rotate(tilt);
 c.scale(turn<.44?-squash:squash,1);
 c.imageSmoothingEnabled=false;
 c.drawImage(body.image,-body.w/2,-body.h/2,body.w,body.h);
 c.restore();
 return true;
}

function drawAwayGrab(c,f,s){
 if(f.type==='niko'&&f.act===s.action){
  const key=s.ordinary&&awaySheets.pair.naturalWidth?'pair':'hero';
  return drawAwayCel(c,key,s.stage);
 }
 if(f.pairVisual?.action!==s.action)return false;
 // The common street fighter is already included in the synchronized pair cel.
 return s.ordinary&&awaySheets.pair.naturalWidth || drawAwayOpponent(c,f,s);
}

function drawAwayRecovery(c,f,g){
 c.save();
 if(f.dir!==g.dir)c.scale(-1,1);
 const drawn=(g.ordinary&&drawAwayCel(c,'pair',11))||drawAwayOpponent(c,f,{grounded:true});
 c.restore();
 return drawn;
}
S.draw=function(c,f,t,k){const a=f.act,s=f.niko283;
 if(s?.action?.kind185==='armbar'&&drawAwayGrab(c,f,s))return true;
 const floor=f.nikoGround283;
 if(floor?.away&&floor.pose===undefined&&f.down&&!f.flight&&(!f.hp||f.downAge<f.downTotal-.42)){
  if(drawAwayRecovery(c,f,floor))return true;
 }

 if(f.type==='niko'&&s&&s.action===a){const q=s.away&&s.stage===7&&s.frame>=98?sets.stomp?.[3]:sets.niko?.[s.hero];if(q){c.save();if(s.hero===12)c.scale(-1,1);if(s.stompTarget)mesh(c,{...q,hand:[-72,-2]},s.stompTarget);else if(q.grip)shoulderGrip(c,f,q);else paint(c,q);c.restore();f.nikoRender283={frame:s.hero,stage:s.stage,phase:s.phase};return true;}}
 if(f.type==='niko'&&f.hold&&!f.hold.rear&&!f.hold.counter&&!a&&!f.down&&!f.stun){const q=sets.niko?.[0];if(q){shoulderGrip(c,f,q);return true;}}
 if(s&&s.action===f.pairVisual?.action){if(ordinary(f)){pairedMarcus(c,f,sets.marcus?.[s.victim]);f.nikoRender283={frame:s.victim,stage:s.stage,phase:s.phase,identity:'Marcus'};return true;}return fallbackVictim(c,f,t,k);}
 if(f.nikoGround283&&f.down&&!f.flight&&(!f.hp||f.downAge<f.downTotal-.42)){const q=f.nikoGround283;if(ordinary(f)){c.save();if(f.dir!==q.dir)c.scale(-1,1);paint(c,sets.marcus?.[q.pose]);c.restore();return true;}if(r.NightshadeView251?.prone262(c,f))return true;}
 if(ordinary(f)&&f.heldBy&&!f.pairVisual&&!f.flight&&!f.down){paint(c,sets.marcus?.[f.hitFlash>0?1:0]);f.grabVisual283={identity:'Marcus',recoil:f.hitFlash>0};return true;}
 if(marcus(f)&&f.hp>0&&!f.down&&!f.flight&&!f.heldBy&&!f.hold&&!f.stun&&!f.shock&&!f.pairVisual){
  if(a?.name==='frontKick'){const n=r.EnemyView281.attackFrame(a);if(paint(c,sets.kick?.[n])){f.motionRender283={kind:'frontKick',frame:n,contact:n===4};return true;}}
  if(a?.name==='draw'){const n=f.weapon?13:14;const q=sets.marcus?.[n];if(q){if(f.weapon)return knife(c,f,q,n);return paint(c,q);}}
  if(f.weapon==='knife'){
   if(f.walk&&!a||a?.step209){const out=pre(c,{...f,weapon:null},t,k),hand=S.hand269(f);c.save();c.translate(...hand);r.CombatView248.weapon(c,'knife',.3,false,t);c.restore();f.knifeVisual283={hand,attached:true,walking:true};return out;}
   if(!a||['knife','knifeSlash','streetFeint209'].includes(a.name)){const active=a&&a.t>=a.hitAt-.025&&a.t<a.hitAt+(a.active||5/60),n=active?15:13;return knife(c,f,sets.marcus?.[n],n);}
  }
 }
 return pre(c,f,t,k);
};
// All held-body clients, including older counter/throw adapters, keep Marcus's own identity.
const held=S.heldFrame262,drawHeld=S.drawHeld245;S.heldFrame262=function(f){if(ordinary(f)){const q=sets.marcus?.[f.hitFlash>0?1:0];if(q)return{frame:{...q,x:-q.ax,y:-q.ay},scale:1};}return held(f);};S.drawHeld245=function(c,f){if(ordinary(f))return paint(c,sets.marcus?.[f.hitFlash>0?1:0]);return drawHeld(c,f);};
r.NikoView283={ready,sets,paint,knife,fallbackVictim,mesh,pairedMarcus};
})(window);

/* The common thug uses the storyboard pair. Other enemies keep their actual costume. */
(function(r){
  'use strict';
  const S=r.PolishedSprites,pre=S.draw;
  const rects={"pair":[[0,0,130,188,39.7,184.7],[228,0,117,175,14.8,171.7],[456,0,135,169,37.3,165.7],[684,0,146,178,37.9,174.8],[0,188,133,165,32.3,164.5],[228,188,172,171,30.3,168.2],[456,188,157,172,41.4,169.2],[684,188,146,180,28.4,177.3],[0,376,180,174,30.0,171.2],[228,376,216,175,34.3,171.7],[456,376,216,173,30.4,169.7],[684,376,168,41,79.4,37.7]],"hero":[[0,0,102,156,47.9,156],[170,0,92,151,29.4,151],[340,0,107,155,46.0,155],[510,0,108,156,46.4,156],[0,173,107,156,44.9,156],[170,173,102,156,43.9,156],[340,173,90,156,39.6,156],[510,173,80,155,34.4,155],[0,346,115,157,32.2,157],[170,346,94,154,42.3,154],[340,346,96,158,43.2,158]]};
  const images={};
  const ready=Promise.all(Object.keys(rects).map(key=>new Promise(resolve=>{
    const im=new Image();
    images[key]=im;
    im.onload=()=>resolve(true);
    im.onerror=()=>resolve(false);
    im.src='/assets/niko-rear533/'+key+'.webp';
  })));
  S.ready=Promise.all([S.ready,ready]);

  function cel(c,key,stage){
    const image=images[key];
    if(!image?.naturalWidth)return false;
    const [x,y,w,h,ax,ay]=rects[key][stage];
    const k=.92;
    c.save();
    c.imageSmoothingEnabled=false;
    c.drawImage(image,x,y,w,h,-ax*k,-ay*k,w*k,h*k);
    c.restore();
    return true;
  }

  function grounded(c,f){
    const q=r.LegThrowView286?.groundBody(f);
    if(!q)return false;
    c.drawImage(q.image,-q.w/2,-q.h,q.w,q.h);
    return true;
  }

  function victim(c,f,s){
    if(s.grounded)return grounded(c,f);
    const renderer=r.ReverseView285;
    const q=renderer?.capture({...f,rear533:null,rearGround533:null});
    if(!q)return false;
    const angle=Math.PI*.47*s.fall,cos=Math.cos(angle),sin=Math.sin(angle);
    const stretch=1+.12*s.fall,cx=q.x+q.w/2,cy=q.y+q.h/2;
    const extent=(q.w*Math.abs(sin)+q.h*Math.abs(cos))/2;
    c.save();
    c.translate(0,-extent+29*s.kneel*(1-s.fall));
    c.rotate(angle);
    renderer.mesh(c,q,(x,y)=>{
      const row=(y-q.y)/q.h;
      const legs=Math.max(0,(row-.54)/.46);
      const turn=s.turn*Math.max(0,1-row*3);
      return [(x-cx)*(1-.13*turn)-22*s.kneel*legs*(1-s.fall),
        Math.min(extent,(y-cy)*stretch-29*s.kneel*legs*(1-s.fall))];
    });
    c.restore();
    return true;
  }

  S.draw=function(c,f,t,k){
    const s=f.rear533;
    if(s&&f.type==='niko'&&s.action===f.act){
      if(s.ordinary&&cel(c,'pair',s.stage))return true;
      if(cel(c,'hero',s.stage))return true;
    }
    if(s&&s.action===f.pairVisual?.action){
      if(s.ordinary&&images.pair.naturalWidth)return true;
      if(victim(c,f,s))return true;
    }
    const g=f.rearGround533;
    if(g&&f.down&&!f.flight&&(!f.hp||f.downAge<f.downTotal-.42)){
      c.save();
      if(f.dir!==g.dir)c.scale(-1,1);
      const painted=g.ordinary&&cel(c,'pair',11)||grounded(c,f);
      c.restore();
      if(painted)return true;
    }
    return pre(c,f,t,k);
  };
})(globalThis);
