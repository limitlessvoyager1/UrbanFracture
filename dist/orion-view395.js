/* New authored whole-body blitz poses; native world transform and clocks remain owners. */
(function(r){'use strict';const N=r.NeonCombat,S=r.PolishedSprites,D=r.Orion395Data,pre=S.draw,im=new Image(),ready=new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(Error('Missing Orion395 blitz atlas'));im.src=D.src;});S.ready=Promise.all([S.ready,ready]);
S.draw=function(c,p,t,...args){const a=p.act;if(p.type!=='orion'||!a?.orion228||a.kind205!=='meteor'||a.cleaned205||p.down||p.stun||p.shock||p.heldBy)return pre(c,p,t,...args);const i=N.Orion395.index(a.t*60)+(a.dir205<0?12:0),f=D.frames[i],k=D.scale;c.save();c.scale(p.dir,1);c.imageSmoothingEnabled=true;try{c.drawImage(im,...f.rect,-f.ax*k,-f.ay*k,256*k,256*k);p.render395={frame:i,source:D.src,hand:f.hand,scale:k};return true;}finally{c.restore();}};
function drawBlast(c,g,reduced){
 const burst=r.OrionView384?.electricBurst;
 if(!burst)return;
 for(const e of g.orionElectric205||[]){
  const u=(g.time-e.at)/e.life;
  if(e.kind!=='meteor395'||u<0||u>=1)continue;
  const x=e.x-g.camera,y=e.y,opening=Math.min(1,u*2.9),spread=e.radius*(.16+.39*opening);
  // Two outward transformer flashes share the impact's actual ground origin.
  for(const side of [-1,1]){
   c.save();
   c.translate(x+side*spread,y-10);
   c.scale(side, .74);
   burst(c,0,0,e.radius*.0102,u,11,reduced);
   c.restore();
  }
  c.save();
  c.globalAlpha=(1-u)**2*.86;
  c.strokeStyle='#a1f3ff';c.lineWidth=3;
  c.beginPath();c.ellipse(x,y,e.radius*(.21+.79*opening),5+23*opening,0,0,Math.PI*2);c.stroke();
  c.restore();
 }
}
for(const view of new Set([r.OrionView205,r.OrionView384])){if(!view)continue;const old=view.effects;view.effects=function(c,g,reduced=false){old?.call(this,c,g,reduced);drawBlast(c,g,reduced);};}r.OrionView395={ready,drawBlast};
})(globalThis);
