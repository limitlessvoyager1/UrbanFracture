
(function(root){'use strict';const N=root.NeonCombat,O=N.Orion205,C=O.config,{clamp}=N;
C.electric={standard:.36,strong:.23,mini:.16,boss:.10,immune:1.15,repeatWindow:4};C.repairMove=O.def(20,0,24);C.meteorMove=O.def(20,29,38,{recover:49,total:87});C.currentMove=O.def(26,26,38);C.laserMove=O.def(32,19.8,50,{recover:60,total:100,depth:30,radius:19});C.moves.ascension=O.def(18,5,130,{recover:113,total:153,release:77});
function effect(g,kind,x,y,extra={}){(g.orionElectric205??=[]).push({kind,x,y,at:g.time,life:.35,radius:90,...extra});}
const tier=e=>e.colt204?'boss':e.routeTruck197||e.casinoSecurity192?'strong':N.Niko185.category(e);
function shock(g,e,a,key,grounded=false){if(!e||e.hp<=0||e.down&&!grounded||e.flight||g.bossProtected(e))return false;const q=e.electric205??={until:0,last:-99,repeats:0};if(g.time<q.until||e.wakeArmor>0||e.act?.uncounterable||e.act?.scripted||e.phaseTransition)return false;q.repeats=g.time-q.last<C.electric.repeatWindow?q.repeats+1:0;q.last=g.time;const duration=(key==='current'?({standard:.55,strong:.32,mini:.25,boss:.16}[tier(e)]??C.electric[tier(e)]):C.electric[tier(e)])/Math.pow(2,Math.min(2,q.repeats));q.until=g.time+duration+C.electric.immune;e.shock=Math.max(e.shock||0,duration);e.stun=Math.max(e.stun||0,duration);if(tier(e)!=='boss'&&!e.act?.armored){e.act=null;e.walk=0;}g.event('orionShock205',{enemy:e.id,seconds:duration,key});return true;}
function chain(g,a,v,damage,radius,cap){for(const e of g.enemies.filter(e=>e!==v&&O.valid(g,e)&&!e.down&&!e.heldBy&&Math.abs(e.y-a.groundY)<24&&Math.abs(e.x-v.x)<radius).slice(0,cap)){if(O.hit(g,a,e,damage,'chain',{electric:true}))effect(g,'arc',v.x,a.groundY-85,{to:e.x});}}
function repair(g){const p=g.player;if(p.type!=='orion'||O.locked(g)||O.life(p).repairUsed||p.stun||p.down||p.heldBy||p.hold||p.jump||p.act&&p.act.name!=='chargeHold130')return false;return !!O.begin(g,'repair',C.repairMove);}
function available(g){const p=g.player;return p.type==='orion'&&!O.locked(g)&&g.isFree(p)&&!p.hold&&!p.jump&&!p.sticky166&&!p.standingLock;}
function special(g,input={}){const p=g.player;if(!available(g)||p.specialCd>0)return false;const forward=((input.right?1:0)-(input.left?1:0))*p.dir>0,cost=forward?18:16;if((globalThis.NeonCombat?.Energy316?!N.Energy316.can(g,forward?'powerful':'standard',forward?'laser':'current'):p.hp<=cost))return false;g.cancelCharge();const ok=!!O.begin(g,forward?'laser':'current',forward?C.laserMove:C.currentMove);if(ok){(globalThis.NeonCombat?.Energy316?N.Energy316.pay(g,forward?'powerful':'standard',forward?'laser':'current'):(p.hp-=cost));p.specialCd=1.7;p.inv=0;}return ok;}
function meteor(g){const p=g.player;if(!available(g)||p.blitzRecovery>0)return false;g.cancelCharge();p.blitzRecovery=3.6;if(g.time<=p.blitzUntil)p.dir=p.blitzDir||p.dir;p.blitzUntil=0;return !!O.begin(g,'meteor',C.meteorMove);}
function specialPair(g){const p=g.player;if(!p.hold||p.specialCd>0||(globalThis.NeonCombat?.Energy316?!N.Energy316.can(g,'grab','ascension'):p.hp<=25))return false;const ok=O.pair(g,'ascension');if(ok){(globalThis.NeonCombat?.Energy316?N.Energy316.pay(g,'grab','ascension'):(p.hp-=25));p.specialCd=2.3;p.inv=0;}return ok;}
function edge(g,a,range=960,height=180){const p=g.player,dir=a.dir205,camera=g.camera||0;let end=range===Infinity?(dir>0?camera+960:camera):(dir>0?Math.min(camera+960,p.x+range,g.bounds.max):Math.max(camera,p.x-range,g.bounds.min));for(const q of g.props||[]){if(!q.solid||q.hp<=0&&!q.routeCar197)continue;const w=q.width205||(q.routeCar197?375:q.kind==='table'?80:44),h=q.height205||(q.routeCar197?160:q.kind==='table'?60:70),floor=q.y??a.groundY;if(Math.abs(floor-a.groundY)>30||height>h)continue;const hit=q.x-dir*w/2;if((hit-p.x)*dir>0&&(end-hit)*dir>0)end=hit;}return end;}
function visor(g,a){const art=O.artOptic384?.(g,a);if(art)return art;const p=g.player,s=N.Forest125.scale(p);const h=a.dir205>0?{x:4.7158,z:119.9158}:{x:-13.4737,z:120.5895};return{x:p.x+h.x*s,y:a.groundY-h.z*s*O.verticalScale(p),z:h.z*s*O.verticalScale(p)};}
function beamHit(g,a,e,v,end){
 const d=a.def228,dir=a.dir205;
 if(!O.valid(g,e)||e.down||e.heldBy||e.pairVisual||e.act?.scripted||Math.abs(e.y-a.groundY)>d.depth)return;
 if((e.x-v.x)*dir<0||(e.x-end)*dir>0)return;
 const k=N.Plane304?.scale(g,e)??N.Forest125.scale(e),z=N.Plane304?.height(g,e)??O.height(e);
 if(v.z+d.radius<z+24*k||v.z-d.radius>z+135*k)return;
 const hp=e.hp;
 if(!O.hit(g,a,e,23,'laser',{electric:true})&&e.hp>=hp)return;
 const at=g.time,heavy=tier(e),locked=e.phaseTransition||e.act?.uncounterable||e.act?.armored;
 const distance=heavy==='boss'?16:heavy==='mini'||heavy==='strong'?27:42;
 e.orionBurn205={at,dir,zone:g.zone,until:at+1.05,next:at+.3,ticks:3,travel:0,distance};
 if(e.hp>0&&!e.down&&!e.flight&&!locked){
  e.stun=Math.max(e.stun||0,heavy==='boss'?.18:.28);
  e.act=null;e.walk=0;
 }
 g.event('orionBeamHit205',{enemy:e.id,dir});
}
function advanceBeamHits(g){
 if(O.locked(g))return;
 for(const e of g.enemies){
  const burn=e.orionBurn205;
  if(!burn||burn.zone!==g.zone||g.time>=burn.until||e.hp<=0||e.dormant||e.fleeing)continue;
  const u=clamp((g.time-burn.at)/.2,0,1),travel=burn.distance*(1-(1-u)**2);
  const dx=travel-burn.travel;
  burn.travel=travel;
  if(dx>0&&!e.down&&!e.flight&&!e.heldBy&&!e.pairVisual&&!g.bossProtected(e)){
   const bounds=g.combatBounds||g.bounds;
   let target=clamp(e.x+burn.dir*dx,bounds.min,bounds.max);
   for(const prop of g.props||[]){
    if(!prop.solid||prop.hp<=0||Math.abs((prop.y??e.y)-e.y)>22)continue;
    const wall=prop.x-burn.dir*((prop.width205||(prop.kind==='table'?80:44))/2+12);
    if((wall-e.x)*burn.dir>=0&&(target-wall)*burn.dir>0)target=wall;
   }
   e.x=target;
  }
  if(burn.ticks>0&&g.time+1e-7>=burn.next){
   burn.ticks--;burn.next+=.3;
   if(!e.heldBy&&!e.pairVisual&&!e.grappleSession119?.active&&!g.bossProtected(e)&&!e.act?.scripted){
    // Burn ticks carry no hitstun and leave native invulnerability in place.
    const inv=e.inv,flash=e.hitFlash;
    g.damage(e,2,burn.dir,false,{attacker:g.player,statusTick257:true,ground:true});
    e.inv=inv;e.hitFlash=flash;
   }
  }
 }
}
function area(g,a,radius,damage,key){for(const e of g.enemies){if(!O.valid(g,e)||e.heldBy||e.down||Math.abs(e.x-g.player.x)>radius||Math.abs(e.y-a.groundY)>26||O.height(e)>65)continue;if(O.hit(g,a,e,damage,key,{electric:true}))O.launch(g,a,e,110,3);}}
O.advanceSpecial=function(g,p,a,dt){const f=a.t*60,k=a.kind205;
 if(k==='repair'){p.orionPose205=['locomotion',13];O.once(a,'repairCompletion',20,()=>{if(p.act!==a||p.hp<=0||p.stun||p.down||O.life(p).repairUsed)return;O.life(p).repairUsed=true;p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*.17));if(N.Energy316)N.Energy316.change(g,p.maxDefense-p.defense,'once-per-life System Repair');else p.defense=p.maxDefense;p.defenseDelay=0;effect(g,'repair',p.x,p.y-60);g.event('orionRepair205');});return;}
 if(k==='meteor'){const u=clamp((f-20)/22,0,1);p.x=clamp(a.fromX+a.dir205*105*u,g.bounds.min,g.bounds.max);p.jump=f>=20&&f<42?.68*(1-u):0;p.jumpVx=p.jumpVy=0;p.grappleZ=0;p.orionPose205=['combat',f<20?10:f<42?11:12];O.once(a,'impact',42,()=>{effect(g,'impact',p.x,a.groundY,{radius:135,life:.45});area(g,a,135,22,'meteor');g.event('powerSlam');});return;}
 if(k==='current'){O.once(a,'audio',26,()=>g.event('orionCurrent205'));p.orionPose205=['combat',f<26?10:13];
  // Three finite fronts, one native damage receipt per enemy for the whole move.
  for(let pulse=0;pulse<3;pulse++){const age=f-26-pulse*6;if(age<0||age>=14)continue;for(const dir of[-1,1]){const boundary=dir>0?Math.min((g.camera||0)+960,g.bounds.max):Math.max(g.camera||0,g.bounds.min),reach=Math.max(0,(boundary-p.x)*dir*.5),u=clamp(age/12,0,1),previous=a.currentFront400?.[pulse+':'+dir]||0,r=reach*u;(a.currentFront400??={})[pulse+':'+dir]=r;effect(g,'wave',p.x+dir*r,a.groundY,{life:.1,radius:32,pulse,dir,reach});for(const e of g.enemies){const dx=(e.x-p.x)*dir;if(!O.valid(g,e)||e.down||e.heldBy||O.height(e)>24||Math.abs(e.y-a.groundY)>23||dx<Math.max(0,previous-20)||dx>Math.min(reach,r+20))continue;O.hit(g,a,e,17,'current',{electric:true});}}}return;}
 if(k==='laser'){
  const d=a.def228,active=f+1e-7>=d.start&&f<d.start+d.active;
  O.once(a,'audio',d.start,()=>g.event('orionLaser205'));
  const v=visor(g,a),limit=edge(g,a,Infinity,v.z-d.radius),end=(limit-v.x)*a.dir205>0?limit:v.x;
  a.beam228={x:v.x,y:v.y,to:end,plane:a.groundY,depth:d.depth,radius:d.radius,active};
  if(active)for(const e of g.enemies)beamHit(g,a,e,v,end);
  return;
 }
 if(k==='ascension'){const v=a.victim;if(!O.valid(g,v)){O.clean(g,a,true);return;}const up=clamp((f-23)/22,0,1),down=clamp((f-57)/20,0,1),z=f<23?0:f<45?190*up:f<57?190:190*(1-down);p.grappleZ=f<77?z:f<113?Math.sin(clamp((f-85)/28,0,1)*Math.PI)*20:0;p.orionPose205=['grapple',f<18?3:f<23?4:f<45?10:f<57?2:f<77?12:f<95?13:15];if(!a.released205)O.hold(g,a,40,-100+60*down,Math.PI*down,z/N.Forest125.scale(p));O.once(a,'uppercut',18,()=>(g.event('orionAscend205'),O.hit(g,a,v,10,'uppercut',{paired:true,electric:true})));O.once(a,'slam',77,()=>{O.hit(g,a,v,38,'slam',{paired:true,electric:true});p.grappleZ=0;O.ground(g,a);effect(g,'impact',v.x,a.groundY,{radius:260,life:.85});for(const e of g.enemies){if(e===v||!O.valid(g,e)||e.down||e.heldBy||O.height(e)>65||Math.pow((e.x-v.x)/260,2)+Math.pow((e.y-a.groundY)/78,2)>1)continue;const facing=a.dir205;a.dir205=Math.sign(e.x-v.x)||facing;try{if(O.hit(g,a,e,10,'ascensionBlast',{electric:true}))O.launch(g,a,e,190,3);}finally{a.dir205=facing;}}g.event('powerSlam');});return;}
};Object.assign(O,{repair,special,specialPair,meteor,shock,tier,chain,edge,visor,effect,advanceBeamHits,phase:'complete228'});
})(typeof window!=='undefined'?window:globalThis);
