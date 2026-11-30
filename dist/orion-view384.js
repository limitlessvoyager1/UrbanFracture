/* One HD body owner for every Orion state, with separately authored anatomical facings. */
(function(r){'use strict';const S=r.PolishedSprites,N=r.NeonCombat,D=r.Orion384Data,pre=S.draw,images={},waiting=[];
for(const [key,d]of Object.entries(D.families)){const im=images[key]=new Image();waiting.push(new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(Error('Orion384 atlas missing: '+d.src));im.src=d.src;}));}
function paint(c,q){const f=D.families[q.family].frames[q.index],im=images[q.family],k=D.scale;c.drawImage(im,...f.rect,-f.ax*k,-f.ay*k,f.rect[2]*k,f.rect[3]*k);return f;}
function frontArmPath(c,fr,dir){
 const {cut}=N.Orion205.frontGripArt(dir);
 for(const [i,[x,y]] of cut.entries())c[i===0?'moveTo':'lineTo']((x-fr.ax)*D.scale,(y-fr.ay)*D.scale);
 c.closePath();
}
function paintFrontArm(c,q,dir){
 const fr=D.families[q.family].frames[q.index],{shoulder}=N.Orion205.frontGripArt(dir);
 const x=(shoulder[0]-fr.ax)*D.scale,y=(shoulder[1]-fr.ay)*D.scale;
 c.save();
 c.translate(x,y);c.rotate(N.Orion205.frontGripAngle);c.translate(-x,-y);
 c.beginPath();frontArmPath(c,fr,dir);c.clip();
 paint(c,q);
 c.restore();
}
function paintFrontGrip(c,q,dir){
 const fr=D.families[q.family].frames[q.index];
 c.save();
 c.beginPath();c.rect(-240,-270,480,420);frontArmPath(c,fr,dir);c.clip('evenodd');
 paint(c,q);
 c.restore();
 paintFrontArm(c,q,dir);
 return fr;
}
function weapon(c,p,q,f,t,lean){const side=p.dir<0?-1:1,hand=f.hand||[side*28,-85];c.save();c.translate(...hand);c.scale(side,1);const a=p.act,d=a?.profile249,phase=d?Math.max(0,Math.min(1,((a.t||0)*60-d.startup)/d.active)):0,angle=a?.weapon248==='attack'?N.Weapons248.rig(p,a).angle:d?d.angles[0]+(d.angles[1]-d.angles[0])*phase:-.4;r.CombatView248.weapon(c,q.weapon.kind,angle,q.weapon.charged,t);c.restore();const im=images[q.family],k=D.scale,size=10/k;c.drawImage(im,f.rect[0]+f.ax+hand[0]/k-size/2,f.rect[1]+f.ay+hand[1]/k-size/2,size,size,hand[0]-5,hand[1]-5,10,10);const {opticWaist384:waist}=N.Orion205,x=hand[0],dy=hand[1]-waist;p.weaponHand269=lean?[side*(x*Math.cos(lean)-dy*Math.sin(lean)),waist+x*Math.sin(lean)+dy*Math.cos(lean)]:[side*x,hand[1]];p.weaponSocket384={hand:p.weaponHand269.slice(),family:q.family,frame:q.index};}
S.draw=function(c,p,t,...args){if(p.type!=='orion'){
 if(p.pairVisual?.orion205){const pv=p.pairVisual,a=pv.action,fr=(a?.t||0)*60,last=(a?.def228?.hits||[]).filter(h=>h[0]<=fr).at(-1)?.[0],recoil=last!==undefined&&fr-last<12;
  if((pv.frontChoke205||pv.rushCarry205)&&r.DowntownView348?.chokeStruggle(c,p,pv.struggleAge,pv.rushCarry205))return true;
  c.save();
  if(pv.frontChoke205){
   const age=pv.struggleAge;
   c.transform(1,0,Math.sin(age*17)*.08,1-.08*Math.sin(age*21)**2,0,0);
   c.translate(-(pv.anchor205?.[0]||0),-(pv.anchor205?.[1]??-90));
   try{return pre(c,{...p,pairVisual:null,heldBy:null,act:null,hold:null,down:0,flight:null,stun:.4,shock:0,walk:0,running:false},t,...args);}finally{c.restore();}
  }
  const before=c.getTransform();c.translate(-(pv.anchor205?.[0]||0),-(pv.anchor205?.[1]??-90));const after=c.getTransform();p.pairRender384={before:[before.a,before.b,before.c,before.d,before.e,before.f],after:[after.e,after.f],anchor:pv.anchor205||[0,-90],recoil};try{return pre(c,{...p,pairVisual:null,heldBy:null,act:null,hold:null,down:0,flight:null,stun:recoil?.22:0,shock:0,walk:0,running:false},t,...args);}finally{c.restore();}
 }return pre(c,p,t,...args);}const q=N.Orion384.pose(p,t);c.save();c.scale(p.pairVisual?.sourceDir||p.dir,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';try{if(p.act?.kind205==='blast'&&q.family==='extra')c.transform(1,0,-(p.act.blastShear205||0),1,0,0);const frontLift=q.state==='neck-lift'&&!p.hold?.rear; if(frontLift&&p.dir>0)c.scale(-1,1);if(q.state==='boost-grip'||q.state==='neck-lift'&&!frontLift)c.transform(1,0,-N.Orion205.neckSocket(p.dir).shear,1,0,0);if(p.jump&&(q.state==='airKnee'||q.state==='airNeutral'))c.translate(0,12.8);const lean=q.family==='walk'?N.Orion384.walkPosture(p):0;const f=frontLift?paintFrontGrip(c,q,p.dir):paintUpright(c,q,lean);if(q.weapon){c.save();if(lean)waistRotation(c,lean);weapon(c,p,q,f,t,lean);c.restore();}p.render384={...q,weapon:undefined,logicalHeight:N.Orion384.logicalHeight,scale:D.scale};return true;}finally{c.restore();}};
function portrait(c,x,y,size){const d=D.families['core-R'],f=d.frames[0],im=images['core-R'];c.save();c.fillStyle='#0b172b';c.fillRect(x,y,size,size);c.drawImage(im,f.rect[0]+115,f.rect[1]+82,85,85,x,y,size,size);c.restore();}
function arc(c,x,y,to,ty,t,color='#5fdfff'){c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);for(let i=1;i<=7;i++){const u=i/7;c.lineTo(x+(to-x)*u,y+(ty-y)*u+(i<7?Math.sin(i*7+t*13)*3:0));}c.stroke();}
function grabBolt(c, x1, y1, x2, y2, seed, width = 1.3) {
  const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
  c.beginPath();
  c.moveTo(x1, y1);
  for (let i = 1; i < 6; i++) {
    const offset = Math.sin(seed * 7.1 + i * 13.7) * Math.min(9, length * .22);
    c.lineTo(x1 + dx * i / 6 - dy / length * offset, y1 + dy * i / 6 + dx / length * offset);
  }
  c.lineTo(x2, y2);
  c.strokeStyle = '#167cfc';
  c.lineWidth = width + 2;
  c.stroke();
  c.strokeStyle = '#c7fcff';
  c.lineWidth = width;
  c.stroke();
}

const shockFalls=[
 [[-24,-120],[-18,-105],[-3,-65],[-36,-82],[-23,-77],[6,-88],[27,-95],[-26,-36],[-39,-7],[22,-35],[33,-7]],
 [[-34,-111],[-25,-97],[-1,-64],[-43,-76],[-29,-64],[0,-72],[22,-89],[-25,-33],[-16,-7],[26,-35],[37,-7]],
 [[-45,-99],[-37,-86],[-14,-55],[-44,-66],[-27,-58],[-11,-70],[15,-82],[4,-28],[14,-7],[31,-32],[46,-16]],
 [[-53,-69],[-42,-62],[-15,-38],[-39,-37],[-19,-32],[-4,-49],[11,-67],[18,-20],[43,-6],[36,-35],[58,-24]],
 [[-62,-34],[-48,-29],[-17,-17],[-42,-8],[-6,-15],[-20,-38],[-3,-49],[15,-41],[45,-7],[31,-39],[62,-7]],
 [[-70,-17],[-53,-16],[-13,-13],[-37,-5],[-7,-7],[-26,-21],[-4,-27],[28,-8],[68,-4],[38,-19],[72,-15]],
];
const heldShock=[
 [13,-120],[9,-109],[-2,-63],[-22,-91],[-3,-107],[30,-79],[20,-98],[-21,-33],[-38,-7],[25,-36],[35,-6]
];
function shockPresentation(p,time){
 const pv=p.pairVisual,a=pv?.action,q=p.orionHitShock205,f=p.flight;
 if(pv?.orion205&&a?.kind205==='blast'&&!a.cleaned205&&!a.released205&&a.t*60>=N.Orion205.config.moves.blast.shockAt)return 'held';
 if(p.jackProtocolShock?.until>time){
  if(f)return 'air';
  if(p.down>0)return 'fall';
  if(p.heldBy&&pv)return 'jackHeld';
  return 'recoil';
 }
 if(f?.orionElectric205)return 'air';
 if(p.down>0&&!p.landed&&q?.fall!=null&&p.knockSerial===q.fall)return 'fall';
 if(q?.until>time&&q.fall==null&&!f&&!p.down&&!p.heldBy)return 'recoil';
 return null;
}
function fallPose(u){
 const value=Math.min(1,Math.max(0,u))*(shockFalls.length-1);
 const i=Math.floor(value),blend=value-i;
 const next=shockFalls[Math.min(i+1,shockFalls.length-1)];
 return shockFalls[i].map(([x,y],n)=>[x+(next[n][0]-x)*blend,y+(next[n][1]-y)*blend]);
}
function drawShockBody(c,pose,seed){
 const [head,neck,hip,elbowA,handA,elbowB,handB,kneeA,footA,kneeB,footB]=pose;
 const dx=hip[0]-neck[0],dy=hip[1]-neck[1],len=Math.hypot(dx,dy)||1;
 const nx=dy/len,ny=-dx/len;
 const offset=([x,y],w)=>[x+nx*w,y+ny*w];
 const shoulderA=offset(neck,-13),shoulderB=offset(neck,13),hipA=offset(hip,-9),hipB=offset(hip,9);
 const chain=points=>{c.moveTo(...points[0]);for(const point of points.slice(1))c.lineTo(...point);};
 const paths=[
  [head,neck,hip],[shoulderA,neck,shoulderB],
  [shoulderA,elbowA,handA],[shoulderB,elbowB,handB],
  [hipA,hip,hipB],[hipA,kneeA,footA],[hipB,kneeB,footB]
 ];
 c.lineCap='round';c.lineJoin='round';
 c.beginPath();paths.forEach(chain);
 c.strokeStyle='#37afffb0';c.lineWidth=21;c.stroke();
 c.strokeStyle='#102a49';c.lineWidth=16;c.stroke();
 c.beginPath();paths.forEach(chain);
 for(let i=1;i<=5;i++){
  const center=[neck[0]+dx*i/7,neck[1]+dy*i/7],w=14-i*1.25;
  c.moveTo(...offset(center,-w));
  c.quadraticCurveTo(center[0]+dx*.24,center[1]+dy*.24,...offset(center,w));
 }
 for(const [pivot,end,size] of [[elbowA,handA,7],[elbowB,handB,7],[kneeA,footA,9],[kneeB,footB,9]]){
  const ax=end[0]-pivot[0],ay=end[1]-pivot[1],length=Math.hypot(ax,ay)||1;
  const x=ax/length,y=ay/length;
  for(const s of [-1,0,1])chain([end,[end[0]+x*size-y*s*3,end[1]+y*size+x*s*3]]);
 }
 c.strokeStyle='#f0ffff';c.lineWidth=3.3;c.stroke();

 c.save();c.translate(...head);c.rotate(-Math.atan2(dx,dy));
 c.fillStyle='#efffff';c.strokeStyle='#198eff';c.lineWidth=3;
 c.beginPath();c.ellipse(0,0,10,11,0,0,Math.PI*2);c.stroke();c.fill();
 c.fillRect(-5,5,10,8);
 c.fillStyle='#112839';c.fillRect(-6,-2,4,4);c.fillRect(2,-2,4,4);c.fillRect(-1,5,2,2);
 c.restore();

 // Each limb has its own continuous branch, including both palms and feet.
 for(const [i,points] of [
  [offset(head,-10),offset(neck,-19),offset(hip,-15)],
  [offset(head,10),offset(neck,20),offset(hip,15)],
  [shoulderA,elbowA,handA],[shoulderB,elbowB,handB],
  [hipA,kneeA,footA],[hipB,kneeB,footB]
 ].entries()){
  const side=i%2?1:-1;
  const [start,joint,end]=points.map(p=>offset(p,side*5));
  grabBolt(c,...start,...joint,seed+i,1.8);
  grabBolt(c,...joint,...end,seed+i+2,1.6);
 }
}
function grabVictim(c,p,reduced=false,time=0){
 const state=shockPresentation(p,time);
 if(!state)return;
 const pv=p.pairVisual;
 const u=state==='air'?p.flight.t/p.flight.total:state==='fall'?(p.downAge||0)/.32:0;
 c.save();
 if(state==='held')c.translate(-(pv.anchor205?.[0]||0),-(pv.anchor205?.[1]??-90));
 if(state==='fall'&&p.fall287?.sourceDir&&p.fall287.sourceDir!==p.dir)c.scale(-1,1);
 c.globalAlpha*=reduced?.94:.84+.14*Math.pow(Math.cos(time*7),2);
 drawShockBody(c,state==='held'||state==='jackHeld'?heldShock:fallPose(u),reduced?1:Math.floor(time*17));
 c.restore();
}
function bodyCurrent(c,points,seed,intensity){
 c.save();
 c.lineCap='round';
 c.lineJoin='round';
 c.beginPath();
 c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i], [px,py]=points[i-1],phase=Math.sin(seed+i*4.4);
  c.quadraticCurveTo((px+x)/2+phase*9,(py+y)/2+phase*4,x+phase*2,y);
 }
 c.globalAlpha*=.3;
 c.strokeStyle='#2699ff';c.lineWidth=9+intensity*3;c.stroke();
 c.globalAlpha*=2.8;
 c.strokeStyle='#58d8ff';c.lineWidth=3.2+intensity;c.stroke();
 c.strokeStyle='#d4faff';c.lineWidth=1.25+intensity*.6;c.stroke();
 c.restore();
}
function electricBurst(c,x,y,scale,u,seed,reduced){
 c.save();
 c.translate(x,y);
 c.scale(scale,scale);
 const fade=1-u,bloom=(24+63*Math.sin(Math.min(1,u*2)*Math.PI/2))*(reduced?.8:1);
 const glow=c.createRadialGradient(0,0,0,0,0,bloom);
 glow.addColorStop(0,'#e2fbff');glow.addColorStop(.26,'#69dbff');
 glow.addColorStop(.60,'#188fffaa');glow.addColorStop(1,'#1641e000');
 c.globalAlpha=fade*fade*(reduced?.48:.82);
 c.fillStyle=glow;c.fillRect(-bloom,-bloom,bloom*2,bloom*2);
 c.globalAlpha=fade*fade;
 const count=reduced?6:13;
 for(let i=0;i<count;i++){
  const angle=i*Math.PI*2/count+.25*Math.sin(i*16.1),dx=Math.cos(angle),dy=Math.sin(angle);
  const reach=(27+u*73)*(.52+.48*Math.abs(Math.sin(i*7.13)));
  const bend=12*Math.sin(i*9);
  const endX=dx*reach,endY=dy*reach*.81;
  grabBolt(c,dx*2,dy*3,dx*reach*.48-dy*bend,dy*reach*.39+dx*bend,i+seed,2.1);
  grabBolt(c,dx*reach*.48-dy*bend,dy*reach*.39+dx*bend,endX,endY,i+seed+7,1.55);
  if(!reduced&&i%2===0)grabBolt(c,dx*reach*.48-dy*bend,dy*reach*.39+dx*bend,endX+dy*16,endY-dx*19,seed+i,1.05);
 }
 for(let i=0;i<(reduced?6:24);i++){
  const angle=i*2.39996, speed=41+(i*19)%53,dx=Math.cos(angle)*speed,dy=Math.sin(angle)*speed;
  const age=.15+u,x=dx*age,y=dy*age+u*u*34;
  c.globalAlpha=fade*(.44+(i%4)*.14);
  c.strokeStyle=i%3?'#a4edff':'#e6fbff';c.lineWidth=i%3?1.1:1.7;
  c.beginPath();c.moveTo(x-dx*.087,y-dy*.087);c.lineTo(x,y);c.stroke();
 }
 c.restore();
}
// Attached overlays use the exact actor presentation scale; world impacts keep Native geometry.
const bodyScale562=(p,g)=>r.HeroSize562?r.NightshadeWorld348.visualFighterScale(p,g):N.Forest125.scale(p)*(g.zone===11?1.12:1);
function grabSurge(c,g,p,a,reduced) {
 const d=N.Orion205.config.moves.blast,k=bodyScale562(p,g),x=p.x-g.camera,f=a.t*60;
 const seed=reduced?1:Math.floor(f/3),heat=Math.max(0,Math.min(1,(f-d.shockAt)/(d.release-d.shockAt)));
 c.save();
 c.translate(x,p.y);
 c.scale(p.dir*k,k*N.Orion205.verticalScale(p));
 c.globalAlpha=.75+.24*heat;
 bodyCurrent(c,[[-25,-132],[-10,-140],[9,-130],[19,-116],[29,-103]],seed,heat);
 bodyCurrent(c,[[23,-118],[7,-109],[-13,-104],[-26,-89],[-15,-69],[4,-68],[19,-56]],seed+1,heat);
 bodyCurrent(c,[[-25,-92],[-39,-81],[-24,-66],[-8,-56],[-16,-44],[-26,-30]],seed+3,heat);
 bodyCurrent(c,[[14,-97],[37,-89],[39,-72],[25,-63],[10,-47],[19,-30],[27,-16],[24,-5]],seed+5,heat);
 bodyCurrent(c,[[1,-59],[-13,-49],[-25,-39],[-14,-29],[-29,-16],[-32,-5]],seed+7,heat);
 c.restore();
 c.save();
 const hand=a.grip228;
 if(hand&&!a.released205&&f>=d.shockAt){
  c.globalAlpha=.56+.44*heat;
  grabBolt(c,x+p.dir*10*k,p.y-114*k*N.Orion205.verticalScale(p),hand.x-g.camera,hand.y,seed,1.4+heat);
 }
 c.restore();
}
function visualOptic562(g,a){if(!r.HeroSize562)return null;const p=g.player,q=N.Orion384.pose(p,g.time),f=D.families[q.family]?.frames[q.index];if(!f?.eye)return null;const k=bodyScale562(p,g),ground=a.groundY??p.y;return{x:p.x+f.eye[0]*k,y:ground+f.eye[1]*k*N.Orion205.verticalScale(p)};}
function drawLaser(c,g,a,reduced){
 const b=a.beam228;
 if(!b?.active||Math.abs(b.to-b.x)<1)return;
 const {x,y,to,radius}=b,offset=g.camera,dir=a.dir205;
 const start=x-offset,end=to-offset;
 const optic=visualOptic562(g,a);
 c.save();
 const glow=c.createLinearGradient(0,y-radius,0,y+radius);
 glow.addColorStop(0,'#ff234900');glow.addColorStop(.25,'#ff174268');
 glow.addColorStop(.5,'#ff3019b8');glow.addColorStop(.75,'#ff174268');glow.addColorStop(1,'#ff234900');
 c.fillStyle=glow;
 c.fillRect(Math.min(start,end),y-radius,Math.abs(end-start),radius*2);
 for(const [color,width] of [['#ff412d',radius*.86],['#ff922f',radius*.62],['#fff1dc',radius*.28]]){
  c.strokeStyle=color;c.lineWidth=width;
  c.beginPath();if(optic)c.moveTo(optic.x-offset,optic.y);else c.moveTo(start,y);if(optic)c.lineTo(start,y);c.lineTo(end,y);c.stroke();
 }
 if(!reduced){
  const length=Math.abs(end-start);
  c.strokeStyle='#ffa237';c.lineWidth=1.25;
  for(let i=0;i<10;i++){
   const u=(g.time*1.6+i*.217)%1,rx=start+dir*(u*length),ry=y+Math.sin(i*11.3+g.time*20)*radius*.77;
   c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-dir*Math.min(17,u*length),ry);c.stroke();
  }
 }
 c.restore();
}
function burning(c,f,time,reduced=false,zone){
 const q=f.orionBurn205;
 if(!q||q.zone!==zone||time>=q.until||time<q.at)return;
 const age=time-q.at,alpha=Math.min(1,(q.until-time)*3);
 c.save();
 c.globalAlpha*=alpha*.8;
 c.lineCap='round';
 for(let i=0;i<(reduced?3:7);i++){
  const phase=(age*(reduced?1:2.4)+i*.173)%1;
  const x=Math.sin(i*17)*25,y=(f.down?-15:-49)-phase*(f.down?21:65),s=1-phase*.75;
  c.fillStyle='#ff542e';c.beginPath();
  c.moveTo(x-5*s,y+6*s);c.quadraticCurveTo(x-9*s,y,x+1*s,y-12*s);
  c.quadraticCurveTo(x+1*s,y-5*s,x+5*s,y-6*s);c.quadraticCurveTo(x+9*s,y+4*s,x-5*s,y+6*s);c.fill();
  c.fillStyle='#ffc661';c.fillRect(x-1.5*s,y-1.5*s,3*s,5*s);
 }
 c.restore();
}
function foregroundLift(p,v){
 const pair=v.pairVisual,a=pair?.action;
 return pair?.owner===p&&(pair.orionChoke205||pair.rushCarry205||a?.kind205==='piston'&&a.t*60<N.Orion205.boostSlam.overhead);
}
function foregroundGrip(c,g,p,q){
 if(q.state!=='neck-lift'||!p.hold?.victim?.pairVisual?.frontChoke205)return;
 const k=bodyScale562(p,g);
 c.save();
 c.globalAlpha=1;
 c.translate(Math.round(p.x-g.camera),Math.round(p.y));
 c.scale(-p.dir*k,k*N.Orion205.verticalScale(p));
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 paintFrontArm(c,q,p.dir);
 c.restore();
}
function waistRotation(c,angle){
 const waist=-65;
 c.translate(0,waist);c.rotate(angle);c.translate(0,-waist);
}
function paintUpright(c,q,angle){
 if(!angle)return paint(c,q);
 const waist=-65;
 c.save();
 c.beginPath();c.rect(-200,waist-3,400,260);c.clip();
 const f=paint(c,q);
 c.restore();
 c.save();
 waistRotation(c,angle);
 c.beginPath();c.rect(-200,-260,400,waist+269);c.clip();
 paint(c,q);
 c.restore();
 return f;
}
function boostJets(c,g,p,a,reduced){
 const O=N.Orion205,b=O.boostSlam,f=a.t*60+1e-7,rush=a.rush205;
 const pose=rush?O.rushPose(a):O.boostPose(a),k=bodyScale562(p,g),vertical=k*O.verticalScale(p),z=p.grappleZ||0;
 if(!pose.boots||f<(rush?O.wallRush.takeoff:b.takeoff)||f>=(rush?rush.land:b.land))return;
 c.save();
 c.translate(p.x-g.camera,p.y-z);
 c.scale(k,vertical);
 for(const [i,[x,y]] of pose.boots.entries()){
  const flicker=reduced?0:Math.sin(f*.7+i*9)*4;
  const thrust=rush?(f<rush.impact?34:28):f<b.overhead||f>=b.slam&&f<b.stomp?45:32;
  const length=Math.max(5,Math.min(thrust+flicker,(z+6)/vertical-y));
  const tail=rush?(f<rush.impact?-a.dir205*42:a.dir205*22):f>=b.rebound?a.dir205*18:0;
  const flame=c.createLinearGradient(x,y,x+tail,y+length);
  flame.addColorStop(0,'#e2ffff');flame.addColorStop(.2,'#8eefff');
  flame.addColorStop(.55,'#218bffbd');flame.addColorStop(1,'#135dff00');
  c.fillStyle=flame;
  c.beginPath();c.moveTo(x-6,y);c.quadraticCurveTo(x-11+tail*.4,y+length*.45,x+tail,y+length);
  c.quadraticCurveTo(x+10+tail*.4,y+length*.45,x+6,y);c.fill();
  c.fillStyle='#e9ffff';
  c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y);c.lineTo(x+tail*.35,y+length*.48);c.fill();
 }
 c.restore();
}
function boostImpact(c,x,y,r,u,reduced){
 c.save();c.globalAlpha*=1-u;
 c.strokeStyle='#a4e7ff';c.lineWidth=3;
 const radius=12+r*u;
 c.beginPath();c.ellipse(x,y,radius,3+13*u,0,0,Math.PI*2);c.stroke();
 c.fillStyle='#c4ecff';
 for(let i=0;i<(reduced?5:13);i++){
  const dx=(i%2?1:-1)*(i*13%33+15)*u,dy=(i*19%22+12)*Math.sin(Math.PI*u);
  c.fillRect(x+dx,y-dy,Math.max(1,4*(1-u)),2);
 }
 c.restore();
}
function wallImpact(c,x,y,dir,u,reduced){
 c.save();c.globalAlpha*=1-u;
 c.strokeStyle='#b6e9ff';c.lineWidth=3;
 c.beginPath();c.ellipse(x,y,7+u*23,18+u*43,0,0,Math.PI*2);c.stroke();
 c.fillStyle='#e5f9ff';
 for(let i=0;i<(reduced?5:11);i++){
  const reach=(9+i*19%61)*u;
  c.fillRect(x-dir*reach,y+Math.sin(i*2.4)*(10+u*47),6*(1-u),2.5);
 }
 c.restore();
}
function effects(c,g,reduced=false){c.save();for(const e of g.orionElectric205||[]){const age=g.time-e.at;if(age<0||age>=e.life||!(e.life>0))continue;c.globalAlpha=Math.max(0,1-age/e.life);const x=e.x-g.camera,y=e.y;if(e.kind==='laser'||e.kind==='meteor395')continue;else if(e.kind==='wallRush205')wallImpact(c,x,y,e.dir,age/e.life,reduced);else if(e.kind==='boostSlam205')boostImpact(c,x,y,e.radius,age/e.life,reduced);else if(e.kind==='grabBurst205')electricBurst(c,x,y,e.scale,age/e.life,reduced?1:Math.floor(age*20),reduced);else if(e.kind==='transfer205')grabBolt(c,x,y,e.to-g.camera,e.toY,reduced?1:Math.floor(g.time*19),2);else if(e.kind==='arc')arc(c,x,y,e.to-g.camera,y,g.time);else if(e.kind==='wave'){arc(c,x-12,y-3,x+10,y-4,g.time);arc(c,x-5,y,x+4,y-17,g.time);}else{c.strokeStyle='#5fdfff';c.lineWidth=2;c.beginPath();c.ellipse(x,y,Math.max(8,e.radius*age/e.life),Math.max(4,15*age/e.life),0,0,Math.PI*2);c.stroke();}}
const p=g.player,a=p.act;if(p.type==='orion'&&a?.kind205==='laser'&&a.t<a.def228.start/60){const v=visualOptic562(g,a)||N.Orion205.visor(g,a);c.globalAlpha=.55;c.fillStyle='#ff244a';c.beginPath();c.arc(v.x-g.camera,v.y,2+a.t*5,0,Math.PI*2);c.fill();}
 if(p.type==='orion'&&a?.kind205==='laser'){c.globalAlpha=1;drawLaser(c,g,a,reduced);}
 if(p.type==='orion'&&p.hp>0&&!p.down&&!p.flight&&!p.heldBy&&!p.pairVisual&&!p.stun&&!p.shock){
  const k=bodyScale562(p,g),vertical=k*N.Orion205.verticalScale(p),z=N.Plane304?.height(g,p)||0,q=N.Orion384.pose(p,g.time),fr=D.families[q.family].frames[q.index],hand=fr.hand||[p.dir*28,-85],hx=p.x-g.camera+hand[0]*k,hy=p.y-z+hand[1]*vertical;
  foregroundGrip(c,g,p,q);
  // Reduced motion retains steady cues and omits the oscillating lightning.
  const cue=(x,y,tx,ty)=>{c.globalAlpha=.65;if(reduced){c.strokeStyle='#5fdfff';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();}else arc(c,x,y,tx,ty,g.time);};
  const charge=p.charge130||{},energized=N.Orion205.repairCue(p)&&(charge.state==='Charging'||charge.state==='FullyCharged'||a?.kind205==='repair');
  if(energized)for(const side of[-1,1])cue(p.x-g.camera+side*14*k,p.y-z-105*vertical,p.x-g.camera+side*23*k,p.y-z-48*vertical);
  if(a?.kind205==='piston'||a?.kind205==='wallRush'){c.globalAlpha=1;boostJets(c,g,p,a,reduced);}
  if(a?.kind205==='blast'&&!a.cleaned205&&!a.released205)grabSurge(c,g,p,a,reduced);
  if(a?.orion228&&['ascension','meteor'].includes(a.kind205)&&!a.released205){const h=a.grip228;cue(h?h.x-g.camera:hx,h?h.y:hy,(h?h.x-g.camera:hx)+p.dir*10*k,(h?h.y:hy)-14*k);}
  if(a?.name==='counterMove248'&&((a.kind248==='punch'&&a.t*60>=12&&a.t*60<=49)||(a.kind248==='short'&&a.t*60>=12&&a.t*60<=33)||(a.kind248==='long'&&a.t*60>=12&&a.t*60<=24)))cue(hx-5*k,hy,hx+8*k,hy-14*k);
  if(a?.orion228&&['dodge','inverted','ascension'].includes(a.kind205))for(const side of[-1,1])cue(p.x-g.camera+side*15*k,p.y-z-3*k,p.x-g.camera+(side*15-p.dir*19)*k,p.y-z+4*k);
  if(q.state==='landing'){const u=Math.max(0,Math.min(1,1-p.landing228/(8/60)));c.globalAlpha=(1-u)*.5;c.strokeStyle='#80dfff';c.lineWidth=1;c.beginPath();c.ellipse(p.x-g.camera,p.y,(reduced?14:10+u*16)*k,3*k,0,0,Math.PI*2);c.stroke();}
 }
 c.restore();}
