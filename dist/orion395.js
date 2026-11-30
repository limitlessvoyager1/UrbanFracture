/* Owner-requested high forward leap and one electrical ground-punch impact. */
(function(r){'use strict';const N=r.NeonCombat,O=N.Orion205,D=r.Orion395Data,{clamp}=N;
const C={takeoff:12,impact:48,recover:55,total:93,height:180,travel:247,radius:205,depth:52,blastHeight:150,damage:25,knockback:220,arc:76,flight:.54};
O.config.meteorMove=O.def(C.takeoff,C.impact-C.takeoff+1,C.total-C.impact-1,{recover:C.recover,total:C.total});
function index(f){let i=0;while(i+1<D.at.length&&f+1e-7>=D.at[i+1])i++;return i;}
function socket(g,p,a,f=C.impact){const i=index(f)+(a.dir205<0?12:0),h=D.frames[i].hand,k=N.Forest125.scale(p);return{x:p.x+h[0]*k,y:a.groundY+h[1]*k*O.verticalScale(p),index:i};}
function eligible(g,e,x,y){return e.hp>0&&g.enemies.includes(e)&&!e.dormant&&!e.fleeing&&!g.bossProtected(e)&&!e.phaseTransition&&!e.act?.scripted&&!e.inv&&!e.wakeInv&&!e.heldBy&&!e.pairVisual&&!e.forestLock125&&!e.flight&&N.Plane304.height(g,e)<=C.blastHeight&&((e.x-x)/C.radius)**2+((e.y-y)/C.depth)**2<=1;}
function impact(g,p,a){const h=socket(g,p,a),victims=[];a.box228={x:h.x,y:a.groundY,z:45,rx:C.radius,depth:C.depth,rz:75,limb:'robotic right fist electrical explosion'};
 for(const e of g.enemies){if(!eligible(g,e,h.x,a.groundY))continue;const dir=Math.sign(e.x-h.x)||a.dir205,hp=e.hp,z=N.Plane304.height(g,e),guard=e.guarding,blocking=e.blocking;e.guarding=0;e.blocking=false;let accepted;try{accepted=g.damage(e,C.damage,dir,true,{attacker:p,action169:a,damageEvent169:'meteor395',ground:!!e.down,unblockable102:true,weaponArmor249:true});}finally{if(e.hp===hp){e.guarding=guard;e.blocking=blocking;}}
  if(!accepted&&e.hp>=hp)continue;a.connected205=true;a.hits228.add('meteor395:'+e.id);O.shock(g,e,a,'meteor395',true);e.dir=-dir;if(e.fall287)e.fall287.sourceDir=-dir;e.down=0;e.stun=0;e.act=null;e.walk=0;e.grappleZ=0;e.jump=0;e.grabImmune=Math.max(e.grabImmune||0,1.5);
  // One admitted damage call, then the existing palm-flight player. No zero-damage launch hit.
  const edge=clamp(e.x+dir*C.knockback,g.combatBounds.min+12,g.combatBounds.max-12);
  const to=dir>0?Math.max(e.x,edge):Math.min(e.x,edge);
  e.flight={style:'palm',bornAt:g.time,t:0,total:C.flight,from:e.x,to,hits:new Set(),collateral:0,startZ:z,startAngle:0,arc:C.arc,descending:false,meteor395:true};victims.push({id:e.id,dir,damage:hp-e.hp});
 }
 a.impact395={frame:C.impact,x:h.x,y:a.groundY,victims};O.effect(g,'meteor395',h.x,a.groundY,{radius:C.radius,life:.58});g.shake=Math.max(g.shake||0,9);g.event('powerSlam');g.event('orionBlitz395',a.impact395);
}
const advance=O.advanceSpecial;O.advanceSpecial=function(g,p,a,dt){if(a.kind205!=='meteor')return advance.call(this,g,p,a,dt);let f=a.t*60;if(Math.abs(f-C.impact)<1e-6)f=C.impact;const u=clamp((f-C.takeoff)/(C.impact-C.takeoff),0,1);p.x=clamp(a.fromX+a.dir205*C.travel*u,g.bounds.min,g.bounds.max);p.y=a.groundY;p.dir=a.dir205;p.jump=f>=C.takeoff&&f<C.impact?.68*(1-u):0;p.jumpVx=p.jumpVy=0;p.grappleZ=f>=C.takeoff&&f<C.impact?4*u*(1-u)*C.height:0;a.highLeap395=true;a.grip228=socket(g,p,a,f);a.grip228.y-=p.grappleZ;p.orionPose205=['combat',f<C.takeoff?10:f<C.impact?11:12];O.once(a,'impact395',C.impact,()=>impact(g,p,a));};
function clear(p,a){if(a?.kind205==='meteor'){p.jump=p.grappleZ=p.jumpVx=p.jumpVy=0;}}
const clean=O.clean;O.clean=function(g,a,...args){clear(g.player,a);return clean.call(this,g,a,...args);};const finish=O.finish;O.finish=function(g,p,a,...args){clear(p,a);return finish.call(this,g,p,a,...args);};N.Orion395={config:C,index,socket,eligible};
})(globalThis);
