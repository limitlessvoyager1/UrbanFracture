(function(root){
'use strict';
const V=root.NeonCombat.Vigilante,S=root.PolishedSprites,atlas=new Image(),jail=new Image();
const ready=new Promise((resolve,reject)=>{
 atlas.onload=resolve;atlas.onerror=()=>reject(Error('Lockwarden art could not load'));
 atlas.src='assets/vigilante/blackline.avif';
});
jail.src='assets/prison-rebuild/block-a-prison.webp';
S.ready=Promise.all([S.ready,ready]);
const cell=160,scale=1.02;
const boot=149,anchor=79;
function pose(e){
 if(e.hp<=0||e.down||e.stun||e.flight||e.heldBy)return 6;
 const a=e.act,key=a?.vigilanteMove,f=(a?.t??0)*60,m=V.moves[key];
 if(!m)return e.walk?1:0;
 if(f>=m.hit+m.active+7)return 0;
 switch(key){
 case 'backflip':return f>=4&&f<=19?5:0;
 case 'stunShot':return f>=8?2:0;
 case 'baton':return f>=m.hit-2?3:0;
 case 'slide':return f>=m.hit-7?4:1;
 case 'runningKick':return f>=m.hit-5?7:1;
 case 'pellets':return f>=m.hit-4?8:0;
 default:return 0;
 }
}
function draw(c,e,t){
 if(!e.blackline||!atlas.naturalWidth)return false;
 const frame=pose(e),f=(e.act?.t??0)*60,air=frame===5?Math.sin(Math.PI*f/23)*45:frame===7?22:0;
 c.save();
 if(e.hitFlash>0)c.filter='brightness(1.24)';
 if(frame===6&&e.down&&e.landed&&!e.flight){c.translate(0,-9);c.rotate(-.9);}
 c.drawImage(atlas,frame*cell,0,cell,cell,-anchor*scale,-boot*scale-air+(frame===1?Math.sin(t*22)*2:0),cell*scale,cell*scale);
 c.restore();return true;
}
function portrait(c,e,x,y,size){
 if(!e.blackline||!atlas.naturalWidth)return false;
 c.fillStyle='#352a23';c.fillRect(x,y,size,size);
 c.drawImage(atlas,58,6,44,45,x,y,size,size);
 return true;
}
function effects(c,g){
 const e=V.target(g),a=e?.act,f=(a?.t??0)*60;
 if(a?.vigilanteMove==='stunShot'&&f>=11&&f<23){
  c.save();c.strokeStyle='#74dfff';c.globalAlpha=.42;c.setLineDash([6,8]);
  c.beginPath();c.moveTo(e.x-g.camera,e.y-97);c.lineTo(e.x-g.camera+a.rivalDir*420,e.y-97);c.stroke();c.restore();
 }
 if(a?.vigilanteMove==='baton'&&f>=18&&f<25){
  c.save();c.strokeStyle='#9be8ff';c.lineWidth=3;
  c.beginPath();c.ellipse(e.x-g.camera+a.rivalDir*54,e.y-67,56,18,.35*a.rivalDir,0,Math.PI*1.5);c.stroke();c.restore();
 }
 for(const q of g.vigilanteProjectiles??[]){
  const x=q.x-g.camera;
  c.save();
  if(q.kind==='shot'){
   c.fillStyle='#93eaff';c.shadowColor='#38aeff';c.shadowBlur=10;
   c.fillRect(x-8,q.y-96,16,4);
  }else{
   c.strokeStyle=q.exploded?'#ffe4b4':'#f4a565';c.lineWidth=q.exploded?3:1.5;
   c.globalAlpha=q.exploded?Math.max(0,q.life*3):.55+Math.sin(g.time*23)*.25;
   c.beginPath();c.ellipse(x,q.y,37,q.exploded?25:10,0,0,Math.PI*2);c.stroke();
   c.fillStyle='#ffcf8a';c.fillRect(x-2,q.y-3,4,4);
  }
  c.restore();
 }
}
const cash=n=>'$'+n.toLocaleString('en-US');
function arrest(c,g){
 const s=g.vigilanteArrest;
 if(!s)return false;
 c.save();c.setTransform(c.canvas.width/960,0,0,c.canvas.height/540,0,0);
 c.fillStyle='#121725';c.fillRect(0,0,960,540);
 if(jail.naturalWidth)c.drawImage(jail,0,0,960,540);
 c.fillStyle='#10131bba';c.fillRect(0,0,960,540);
 c.textAlign='center';c.fillStyle='#ffd7ae';c.font='700 42px sans-serif';
 c.fillText(s.time>2.7?'TAKEN INTO CUSTODY':'RELEASED ON BAIL',480,235);
 c.fillStyle='#f0ebdf';c.font='20px sans-serif';
 c.fillText(s.time>2.7?'Prime City Detention':(cash(s.paid)+' paid  ·  '+cash(s.due)+' bail balance'),480,282);
 if(s.time<=2.7&&s.due>0)c.fillText('Future cash pickups pay the remaining bail.',480,317);
 c.restore();return true;
}
const prior=S.draw;
S.draw=function(c,e,...args){return draw(c,e,...args)||prior.call(this,c,e,...args);};
root.VigilanteView={ready,draw,portrait,effects,arrest};
})(globalThis);
