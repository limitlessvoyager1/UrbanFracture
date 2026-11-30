(function(root){
'use strict';
const N=root.NeonCombat,P=N.Brawler.prototype,F=N.Forest125,C=N.Companion126,T=N.GunnerTactics173;
const FPS=60, holdSeconds=2;
const frames={
 frontHold:[12,14,12,8,11,12],rearHold:[12,14,12,8,11,12],
 spine:[6,7,9,8,7,7,6,8],poison:[5,7,8,8,6,6,7,8,9,10],
 kick:[5,7,5,5,5,6,7,13,6,5,15,10],stab:[6,7,5,5,7,8,12,7,7,9,10]
};
const definitions={
 spine:{hit:37,pose:[0,4,5,9,9,10,10,0],damage:28},
 poison:{hit:12,yank:28,shove:40,pose:[0,7,1,1,7,7,7,0,0,0],damage:23},
 kick:{hit:12,land:27,bolt:59,pose:[0,8,8,8,8,8,12,12,13,14,14,0],damage:10},
 stab:{hit:23,finish:57,dogRelease:73,pose:[0,4,4,9,10,10,5,4,5,5,0],damage:13}
};
const total=key=>frames[key].reduce((n,v)=>n+v,0);
function frame(key,n){
 let i=0;
 while(i<frames[key].length-1&&n+1e-5>=frames[key][i])n-=frames[key][i++];
 return i;
}
function valid(g,v){
 return v&&g.enemies.includes(v)&&v.hp>0&&!v.dormant&&!v.fleeing&&!g.bossProtected(v);
}
function phaseAllows(g){
 return g.playing&&!g.transition&&!g.uptownFade&&!g.finScene&&!g.alleyIntro&&!g.bossEnding&&!N.Grab198?.locked(g);
}
function dogTask(g){
 return C.init(g)?.task;
}
function lock(g,q,a){
 q.action=a;
 q.victim.forestLock125=a;
 q.victim.act=null;
 q.victim.walk=0;
 q.victim.guarding=0;
}
function unlock(g,q){
 const v=q.victim;
 if(v.forestLock125===q.action)v.forestLock125=null;
 if(v.pairVisual?.action===q.action)v.pairVisual=null;
 F.settle(g,v,q.dir);
}
function end(g,q,reason){
 if(g.forestGrab501!==q)return;
 const p=g.player,v=q.victim;
 g.forestGrab501=null;
 unlock(g,q);
 if(reason==='finished'&&q.key==='kick'&&q.grounded&&v.hp>0&&v.down){
  v.downAge=Math.max(v.downAge,v.downTotal-.27);
  v.down=v.downTotal-v.downAge;
 }
 if(p.act===q.action)p.act=null;
 if(p.forestPose177?.action===q.action)p.forestPose177=null;
 if(dogTask(g)===q.task)C.cancel(g);
 if(reason==='escaped'){
  v.stun=0;
  v.gunnerRetry501=g.time+.8;
  p.cd=Math.max(p.cd||0,.18);
  g.event('gunnerGrabEscape501',{target:v.id});
 }else if(v.hp>0)v.gunnerRetry501=g.time+.5;
}
function begin(g,v){
 const p=g.player;
 if(!g.gunner125)F.makeDog(g);
 const d=g.gunner125,s=C.init(g);
 if(!phaseAllows(g)||!g.isFree(p)||p.jump||p.cd>0||p.blocking||p.hold||!d||!C.available(g)||g.forestGrab501||
    !valid(g,v)||!N.Grab223.targetAllowed(g,v)||v.maulOwner175||v.gunnerRetry501>g.time||
    Math.abs(v.x-p.x)>48||Math.abs(v.y-p.y)>23)return false;
 if(!C.clearPath(g,d,v))return false;
 if(s.task&&['maul175','retrieve','intercept','protect'].includes(s.task.kind))return false;
 const q={victim:v,dir:p.dir,rear:v.dir===p.dir,face:v.dir,fromX:p.x,fromY:p.y,groundY:v.y,
    origin:v.x,phase:'approach',task:{kind:'grab501',enemy:v},hits:new Set()};
 C.cancel(g);
 g.cancelCharge();
 p.attackGesture=null;
 g.buffer=null;
 g.start(p,'gunnerHold501',3,999,{victim:v,gunnerGrab501:true});
 if(!p.act?.gunnerGrab501)return false;
 g.forestGrab501=q;
 q.action=p.act;
 s.task=q.task;
 g.gunnerControlled126=true;
 v.walk=0;
 return true;
}
function commit(g,q,input){
 const p=g.player,v=q.victim;
 if(q.phase!=='hold'||!valid(g,v)||g.time-q.contact>=holdSeconds-1e-7)return false;
 const rel=((input.right?1:0)-(input.left?1:0))*q.dir;
 const key=q.rear?(rel>0?'kick':'stab'):(rel>0?'spine':'poison');
 q.phase='throw';
 q.key=key;
 q.origin=v.x;
 const duration=total(key)/FPS;
 g.start(p,'forestThrow501',duration,999,{victim:v,gunnerGrab501:true,dir125:q.dir,groundY:q.groundY});
 if(p.act?.name!=='forestThrow501'){end(g,q,'interrupted');return false;}
 lock(g,q,p.act);
 g.event('gunnerGrabFollowup501',{target:v.id,move:key,rear:q.rear});
 return true;
}
function poison(g,v){
 const attempts=(v.forestPoisonAttempts501??=new WeakMap());
 const count=attempts.get(g)||0;
 attempts.set(g,count+1);
 const base=N.Grab223.classify(v)==='HEAVY_BOSS'?.25:.4;
 const chance=count?base/2:base;
 if(N.Grab198.random(g)>=chance)return false;
 v.poison177={forest501:true,until:g.time+5,nextTick:g.time+.8,attackRate:.75,source:g.player.id};
 g.event('forestPoison501',{target:v.id,duration:5,chance});
 return true;
}
function impact(g,q,key,amount,ground=false){
 if(q.hits.has(key)||!valid(g,q.victim))return false;
 q.hits.add(key);
 const v=q.victim;
 v.inv=0;
 const ok=g.damage(v,amount,q.dir,false,{attacker:g.player,force:true,grab:true,hypeArmor:true,ground,action169:q.action,damageEvent169:key,deferDefeat97:true});
 if(ok)g.event('forestGrabImpact501',{target:v.id,move:q.key,contact:key});
 return ok;
}
function floor(g,q,forward){
 if(q.grounded)return;
 q.grounded=true;
 F.floor(g,q.action,q.origin+q.dir*(forward?83:44));
 if(forward)q.victim.nightshadeProne262={dir:q.dir};
 N.Grab223.markThrow(g,q.victim,q.action);
 q.victim.recoveryNotBefore119=Math.max(q.victim.recoveryNotBefore119||0,g.time+.35);
}
function animate(g,p,q,a){
 const v=q.victim,def=definitions[q.key],n=a.t*FPS,i=frame(q.key,n);
 p.forestPose177={action:a,sheet:'grapple',index:def.pose[i]};
 if(q.key==='spine'){
  if(n<def.hit){
   const lift=Math.sin(Math.PI*N.clamp((n-8)/29,0,1))*58;
   v.pairVisual={owner:p,action:a,cx:v.x+q.dir*12,cy:q.groundY-90-lift,angle:-q.dir*N.clamp((n-18)/19,0,1)*1.57,pivot:62,sourceDir:q.face,groundY:q.groundY};
  }else if(!q.grounded){impact(g,q,'slam',def.damage);floor(g,q,false);}
 }else if(q.key==='poison'){
  if(n+1e-6>=def.hit&&impact(g,q,'knife',def.damage))q.poisoned=poison(g,v);
  if(n+1e-6>=def.yank&&!q.yanked){
   q.yanked=true;
   v.hitFlash=Math.max(v.hitFlash||0,.08);
   g.event('forestPoisonYank501',{target:v.id});
  }
  if(n+1e-6>=def.shove){
   if(!q.shoved){
    q.shoved=true;
    q.shoveFrom=v.x;
    g.event('forestPoisonShove501',{target:v.id});
   }
   v.x=N.clamp(q.shoveFrom+q.dir*Math.min(78,Math.max(0,n-def.shove)*4),g.bounds.min,g.bounds.max);
  }
 }else if(q.key==='kick'){
  if(n+1e-6>=def.hit)impact(g,q,'kick',def.damage);
  if(n>=def.hit&&n<def.land){
   const u=N.clamp((n-def.hit)/(def.land-def.hit),0,1);
   v.pairVisual={owner:p,action:a,cx:q.origin+q.dir*u*83,cy:q.groundY-90+u*70,angle:q.dir*u*1.57,pivot:62,sourceDir:q.face,groundY:q.groundY};
  }
  if(n+1e-6>=def.land)floor(g,q,true);
  if(n+1e-6>=def.bolt&&impact(g,q,'bolt',20,true)){
   v.forestBolt501={until:g.time+20/FPS,dir:q.dir};
   g.event('forestBolt125');
  }
 }else{
  if(n>=7&&n<def.hit){
   const u=N.clamp((n-7)/(def.hit-7),0,1);
   v.pairVisual={owner:p,action:a,cx:v.x-q.dir*u*12,cy:q.groundY-88+u*68,angle:-q.dir*u*1.57,pivot:62,sourceDir:q.face,groundY:q.groundY};
  }
  if(n+1e-6>=def.hit&&!q.grounded){impact(g,q,'takedown',def.damage);floor(g,q,false);}
  if(n+1e-6>=def.finish){
   impact(g,q,'stab',20,true);
   if(impact(g,q,'gunner',7,true))g.event('gunnerBite125');
  }
 }
}
const tryGrab=P.tryGrab;
P.tryGrab=function(auto=false,...rest){
 const p=this.player;
 if(p.type!=='forest'||p.hold?.counter)return tryGrab.call(this,auto,...rest);
 if(this.forestGrab501)return false;
 const target=N.Grab223.candidate(this,auto,{report:false});
 return begin(this,target);
};
const acquire=P.acquireGrab;
P.acquireGrab=function(e,rear,counter=false,special=false,...rest){
 if(this.player.type==='forest'&&!counter&&!special)return begin(this,e);
 return acquire.call(this,e,rear,counter,special,...rest);
};
const command=P.command;
P.command=function(key,input={}){
 const q=this.forestGrab501;
 if(q&&key==='attack')return commit(this,q,input);
 if(q&&['jump','grab','special','dodge','counter'].includes(key))return false;
 return command.call(this,key,input);
};
const attackInput=P.attackInput;
P.attackInput=function(held,input={}){
 const q=this.forestGrab501;
 if(!q)return attackInput.call(this,held,input);
 const edge=held&&!this.player.physicalAttack;
 this.player.physicalAttack=held;
 if(edge)commit(this,q,input);
};
const advance=P.advanceHeroAction;
P.advanceHeroAction=function(p,a,dt){
 const q=this.forestGrab501;
 if(p!==this.player||!q||a!==q.action)return advance.call(this,p,a,dt);
 p.dir=q.dir;
 p.walk=0;
 if(q.phase==='throw')animate(this,p,q,a);
};
const finish=P.finishHeroAction;
P.finishHeroAction=function(p,a){
 const q=this.forestGrab501;
 if(p===this.player&&q?.action===a){end(this,q,'finished');return;}
 return finish.call(this,p,a);
};
const previousTask=T.tickTask;
T.tickTask=function(g,s,dt){
 const q=g.forestGrab501;
 if(!q||s.task!==q.task)return previousTask(g,s,dt);
 const p=g.player,v=q.victim,d=g.gunner125;
 if(!valid(g,v)||!phaseAllows(g)||p.act!==q.action||p.down||!C.available(g)||(q.phase!=='throw'&&(v.down||v.flight||v.heldBy))){
  end(g,q,'interrupted');
  return true;
 }
 const age=q.action.t*FPS;
 if(q.phase==='approach'&&(age>=55||Math.abs(v.x-q.fromX)>74||Math.abs(v.y-q.fromY)>30)){
  end(g,q,'interrupted');
  return true;
 }
 const dogReturn=q.phase==='throw'&&q.key==='stab'&&age>=46&&age<definitions.stab.dogRelease-1e-6;
 const bite=q.phase==='hold'||dogReturn&&age>=definitions.stab.finish-1e-6;
 const closing=q.phase==='approach'||q.phase==='hold'||dogReturn;
 const dogX=v.x+q.dir*(closing?64:140);
 const dogY=N.clamp(v.y+(closing?0:-21),g.groundBounds.min,g.groundBounds.max);
 F.dogMove(g,dogX,dogY,dt,closing?690:800,{allowNearHero499:true});
 d.dir=(closing?-1:1)*q.dir;
 d.z=0;
 d.state=bite?'bite':!closing&&Math.abs(d.x-dogX)<6?'idle':'run';
 if(q.phase==='approach'&&Math.abs(d.x-N.clamp(dogX,g.bounds.min,g.bounds.max))<8&&Math.abs(d.y-dogY)<10){
  q.phase='hold';
  q.contact=g.time;
  q.action.total=q.action.t+holdSeconds+.3;
  lock(g,q,p.act);
  g.event('gunnerGrab501',{target:v.id,rear:q.rear});
  g.event('gunnerGrowl499',{target:v.id});
 }
 if(q.phase==='hold'&&g.time-q.contact+1e-7>=holdSeconds){
  q.phase='escape';
  q.escapeAt=g.time;
  q.action.total=q.action.t+23/FPS;
  unlock(g,q);
  v.stun=.22;
  v.gunnerRetry501=g.time+1;
 }
 if(q.phase==='escape'&&g.time-q.escapeAt+1e-7>=22/FPS)end(g,q,'escaped');
 return true;
};
const damage=P.damage;
P.damage=function(v,n,dir,knock,o={}){
 const q=this.forestGrab501;
 const hit=damage.call(this,v,n,dir,knock,o);
 if(hit&&q&&!o.statusTick257&&o.action169!==q.action&&(v===this.player||v===q.victim))end(this,q,'interrupted');
 return hit;
};
const tick=P.tick;
P.tick=function(dt,input={}){
 const time=this.time,r=tick.call(this,dt,input),q=this.forestGrab501;
 if(q&&(this.player.act!==q.action||!phaseAllows(this)||!valid(this,q.victim)||dogTask(this)!==q.task))end(this,q,'interrupted');
 if(this.time<=time)return r;
 for(const v of this.enemies){
  const status=v.poison177;
  if(status?.forest501&&status.nextTick<=this.time+1e-7&&status.nextTick<=status.until+1e-7&&v.hp>0){
   status.nextTick++;
   this.damage(v,2,1,false,{force:true,ground:!!v.down,statusTick257:true});
  }
  if(v.forestBolt501?.until<=this.time)delete v.forestBolt501;
 }
 return r;
};
const ai=P.ai;
P.ai=function(e,dt){
 const status=e.poison177;
 return ai.call(this,e,status?.forest501&&status.until>this.time?dt*.72:dt);
};
for(const key of ['reset','selectHero']){
 const original=P[key];
 P[key]=function(...args){
  if(this.forestGrab501)end(this,this.forestGrab501,'interrupted');
  return original.apply(this,args);
 };
}
for(const name of ['gunnerHold501','forestThrow501'])N.GrappleRecovery119.moves.add(name);
N.ForestGrab501={frames,frame,begin,commit,poison,holdSeconds};
})(globalThis);
