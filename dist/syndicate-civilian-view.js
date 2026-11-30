(function(root){
'use strict';
const S=root.PolishedSprites,N=root.NeonCombat,draw=S.draw,atlas=new Image();
const ready=new Promise((resolve,reject)=>{
 atlas.onload=resolve;
 atlas.onerror=()=>reject(Error('Missing Syndicate civilian roster artwork'));
 atlas.src='assets/syndicate-civilians/roster.avif';
});
S.ready=Promise.all([S.ready,ready]);
const clamp=N.clamp;
function paint(c,e,t){
 const a=e.act?.civilianAttack538?e.act:null;
 const kick=a?.name==='frontKick',u=a?clamp(a.t/a.hitAt,0,1):0;
 const snap=a?clamp(1-Math.abs(a.t-a.hitAt)/.20,0,1):0;
 const walk=e.walk&&!a&&!e.down&&!e.flight&&!e.stun;
 const phase=walk?Math.sin(e.walkPhase*2*Math.PI):0;
 const x=e.civilian538.pose%4*90,y=Math.floor(e.civilian538.pose/4)*138;
 const top=96,lower=69,cut=80,legSource=58,left=-54,ground=-164;
 c.save();c.imageSmoothingEnabled=true;
 if(e.down||e.hp<=0){c.translate(0,-11);c.rotate(-Math.PI/2);}
 else if(e.flight){c.translate(0,-23);c.rotate(-.78);}
 else if(e.stun||e.shock)c.transform(1,0,.15,1,0,0);
 if(kick&&snap){
  c.save();c.translate(1,-64);c.rotate(-.57*snap);
  c.drawImage(atlas,x,y+cut,90,legSource,left,-2,108,lower);
  c.restore();
 }else if(walk){
  for(const j of [0,1]){
   c.save();c.translate(j?12:-12,-64);c.rotate((j?1:-1)*phase*.15);
   c.drawImage(atlas,x+j*45,y+cut,45,legSource,left+j*54-(j?12:-12),-4,54,lower);
   c.restore();
  }
 }else c.drawImage(atlas,x,y+cut,90,legSource,left,ground+top,108,lower);
 const lean=a?(kick?-.12*snap:a.ranged?.06*u:.17*snap-.10*u):phase*.035;
 c.save();c.translate(phase*2,-Math.abs(phase)*2);c.transform(1,0,-lean,1,-lean*64,0);
 c.drawImage(atlas,x,y,90,cut,left,ground,108,top);
 if(e.weapon&&!e.down&&!e.flight&&e.hp>0){
  c.save();c.translate(28,-88);
  if(N.Weapons248.category(e.weapon)||e.weapon==='baton'){
   const angle=a?(-.75-u*.55)*(1-snap)+.36*snap:.46;
   root.CombatView248.weapon(c,e.weapon,angle,false,t);
  }else{
   const long=['rifle','smg','shotgun'].includes(e.weapon);
   c.rotate(a?.ranged?0:.32);
   c.fillStyle='#19212b';c.fillRect(-6,1,9,12);
   c.fillStyle='#59626c';c.fillRect(-13,-4,long?52:27,long?8:6);
   c.fillStyle='#23272b';c.fillRect(3,-2,long?45:14,3);
  }
  c.restore();
 }
 c.restore();c.restore();return true;
}
S.draw=function(c,e,t,...rest){
 if(e.civilian538&&atlas.naturalWidth)return paint(c,e,t);
 return draw.call(this,c,e,t,...rest);
};
})(globalThis);
