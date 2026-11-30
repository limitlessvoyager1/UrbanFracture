(function(root){
'use strict';
const S=root.PolishedSprites,K=root.ConquerCity;
if(!S||!K||typeof root.Image!=='function')return;
function load(image,file){
 return new Promise((resolve,reject)=>{
  image.onload=()=>resolve(true);
  image.onerror=()=>reject(new Error('Kiyomi artwork unavailable: '+file));
  image.src='assets/kiyomi-city/'+file;
 });
}
const pending=[S.ready],wardrobe=new Map();
for(const id of K.actors.kiyomi.costumes){
 const costume=K.costumeFor(id),art={};
 for(const key of ['atlas','idle','portrait']){
  art[key]=new Image();
  pending.push(load(art[key],costume[key]));
 }
 wardrobe.set(id,art);
}
S.ready=Promise.all(pending);
const costumeArt=f=>wardrobe.get(f.costumeCity)??wardrobe.get(K.defaultCostume);
function frame(f,inBase=false){
 if(f.act?.name==='kiyomiPunch')return f.act.t>.07&&f.act.t<.22?12:8;
 if(f.act?.name==='kiyomiKick')return f.act.t>.10&&f.act.t<.30?13:f.jump?10:8;
 if(f.act?.name==='dodge')return 15;
 if(f.blocking)return 14;
 if(f.jump>0)return f.jump>.58?9:f.jump<.08?11:10;
 if(f.walk)return (f.running?4:0)+Math.floor(4*((f.running?f.runPhase:f.walkPhase)||0))%4;
 return inBase&&!f.act&&!f.stun&&!f.shock&&!f.down&&!f.flight&&!f.hold&&!f.heldBy&&f.hp>0?16:8;
}
function drawKiyomi(c,f,game){
 if(f.type!=='kiyomi')return false;
 const inBase=game?.player===f&&root.ConquerCity?.safe(game)&&root.SyndicateBase?.active(game);
 const i=frame(f,inBase),px=208,scale=.67,art=costumeArt(f),image=i===16?art.idle:art.atlas;
 if(!image.naturalWidth)return false;
 const row=i===16?0:Math.floor(i/4);
 c.save();
 c.imageSmoothingEnabled=true;
 c.drawImage(image,(i%4)*px,row*px,px,px,-104*scale,-192*scale,px*scale,px*scale);
 c.restore();
 return true;
}
const draw=S.draw;
S.draw=function(c,f,t,...args){
 return f.type==='kiyomi'?drawKiyomi(c,f):draw.call(this,c,f,t,...args);
};
function portrait(c,f,x,y,size){
 const image=costumeArt(f).portrait;
 if(image.naturalWidth)c.drawImage(image,x,y,size,size);
}
root.KiyomiCityView={frame,draw:drawKiyomi,portrait};
})(globalThis);

(function(root){
'use strict';
const S=root.PolishedSprites,M=root.NeonCombat?.Martial212;
if(!S||!M||typeof Image!=='function')return;
const atlas=new Image();
let frames,hands;
const base='assets/martial542/';
const ready=Promise.all([
 new Promise((resolve,reject)=>{
  atlas.onload=resolve;
  atlas.onerror=()=>reject(Error('Martial Artist atlas missing'));
  atlas.src=base+'poses.webp';
 }),
 fetch(base+'poses.json').then(r=>{
  if(!r.ok)throw Error('Martial Artist anchors missing');
  return r.json();
 }).then(data=>{frames=data.frames;hands=data.hands;})
]);
S.ready=Promise.all([S.ready,ready]);
function blade(c,length){
 c.save();
 c.fillStyle='#332b26';c.fillRect(-13,-3,16,6);
 c.fillStyle='#c6a565';c.fillRect(-2,-6,4,12);c.fillRect(-13,-3,3,6);
 c.fillStyle='#c3d0dc';c.strokeStyle='#41566a';c.lineWidth=1.3;
 c.beginPath();c.moveTo(2,-4);c.lineTo(length-13,-5);c.quadraticCurveTo(length-4,-5,length,0);
 c.lineTo(length-17,5);c.lineTo(2,3);c.closePath();c.fill();c.stroke();
 c.strokeStyle='#edf8ff';c.beginPath();c.moveTo(4,-2.5);c.lineTo(length-10,-4);c.stroke();c.restore();
}
function frame(f){
 const a=f.act,armed=f.weapon==='daoSword542';
 if(f.pairVisual||f.heldBy)return 'held';
 if(f.down||f.hp<=0)return f.hp>0&&f.downTotal-f.downAge<.20?'rise':'down';
 if(f.flight||f.stun||f.shock)return armed?'swordHurt':'hurt';
 if(M.swordAction(a?.kind212))return M.swordRig(a).pose;
 const k=a?.kind212,t=a?.t??0;
 if(k==='guard'||k==='ready'||f.guarding)return armed?'swordLow':'block';
 if(k==='kip')return t<a.total*.55?'rise':'guard';
 if(k==='step'&&f.walk||!a&&f.walk){
  const step=Math.floor((f.walkPhase||0)*4)%4;
  return armed?'swordWalk'+(step>>1):'walk'+step;
 }
 if(k==='fly')return a.lift212>0?'fly':t<a.hitAt?'block':'guard';
 if(k==='grabCounter'&&t<a.recoveryStart212)return 'reach';
 if(k==='combo'){
  const index=a.def212.stages.findIndex(q=>t*60>=q.at-1e-6&&t*60<q.end);
  if(index>=0)return ['punch','midKick','highKick'][index];
  if(t<a.recoveryStart212)return 'block';
 }
 if(['high','intercept','punchCounter','kickCounter','sweep','wakeKick'].includes(k)&&t>=a.hitAt-.06&&t<a.recoveryStart212)
  return ({high:'highKick',intercept:a.antiAir?'intercept':'midKick',punchCounter:'punch',kickCounter:'midKick',sweep:'sweep',wakeKick:'sweep'})[k];
 return armed?'swordReady':'guard';
}
function draw(c,f){
 if(!f.martialArtist542||!frames||!atlas.naturalWidth)return false;
 const name=frame(f),[x,y,dw,dh,w,h,anchor]=frames[name],a=f.act;
 c.save();
 if(a?.lift212)c.translate(0,-a.lift212);
 if(f.hitFlash>0)c.filter='brightness(1.25)';
 c.imageSmoothingEnabled=true;
 c.drawImage(atlas,x,y,dw,dh,-anchor,-h,w,h);
 const animated=f.weapon==='daoSword542'&&M.swordAction(a?.kind212)&&!f.stun&&!f.down&&!f.flight&&!f.heldBy&&!f.pairVisual;
 const hand=animated?M.swordRig(a).hand:hands[name];
 if(f.weapon==='daoSword542'&&hand){
  const r=animated?M.swordRig(a):{angle:-.63,length:83};
  c.translate(...hand);c.rotate(r.angle);blade(c,r.length);
 }
 c.restore();return true;
}
function portrait(c,f,x,y,size){
 if(!f.martialArtist542||!frames||!atlas.naturalWidth)return false;
 const [sx,sy,dw,dh,w,h,anchor]=frames.swordReady;
 c.fillStyle='#1e2836';c.fillRect(x,y,size,size);
 c.drawImage(atlas,sx+Math.max(0,anchor-18)*dw/w,sy,33*dw/w,46*dh/h,x,y,size,size);
 return true;
}
const old=S.draw;
S.draw=function(c,f,...args){return draw(c,f)||old.call(this,c,f,...args);};
root.MartialArtist542View={ready,frame,draw,portrait,blade};
})(globalThis);
