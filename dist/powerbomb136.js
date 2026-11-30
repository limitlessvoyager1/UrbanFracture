
(function(root){'use strict';const N=root.NeonCombat,P=N.Brawler.prototype,old={};for(const k of ['holdAction','start','advanceHeroAction','hitPlayerAttack','finishHeroAction','tick','reset'])old[k]=P[k];
const C={combo:N.BroxtonComboDamage136,multipliers:{primary:1.80,direct:.65,shock:.30},cost:23,cooldown:1.2,total:1.14,impact:.70,liftEnd:.26,takeoff:.37,apex:.56,heightRatio:.625,shockWidths:2.5,characterWidth:44,characterHeight:145,depthHalf:12,hitStop:.045};
const E=u=>{u=N.clamp(u,0,1);return u*u*(3-2*u)},M=(a,b,u)=>a+(b-a)*u,strong=e=>['enforcer','bouncer','security'].includes(e.type),boss=e=>['boss','gangster'].includes(e.type),scale=(g,e)=>N.Forest125.scale(e)*(e.type==='security'?1/1.08:1)*(g.zone===11?1.12:1),overlap=(a,b)=>a.left<=b.right&&a.right>=b.left&&a.top<=b.bottom&&a.bottom>=b.top;
function comboDamage(g){return C.combo.reduce((a,b)=>a+b,0);}
function values(total){return Object.fromEntries(Object.entries(C.multipliers).map(([k,v])=>[k,total*v]));}
function shape(g,v){const measured=root.PolishedSprites?.powerbombBody136?.(v),s=scale(g,v);return{local:measured?.bounds||{left:-22,right:22,top:-126,bottom:0},scale:s,scaleX:s*(v.type==='security'?1.08:1),sourceDir:v.dir};}
function rotated(q,angle){const b=q.body136.local,S=q.body136.scale,X=q.body136.scaleX||S,d=q.body136.sourceDir,p=q.pivot,cs=Math.cos(angle),sn=Math.sin(angle);return[[b.left,b.top],[b.right,b.top],[b.right,b.bottom],[b.left,b.bottom]].map(([x,y])=>({x:d*X*cs*x-X*sn*(y+p),y:d*S*sn*x+S*cs*(y+p)}));}
function jump(q,t){const h=q.jumpHeight136;if(t<C.takeoff||t>=C.impact)return 0;if(t<C.apex){const u=(t-C.takeoff)/(C.apex-C.takeoff);return h*(1-(1-u)*(1-u));}const u=(t-C.apex)/(C.impact-C.apex);return h*(1-u*u);}
function sample(q,t){const lift=E(t/C.liftEnd),drop=E((t-C.apex)/(C.impact-C.apex)),d=q.dir,S=q.heroScale136,z=jump(q,t),load=E((t-C.liftEnd)/(C.takeoff-C.liftEnd)),angle=d*Math.PI*.5*drop;
const cx=M(M(q.startVictimX136,q.baseX+d*10,lift),q.landingX136,drop),shoulder=q.groundY-126*S,cy=M(M(q.startVictimY136,shoulder,lift)-z,q.landingY136,drop);
return{cx,cy,angle,hx:q.baseX,hz:z,turn:0,u:N.clamp(t/C.impact,0,1),phase136:t<C.liftEnd?'LIFT':t<C.takeoff?'LOAD':t<C.apex?'JUMP':t<C.impact?'DRIVE':t<C.impact+.18?'IMPACT':'RECOVERY',load136:load};}
N.PairPowerbomb136={sample};root.NeonPairMotion.definitions.set('powerbomb136',sample);
function landing(g,a){const q=a.pair,s=sample(q,C.impact),pts=rotated(q,s.angle),left=s.cx+Math.min(...pts.map(p=>p.x)),right=s.cx+Math.max(...pts.map(p=>p.x));return{left,right,top:q.groundY-C.depthHalf*q.body136.scale,bottom:q.groundY+C.depthHalf*q.body136.scale,x:s.cx,y:q.groundY,visual:{left,right,top:s.cy+Math.min(...pts.map(p=>p.y)),bottom:s.cy+Math.max(...pts.map(p=>p.y))}};}
function targetBox(g,e){const s=scale(g,e);return{left:e.x-22*s,right:e.x+22*s,top:e.y-12*s,bottom:e.y+12*s};}
function apply(g,a){const p=g.player,q=a.pair,v=a.victim,s=sample(q,a.t);p.x=q.baseX;p.y=q.groundY;p.dir=q.dir;p.jump=0;p.walk=0;p.running=false;p.grappleZ=jump(q,a.t);p.powerbomb136={phase:s.phase136,frame:a.t*60};if(!a.impacted136){v.x=s.cx;v.y=q.groundY;v.dir=q.body136.sourceDir;v.act=null;v.walk=0;v.jump=0;v.flight=null;v.grappleZ=v.grappleAngle=v.grapplePivot=0;v.pairVisual={cx:s.cx,cy:s.cy,angle:s.angle,pivot:q.pivot,sourceDir:q.body136.sourceDir,owner:p,action:a,groundY:q.groundY,phase:s.u,landMix:0};}a.debug136={frame:a.t*60,phase:p.powerbomb136.phase,height:p.grappleZ,landing:landing(g,a),radius:a.shockRadius136,damage:a.damage136,results:a.results136};}
function eligible(g,e,v){return e!==v&&g.enemies.includes(e)&&e.hp>0&&!e.dormant&&!e.fleeing&&!e.entry&&!e.liftEntry&&!e.heldBy&&!e.down&&!e.flight&&!e.inv&&!e.wakeInv&&!g.bossProtected(e);}
function react(g,e,tier,dir,arm){const hard=tier==='direct',heavy=strong(e),resistant=boss(e)||arm==='unbreakable';if(resistant)return;if(!heavy&&hard&&e.down){e.fallTo=N.clamp(e.fallFrom+dir*76,g.bounds.min,g.bounds.max);return;}if(!e.down&&arm==='none'){e.stun=Math.max(e.stun,heavy?(hard?.36:.18):(hard?.40:.24));e.recoil={from:e.x,to:N.clamp(e.x+dir*(heavy?(hard?18:8):(hard?55:26)),g.bounds.min,g.bounds.max),t:0,total:hard?.22:.18};}}
function impact(g,a){if(a.impacted136||g.player.hold?.victim!==a.victim)return;apply(g,a);const p=g.player,v=a.victim,q=a.pair,s=sample(q,C.impact),body=landing(g,a);a.impacted136=true;a.results136=[];a.contacts136.add(v.id);g.release(p);v.inv=0;v.pairVisual=null;v.x=s.cx;v.y=q.groundY;const hp=v.hp;g.damage(v,a.damage136.primary,q.dir,true,{force:true,grab:true,attacker:p,powerbombTier136:'primary'});v.grappleZ=v.grappleAngle=v.grapplePivot=0;v.noBounce=true;v.fallFrom=v.fallTo=v.x;v.downAge=Math.max(.32,v.downAge);v.landed=true;v.reapGround119=true;g.land(v);a.results136.push({id:v.id,tier:'primary',damage:hp-v.hp});
let direct=0,shock=0;for(const e of g.enemies){if(!eligible(g,e,v)||a.contacts136.has(e.id))continue;const b=targetBox(g,e),tier=overlap(body,b)?'direct':Math.hypot(e.x-body.x,e.y-body.y)<=a.shockRadius136?'shock':null;if(!tier)continue;a.contacts136.add(e.id);const arm=N.DragonTail121.armor(e,g.time),before=e.hp,dir=Math.sign(e.x-body.x)||q.dir,knock=tier==='direct'&&!strong(e)&&!boss(e);const hit=g.damage(e,a.damage136[tier],dir,knock,{attacker:p,powerbombTier136:tier});a.results136.push({id:e.id,tier,damage:before-e.hp,connected:hit,armor:arm,hurtbox:b});if(hit){react(g,e,tier,dir,arm);if(tier==='direct')direct++;else shock++;}}
p.grappleZ=0;p.powerbomb136={phase:'IMPACT',frame:C.impact*60};g.chargeHitstop130=Math.max(g.chargeHitstop130||0,C.hitStop);g.shake=Math.max(g.shake,5);g.effects.push({kind:'powerbomb136',x:body.x,y:body.y,radius:a.shockRadius136,life:.32,total:.32,direct});g.event('powerbombImpact136',{direct,shock});if(shock)g.event('powerbombShock136',{count:shock});g.event('powerSlam');}
function beginSpecial(g) {
  const p=g.player,h=p.hold;
  if(p.type!=='broxton'||!h||p.act||p.cd>0||p.specialCd>0)return false;
  const waived=N.FeastFleet397?.waiveHP(g);
  if(p.hp<=C.cost&&!waived){g.fx(p.x,p.y-125,'NEED '+(C.cost+1)+' HP','#ffb28b');return false;}
  g.start(p,'broxPowerSlam',C.total,C.impact,{victim:h.victim,powerbomb136:true});
  if(!p.act?.powerbomb136)return false;
  if(waived) N.FeastFleet397.waiveHP(g,true);
  else p.hp-=C.cost;
  p.specialCd=C.cooldown;
  p.inv=Math.max(p.inv,C.total+.025);
  h.idle=0;
  p.holdBuffer=null;
  g.event('powerGrab');
  return true;
}
P.holdAction=function(key,input={}){
  if(this.player.type!=='broxton'||key!=='special'||!this.player.hold)
    return old.holdAction.call(this,key,input);
  beginSpecial(this);
  return true;
};
P.start=function(p,name,total,hitAt,o={}){const r=old.start.call(this,p,name,total,hitAt,o),a=p.act;if(p===this.player&&p.type==='broxton'&&a?.powerbomb136){const q=a.pair,v=a.victim;if(!q||!v)return r;q.definition='powerbomb136';q.heroScale136=scale(this,p);q.body136=shape(this,v);q.startVictimX136=v.x;q.startVictimY136=v.y-q.pivot*q.body136.scale;q.landingX136=N.clamp(p.x+p.dir*54,this.bounds.min+30,this.bounds.max-30);q.jumpHeight136=C.characterHeight*q.heroScale136*C.heightRatio;const pts=rotated(q,q.dir*Math.PI/2);q.landingY136=q.groundY-Math.max(...pts.map(p=>p.y));a.damage136=values(comboDamage(this));a.contacts136=new Set();a.shockRadius136=C.characterWidth*q.heroScale136*C.shockWidths;a.results136=[];a.damage=a.damage136.primary;p.powerbombAction136=a;apply(this,a);}return r;};
P.advanceHeroAction=function(p,a,dt){if(p===this.player&&a.powerbomb136){apply(this,a);if(a.t+1e-8>=C.impact)impact(this,a);return;}return old.advanceHeroAction.call(this,p,a,dt);};
P.hitPlayerAttack=function(a){if(a.powerbomb136){if(a.t+1e-8>=C.impact)impact(this,a);return;}return old.hitPlayerAttack.call(this,a);};
function clean(p,a){if(!a?.powerbomb136)return;p.grappleZ=0;p.powerbomb136=null;p.powerbombAction136=null;if(a.victim?.pairVisual?.action===a)a.victim.pairVisual=null;}
P.finishHeroAction=function(p,a){const r=old.finishHeroAction?.call(this,p,a);clean(p,a);return r;};
P.tick=function(dt,input={}){const a=this.player.powerbombAction136||this.player.act,r=old.tick.call(this,dt,input);if(a?.powerbomb136&&this.player.act!==a)clean(this.player,a);return r;};
P.reset=function(...args){if(this.player)clean(this.player,this.player.act);return old.reset.apply(this,args);};
N.Powerbomb136={beginSpecial,config:C,comboDamage,values,shape,rotated,jump,sample,landing,targetBox,overlap,apply,impact,eligible};
})(typeof window!=='undefined'?window:globalThis);
