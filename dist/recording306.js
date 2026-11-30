/* Recording306 repairs: existing action owners, legal wake buffering, edge entry. */
(function(r){'use strict';const N=r.NeonCombat,P=N.Brawler.prototype;
const command=P.command;P.command=function(key,input={}){const p=this.player;if(p.type==='reina'&&key==='special'&&this.playing&&!this.transition&&p.hp>12&&!p.heldBy&&!p.flight&&!p.jump&&!p.hold&&(p.down||p.standingLock>0||p.recovering>0)){const left=p.down?Math.max(0,p.downTotal-p.downAge):Math.max(p.standingLock||0,p.recovering||0);if(!p.down||left<=.3){p.wakeSpecial306={zone:this.zone,until:this.time+left+(p.down?1.4:.45),hp:p.hp,input:{...input}};return true;}}return command.call(this,key,input);};
const damage=P.damage;P.damage=function(f,n,dir,kd,o={}){const hp=f.hp,b=f.blockFlash||0,out=damage.call(this,f,n,dir,kd,o);if(f===this.player&&hp>f.hp&&(f.blockFlash||0)<=b&&!o.statusTick257){f.cleanHit306={at:this.time,dir,damage:hp-f.hp};f.blocking=false;f.catchUntil=-1;delete f.wakeSpecial306;}return out;};
const knock=P.knockDown;P.knockDown=function(f,dir,duration=1.45,...args){if(f.type==='knifeThug'&&!N.Continuity296.paired(f))duration=Math.max(1.45,duration);const out=knock.call(this,f,dir,duration,...args);if(f.type==='cop')f.wakeSweepReadyAt=this.time+f.downTotal+.3;return out;};
// Choose a clear lane before a Mall reinforcement enters the camera.
function mallEntryLane(g,entry){
 const {min,max}=g.groundBounds,x1=Math.min(entry.fromX,entry.toX),x2=Math.max(entry.fromX,entry.toX);
 const blockers=g.props.filter(q=>q.mallProp236&&q.solid&&q.hp>0&&q.x+q.w/2>=x1&&q.x-q.w/2<=x2);
 const padding=q=>(q.depth||34)/2+4;
 const lanes=[entry.toY,min,max,...blockers.flatMap(q=>[q.y-padding(q),q.y+padding(q)])];
 return lanes.filter(y=>y>=min&&y<=max&&blockers.every(q=>Math.abs(y-q.y)>=padding(q)))
  .sort((a,b)=>Math.abs(a-entry.toY)-Math.abs(b-entry.toY))[0]??entry.toY;
}
const tick=P.tick;P.tick=function(dt,i={}){if(N.Mall236.active(this))for(const e of this.enemies){const q=e.entry;if(q&&!q.edge306){const a=N.LockedBattles222.active(this),lo=a?.bounds.min??this.camera+24,hi=a?.bounds.max??this.camera+936;q.toX=N.clamp(q.fromX>this.camera+480?this.camera+920:this.camera+40,lo+12,hi-12);q.fromY=q.toY=e.y=e.prevY=mallEntryLane(this,q);q.edge306=true;}}const before=this.time,out=tick.call(this,dt,i);if(this.time<=before)return out;const p=this.player,q=p.wakeSpecial306;if(q){if(this.zone!==q.zone||this.time>q.until||p.hp<q.hp||p.heldBy||p.flight||p.jump){delete p.wakeSpecial306;}else if(!p.down&&!p.stun&&!p.shock&&!p.act&&!p.hold&&p.standingLock<=0&&p.recovering<=0&&(p.wakeSafeUntil189||0)<=this.time&&p.cd<=0&&p.specialCd<=0){delete p.wakeSpecial306;command.call(this,'special',q.input);}}return out;};
N.Recording306={version:306};})(globalThis);
