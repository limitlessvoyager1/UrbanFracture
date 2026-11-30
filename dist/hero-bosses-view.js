/* Solo hero challenge presentation, reusing each hero's shipped sprite owner. */
(function(root){
'use strict';
const N=root.NeonCombat,B=N.HeroBosses;
const art=new WeakMap();
function actor(e){
 let f=art.get(e);
 if(!f){f=N.actor(e.heroBoss,e.x,e.y);art.set(e,f);}
 const d=B.get(e),a=e.act,m=a?.heroBossData;
 const frame=(a?.t??0)*60;
 const attacking=a?.heroBossPair&&!a.heroBossImpact||a?.heroBossMove&&m&&!m.utility&&frame<m.hit+12;
 Object.assign(f,{x:e.x,y:e.y,dir:e.dir,hp:e.hp,down:e.down,downAge:e.downAge,downTotal:e.downTotal,
  stun:e.stun,shock:e.shock,hitFlash:e.hitFlash,flight:e.flight,walk:e.walk,walkPhase:e.walkPhase,
  blocking:m?.utility==='guard',hold:e.hold,heldBy:e.heldBy,costume:d.costume,novaCostume:d.costume,broxtonCostume:d.costume,act:null});
 if(attacking){
  const t=a.heroBossPair?a.t:Math.max(0,a.t-(m.hit/60-.16));
  f.act={name:m.pose,t,hitAt:a.heroBossPair?a.hitAt:.16,total:a.total,combo:0,damage:m.damage};
  if(e.heroBoss==='jack'&&m.pose==='combo')Object.assign(f.act,{jack:'combo',index:0,t:14/60});
 }
 return f;
}
function draw(c,e,t,scale,paint){
 const d=B.get(e);
 if(!d)return false;
 const m=e.act?.heroBossData,phase=(e.act?.t??0)*60,f=actor(e);
 const lift=m?.lift&&phase>8&&phase<m.hit+4?Math.sin(Math.PI*(phase-8)/(m.hit-4))*m.lift:0;
 c.save();
 c.translate(0,-lift);
 if(m?.utility){c.shadowColor=d.trim;c.shadowBlur=8;}
 if(!d.costume)c.filter='brightness(.88) saturate(.84)';
 const ok=paint(c,f,t,scale);
 c.restore();
 return ok;
}
function portrait(c,e,x,y,size){
 if(!B.get(e))return false;
 c.save();c.fillStyle='#171925';c.fillRect(x,y,size,size);
 c.beginPath();c.rect(x,y,size,size);c.clip();
 c.translate(x+size*.5,y+size*(e.heroBoss==='broxton'?2.65:2.46));c.scale(size/57,size/57);
 const f=actor(e);
 root.PolishedSprites.draw(c,{...f,hp:e.maxHp,down:0,flight:null,act:null,walk:0,blocking:false,hold:null,heldBy:null},0);
 c.restore();return true;
}
function gunner(c,g,e,a){
 if(e.heroBoss!=='forest'||!root.PolishedSprites)return;
 const f=(a?.t??0)*60,m=a?.heroBossData,doing=m?.dog&&f<m.hit+22,d=e.dir;
 const approach=doing?(f<m.hit?N.clamp((f-5)/(m.hit-5),0,1):N.clamp(1-(f-m.hit)/22,0,1)):0;
 const travel=approach*Math.min(m?.reach??0,Math.abs(g.player.x-e.x)+34);
 c.save();c.translate(e.x-g.camera+d*(-35+travel),e.y+19);c.scale(d*.91,.91);
 root.PolishedSprites.draw(c,{type:'gunner125',dir:d,state:doing?'run':'follow',walk:doing?1:e.walk,phase:g.time%1,z:0},g.time);
 c.restore();
}
function effects(c,g){
 for(const e of g.enemies){
  const d=B.get(e);
  if(!d||e.hp<=0||e.entry)continue;
  const a=e.act,m=a?.heroBossData,f=(a?.t??0)*60,dir=e.dir,x=e.x-g.camera,y=e.y;
  gunner(c,g,e,a);
  c.save();c.strokeStyle=d.trim;c.lineWidth=e.heroChallenge.phase?2.35:1.5;
  c.globalAlpha=e.heroChallenge.phase?.89:.58;
  c.beginPath();c.ellipse(x,y+3,24,6,0,0,2*Math.PI);c.stroke();
  c.globalAlpha=1;
  if(m&&!a.heroBossPair&&(m.arc||m.beam||m.volley)&&f>=m.hit-11&&f<m.hit+6){
   const hit=f>=m.hit;
   c.globalAlpha=hit?.92:.32;
   c.lineWidth=hit?(m.beam?8:3):2;
   if(!hit)c.setLineDash([8,5]);
   c.beginPath();
   c.moveTo(x+dir*25,y-86);
   if(m.arc)c.quadraticCurveTo(x+dir*m.reach*.7,y-121,x+dir*m.reach,y-66);
   else c.lineTo(x+dir*m.reach,y-86);
   c.stroke();
  }
  c.restore();
 }
}
root.HeroBossesView={draw,portrait,effects,actorVisual565:actor};
})(globalThis);