const hud=r.NeonChargeView130.hud;r.NeonChargeView130.hud=g=>g.player.type==='orion'&&N.Orion205.life(g.player).repairUsed?'SYSTEM REPAIR · USED THIS LIFE':hud(g);
const ready=Promise.all(waiting);S.ready=Promise.all([S.ready,ready]);const old=r.OrionView205||{};old.hud=(c,g)=>{if(g.player.type!=='orion')return;c.save();c.textAlign='center';c.font='bold 10px monospace';c.fillStyle='#8ae9ff';c.fillText(N.Orion205.life(g.player).repairUsed?'SYSTEM REPAIR · USED THIS LIFE':'SYSTEM REPAIR · HOLD 3s',480,50);c.restore();};old.pose=p=>{const q=N.Orion384.pose(p,p._viewTime228||0);return[q.family,q.index];};r.OrionView205={...old,portrait,effects,ready};r.OrionView384={pose:N.Orion384.pose,paint,portrait,effects,grabVictim,shockPresentation,burning,foregroundLift,electricBurst,ready,data:D};
// Native weapon segment origins use the same measured hands as the authored frames.
ready.then(()=>{for(const side of['R','L'])for(let n=0;n<8;n++){const q=r.WeaponMotionArt249?.[side==='L'?'orionLeft':'orion']?.[n],f=D.families['grapple-'+side].frames[[1,3,3,15,1,3,3,15][n]];if(q&&f.hand){q.hand=f.hand.slice();q.secondHand=null;}}});
})(globalThis);
