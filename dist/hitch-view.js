(function(root){
'use strict';
const atlas=new Image(),W=352,H=280,boot=263,scale=182/247;
const load=new Promise((ok,fail)=>{
 atlas.onload=ok;
 atlas.onerror=()=>fail(Error('Hitch sprite atlas is missing'));
 atlas.src='assets/hitch/poses.webp';
});
root.PolishedSprites.ready=Promise.all([root.PolishedSprites.ready,load]);
const poses={darts:2,bolas:3,cable:4,baton:5};
function pose(e){
 if(e.hp<=0||e.down||e.stun||e.shock||e.heldBy)return 0;
 return poses[e.act?.hitchMove]??(e.walk&&e.walkPhase%1<.58?1:0);
}
function draw(c,e){
 if(!e.hitch||!atlas.naturalWidth)return false;
 c.save();c.imageSmoothingEnabled=true;
 if(e.down&&!e.flight){c.translate(0,-13);c.rotate(-1.4);}
 if(e.hitFlash>0)c.filter='brightness(1.25)';
 c.drawImage(atlas,pose(e)*W,0,W,H,-W*.5*scale,-boot*scale,W*scale,H*scale);
 c.restore();return true;
}
function portrait(c,e,x,y,size){
 if(!e.hitch||!atlas.naturalWidth)return false;
 c.fillStyle='#352d35';c.fillRect(x,y,size,size);
 c.drawImage(atlas,147,14,64,64,x,y,size,size);return true;
}
function effects(c,g){
 c.save();
 for(const e of g.enemies){
  const a=e.act;
  if(!e.hitch||!a||!(a.t<a.hitAt)||!['darts','cable','bolas'].includes(a.hitchMove))continue;
  const x=e.x-g.camera,y=e.y,d=a.hitchDir;
  c.lineWidth=1.4;
  c.strokeStyle=a.hitchMove==='darts'?'#b6ed8cbb':a.hitchMove==='bolas'?'#e9c895bb':'#8debffbd';
  c.beginPath();
  const offset=a.hitchMove==='bolas'?10:94;
  c.moveTo(x+d*42,y-offset);
  c.lineTo(x+d*a.reach,y-offset);
  c.stroke();
 }
 for(const q of g.hitchShots??[]){
  const x=q.x-g.camera,y=q.y-(q.key==='bolas'?12:95);
  if(q.key==='darts'){
   c.strokeStyle='#c0fb8d';c.beginPath();c.moveTo(x,y);c.lineTo(x-q.dir*16,y);c.stroke();
  }else{
   c.strokeStyle='#c9b283';
   for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3+g.time*17;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*14,y+Math.sin(a)*10);c.stroke();
   }
  }
 }
 const p=g.player,x=p.x-g.camera,y=p.y;
 if(p.hitchBind?.until>g.time){
  c.strokeStyle='#ecd1a6';c.beginPath();c.ellipse(x,y-12,21,6,0,0,2*Math.PI);c.stroke();
 }
 if(p.hitchPoison?.until>g.time){
  c.strokeStyle='#90cf71';c.beginPath();c.ellipse(x,y+1,22,5,0,0,2*Math.PI);c.stroke();
 }
 if(g.hitchArc?.until>g.time){
  const e=g.hitchArc.owner,start=e.x-g.camera+e.dir*58;
  c.lineWidth=2;c.strokeStyle='#9be7ff';c.beginPath();c.moveTo(start,e.y-114);
  for(let i=1;i<7;i++)c.lineTo(start+(x-start)*i/7,e.y-114+(y-e.y+29)*i/7+Math.sin(i*2+g.time*55)*6);
  c.lineTo(x,y-84);c.stroke();
 }
 c.restore();
}
root.HitchView={load,pose,draw,portrait,effects};
})(globalThis);
