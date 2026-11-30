/* Syndicate Backup assignment 1: native phone lifecycle; support controller connects through explicit hooks. */
(function(r){'use strict';const N=r.NeonCombat,P=N.Brawler.prototype;
const config={cost:30,cooldown:90,retry:5,total:141,connect:114,maxAllies:1,holdThreshold:.30,duration:20,arrivalMin:3,arrivalMax:4};
const names=Object.freeze({bruiser:'Byron Bastion',gunner:'Michelle Roxx',hammer:"K'marr",enforcer:'Ty Sly',cutter:'Colton Sharpe'});
const farewell={bruiser:["I'm heading out. Stay standing, Broxton.","That's my cue. Watch your back."],gunner:["I'm out, big guy. Stay sharp.","Time to go. Try not to miss me."],hammer:["I'm pulling back. Keep swinging."],enforcer:["I'm leaving. Watch your flank."],cutter:["I'm done here. Try to survive."]};
const phases=[['reach',0,12],['retrieve',12,21],['dial',21,45],['lift',45,54],['ring',54,114],['speak',114,126],['pocket',126,141]];
const lines={opening:["It's Broxton. I need backup.",'Got some trouble. Get over here.','You boys still owe me a favor.','Time to earn your keep.','I need you here. Now.','Things are getting ugly. Move.'],reply:['Make it quick.','Good. Move.',"Don't get carried away.",'I owe you one.','Just get here.','Keep it under control.'],operator:["We're sorry. Your backup is currently unavailable.",'Your requested ally is outside the ass-kicking coverage area.','All available reinforcements are currently assisting other callers.','The person you are trying to reach is unavailable. Please try not to die.','Your associates have temporarily placed you on hold.',"We're experiencing unusually high demand for violent assistance."]};
Object.assign(lines,{bruiser:['Say less. I\'m coming.','Who needs breaking?','Been waiting for this call.',"I'll clear you some room."],gunner:['Aw, you missed me already?','Hope you saved me some targets.',"Relax, big guy. I've got range.","Try not to get in my line of fire."],hammer:['Got my hammer. On my way.','Sounds like demolition time.',"I'll loosen 'em up.","Tell 'em to hold still."],enforcer:["I'll keep 'em at a distance.",'Already moving.',"I'll open a path.","They won't get past me."],cutter:['Heh. Finally.','You sure you want me there?','This should be interesting.',"Don't start without me."],cutterReply:["And don't go crazy.","Remember whose side you're on."]});
function state(g){return g.backup365??={injury376:{},cooldown:0,retry:0,held:false,serial:0,request:null,events:[],subtitles:[],dialogueQueue:[],last:{},busyAt:-99,operatorAt:-99};}
function event(g,type,data={}){const s=state(g),q={type,at:g.time,...data};s.events.push(q);if(s.events.length>120)s.events.shift();g.event('backup365',{backupEvent365:type,at:g.time,...data});return q;}
function pick(g,key){const s=state(g),pool=lines[key],prev=s.last[key],choices=pool.filter(x=>x!==prev),v=choices[Math.floor(Math.random()*choices.length)];s.last[key]=v;return v;}
function subtitle(g,speaker,text,duration=2.8,extra={}){const s=state(g);s.subtitles.push({speaker,text,until:g.time+duration,...extra});if(s.subtitles.length>3)s.subtitles.shift();event(g,'subtitle',{speaker,text,placeholderVoice:true,...extra});}
function restricted(g){return !g.playing||g.transition||g.uptownFade||g.finScene||g.alleyIntro||g.bossEnding||g.levelClear||g.homeVisit327||g.homeNav338||g.homeBase||N.Lab149?.cinematic(g)||N.Sterling152?.locked(g);}
function deny(g,reason){const s=state(g);s.notice={text:reason,until:g.time+1.8};if(g.time-s.busyAt>=1){s.busyAt=g.time;event(g,'busy',{reason});if(g.time-s.operatorAt>18&&Math.random()<.18){s.operatorAt=g.time;subtitle(g,'OPERATOR',pick(g,'operator'));}}return false;}
const contacts=Object.freeze([
 {role:'bruiser',label:'Bruiser',action:'attack'},
 {role:'gunner',label:'Gunner',action:'special'},
 {role:'cutter',label:'Machete',action:'jump'},
 {role:'enforcer',label:'Enforcer',action:'block'},
 {role:'hammer',label:'Hammer',action:'counter'},
]);
function callBlock(g){
 const p=g.player,s=state(g);
 if(restricted(g))return 'BACKUP UNAVAILABLE HERE';
 if(s.request||p.act?.backup365)return 'BACKUP REQUEST ALREADY ACTIVE';
 if(s.cooldown>0)return 'BACKUP COOLDOWN · '+Math.ceil(s.cooldown)+'s';
 if(s.retry>0)return 'RETRY IN '+Math.ceil(s.retry)+'s';
 if(p.defense<config.cost)return 'NEED 30 ENERGY · NO HP SUBSTITUTE';
 if(!N.Weapons248.free(g)||p.heldWeapon248)return p.heldWeapon248?'PUT AWAY WEAPON TO CALL':'FINISH CURRENT ACTION';
 return '';
}
function contactBlock(g,role){
 if(state(g).injury376?.[role]>0)return 'Recovering';
 return N.FriendlySupport370?.availability(g,role)||'';
}
function noContacts(g){return deny(g,'NO ALLIES AVAILABLE · TRY AGAIN LATER');}
function begin(g,role){
 const p=g.player,s=state(g);
 if(p.type!=='broxton')return false;
 const blocked=callBlock(g);
 if(blocked)return deny(g,blocked);
 role??=N.FriendlySupport370?.select(g,s.serial+1).role;
 if(!role)return noContacts(g);
 const reason=contactBlock(g,role);
 if(reason)return deny(g,names[role]+' · '+reason);
 g.cancelCharge();g.buffer=null;p.attackGesture=null;p.attackCanceled=true;p.walk=0;p.running=false;p.blocking=false;p.inv=0;p.wakeInv=0;
 g.start(p,'syndicateCall365',config.total/60,999,{backup365:true,done:true,energyClass316:'SPECIAL',rootX:p.x,rootY:p.y,dir365:p.dir,committed365:false,role365:role});
 event(g,'start',{role});return true;
}
function commit(g,a){
 const s=state(g),role=a.role365;
 if(a.committed365||a.cleaned365)return;
 const reason=contactBlock(g,role);
 if(reason||restricted(g)){
  cancel(g,a,reason||'scene restricted');
  deny(g,names[role]+' · '+(reason||'Unavailable here'));return;
 }
 if(g.player.defense<config.cost){cancel(g,a,'resource changed');deny(g,'CALL CANCELLED · NEED 30 ENERGY');return;}
 N.Energy316.change(g,-config.cost,'Syndicate Backup connection');
 a.committed365=true;s.cooldown=config.cooldown;
 const delay=config.arrivalMin+Math.random()*(config.arrivalMax-config.arrivalMin);
 s.request={id:++s.serial,role,connected:g.time,arriveAt:g.time+delay,status:'awaiting-roster',actors:[],deadline:null};
 subtitle(g,'BROXTON',pick(g,'opening'));event(g,'connected',{request:s.request.id,role,arrivalDelay:delay});
 N.SyndicateBackup365.support370?.connected(g,s.request);
}
function pressGesture(g){
 const s=state(g);
 if(s.held||s.gesture||s.menu)return false;
 s.held=true;
 const reason=callBlock(g);if(reason)return deny(g,reason);
 if(!contacts.some(c=>!contactBlock(g,c.role)))return noContacts(g);
 s.gesture={at:g.time};return true;
}
function closeGesture(g){const s=state(g);s.gesture=null;s.menu=false;}
function holdGesture(g){
 const s=state(g);
 if(!s.gesture||g.time-s.gesture.at+1e-7<config.holdThreshold)return false;
 s.gesture=null;
 if(!contacts.some(c=>!contactBlock(g,c.role)))return noContacts(g);
 s.menu=true;return true;
}
function releaseGesture(g){
 const s=state(g);s.held=false;
 if(!s.gesture)return false;
 if(holdGesture(g))return true;
 if(!s.gesture)return false;
 s.gesture=null;return begin(g);
}
function choose(g,role){
 const s=state(g);
 if(!s.menu||!Object.hasOwn(names,role)||contactBlock(g,role))return false;
 closeGesture(g);return begin(g,role);
}
function menuKey(g,key,repeat){
 if(g.player.type!=='broxton'||!state(g).menu||key.toLowerCase()==='p')return false;
 if(!repeat){
  if(key==='Escape')closeGesture(g);
  else if(/^[1-5]$/.test(key)){
   g.inputDevice239='keyboard / touch';choose(g,contacts[Number(key)-1].role);
  }
 }
 return true;
}
function menuPad(g,input,keyboardUnique){
 if(g.player.type!=='broxton')return null;
 if(input.pressed.includes('unique'))g.backupPad537=input;
 if(input.released?.includes('unique')&&!keyboardUnique)releaseGesture(g);
 if(!state(g).menu)return null;
 g.backupPad537=input;g.inputDevice239='gamepad:'+input.layout;
 if(input.pressed.includes('dodge'))closeGesture(g);
 else if(!input.held.unique){
  const contact=contacts.find(c=>input.pressed.includes(c.action));
  if(contact)choose(g,contact.role);
 }
 return {unique:!!input.held.unique};
}
function cancel(g,a,reason){const s=state(g);if(a.cleaned365)return;a.cleaned365=true;if(!a.committed365)s.retry=config.retry;g.player.phone365=null;g.player.blocking=false;g.buffer=null;if(g.player.act===a)g.player.act=null;event(g,a.committed365?'interrupted-after-connection':'interrupted-before-connection',{reason,phoneCleanup:'pocket concealment on hit reaction',request:s.request?.id??null});}
function cleanup(g,reason){const s=state(g);if(g.player.act?.backup365)cancel(g,g.player.act,reason);N.FriendlySupport370?.cleanup(g,reason);if(s.request){event(g,'request-cleanup',{reason,id:s.request.id});s.request=null;}closeGesture(g);s.held=false;s.dialogueQueue=[];g.player.phone365=null;}
N.UniqueAction251.register('broxton',pressGesture);
const command=P.command;P.command=function(k,i={}){
 if(this.player.type==='broxton'){
  if(k==='unique')return pressGesture(this);
  if(state(this).menu||this.player.act?.backup365)return false;
 }
 return command.call(this,k,i);
};
const attack=P.attackInput;P.attackInput=function(on,i={}){
 if(this.player.type==='broxton'&&(state(this).menu||this.player.act?.backup365)){
  this.player.physicalAttack=!!on;this.player.attackCanceled=true;return false;
 }
 return attack.call(this,on,i);
};
const advance=P.advanceHeroAction;P.advanceHeroAction=function(p,a,dt){if(p===this.player&&a.backup365){p.x=a.rootX;p.y=a.rootY;p.dir=a.dir365;p.walk=0;p.running=false;p.blocking=false;p.broxPose179=null;const f=a.t*60+1e-7;a.phase365=phases.find(q=>f>=q[1]&&f<q[2])?.[0]||'pocket';if(f>=54&&!a.rang365){a.rang365=true;event(this,'ring');}if(f>=config.connect)commit(this,a);return;}return advance?.call(this,p,a,dt);};
const finish=P.finishHeroAction;P.finishHeroAction=function(p,a){if(p===this.player&&a.backup365){p.phone365=null;p.cd=Math.max(p.cd,.08);event(this,'finished');return;}return finish?.call(this,p,a);};
const damage=P.damage;P.damage=function(p,n,d,k,o={}){const a=p===this.player&&p.act?.backup365?p.act:null;if(a){p.blocking=false;p.inv=0;p.wakeInv=0;o={...o,bypassArmor179:true};}const hp=p.hp,result=damage.call(this,p,n,d,k,o);if(a&&(p.hp<hp||p.act!==a))cancel(this,a,'hit');if(p===this.player&&p.hp<hp)closeGesture(this);return result;};
const tick=P.tick;P.tick=function(dt,i={}){const s=state(this),p=this.player,a=p.act,scene=this.zone,oldPlayerX=p.x,oldPlayerY=p.y,oldRoom=this.downtownRoom345?.id,oldTime=this.time,playing=this.playing,step=playing?Math.min(dt,.04):0;if(p.type==='broxton'){
 if(restricted(this)||p.hp<=0||p.down||p.stun||p.heldBy||p.shock)closeGesture(this);
 if(!i.unique&&s.held)releaseGesture(this);
}s.cooldown=Math.max(0,s.cooldown-step);s.retry=Math.max(0,s.retry-step);if(a?.backup365&&p.hp<=0)cleanup(this,'death cleanup');else if(a?.backup365&&this.transition)cancel(this,a,'scene transition');const out=tick.call(this,dt,p.act?.backup365||s.menu?{unique:!!i.unique}:i);
if(p.type==='broxton'&&s.gesture&&i.unique)holdGesture(this);for(const role of Object.keys(s.injury376||{}))s.injury376[role]=Math.max(0,s.injury376[role]-Math.max(0,this.time-oldTime));if(a?.backup365&&p.act!==a&&!a.cleaned365&&a.t<a.total-1e-7)cancel(this,a,'action replaced');if(s.request){if(this.player.hp<=0||this.player.type!=='broxton')cleanup(this,'death/hero cleanup');else{const previous=s.request.scene375||{zone:scene,x:oldPlayerX,y:oldPlayerY,room:oldRoom};if(this.zone!==previous.zone||this.downtownRoom345?.id!==previous.room)N.FriendlySupport370?.sceneChanged?.(this,previous);if(s.request)s.request.scene375={zone:this.zone,x:this.player.x,y:this.player.y,room:this.downtownRoom345?.id};}if(s.request&&!this.transition&&s.request.status==='awaiting-roster'&&this.time>=s.request.arriveAt){if(N.SyndicateBackup365.support370)N.SyndicateBackup365.support370.arrival(this,s.request);else{event(this,'arrival-deferred',{id:s.request.id,reason:'No roster provider'});s.request=null;}}else if(s.request?.status==='active'&&((s.request.arrivalActors370||s.request.actors).every(a=>a.hp<=0)||this.time>=s.request.deadline))end(this,(s.request.arrivalActors370||s.request.actors).every(a=>a.hp<=0)?'ally defeated':'timer');}const due=s.dialogueQueue.filter(q=>q.at<=this.time);s.dialogueQueue=s.dialogueQueue.filter(q=>q.at>this.time);for(const q of due){if(q.departure375&&q.actorId375!=null&&!N.FriendlySupport370.state(this).actors.some(a=>a.id===q.actorId375&&a.hp>0))continue;subtitle(this,q.speaker,q.text,2.8,q.departure375?{departure375:true,role375:q.role375}:{});}s.subtitles=s.subtitles.filter(q=>q.until>this.time);return out;};
const reset=P.reset;P.reset=function(...args){const injury={...this.backup365?.injury376};if(this.backup365)cleanup(this,'reset');const out=reset.apply(this,args);this.backup365=null;state(this).injury376=injury;return out;};
// Role providers register real native handles here when combat-ready.
function combatReady(g,requestId,actors){
 const q=state(g).request,a=actors?.[0];
 if(!q||q.id!==requestId||q.status!=='entering'||actors?.length!==1||q.actors.length
  ||!a||a.hp<=0||q.arrivalActors370?.length!==1||q.arrivalActors370[0]!==a
  ||a.support370?.role!==q.role||a.support370.requestId!==q.id)return false;
 q.actors.push(a);q.status='active';q.deadline=g.time+config.duration;
 event(g,'combat-ready',{id:q.id,deadline:q.deadline,actors:1,role:q.role});return true;
}
function end(g,reason){
 const s=state(g),q=s.request;
 if(!q||q.status==='departing')return false;
 q.status='departing';
 const a=q.arrivalActors370?.[0]||q.actors[0],role=q.role;
 q.departureWalkAt375=g.time+(a?.hp>0?1.8:0);
 if(a?.hp>0){
  const pool=farewell[role],key='farewell:'+role,choices=pool.filter(t=>t!==s.last[key]);
  const text=(choices.length?choices:pool)[Math.floor(Math.random()*(choices.length||pool.length))];
  s.last[key]=text;s.dialogueQueue.push({at:g.time,speaker:names[role].toUpperCase(),text,departure375:true,role375:role,actorId375:a.id});
 }
 if(a){a.backupDepart365=true;a.backupExitReason365=reason;}
 event(g,'departing',{id:q.id,role,reason,walkAt:q.departureWalkAt375});
 if(!a)s.request=null;
 return true;
}
function departed(g,id){
 const s=state(g);if(s.request?.id!==id)return false;s.request=null;return true;
}
function answer(g,id,ids){
 const s=state(g),q=s.request;
 if(!q||q.id!==id||q.answered||ids?.length!==1||ids[0]!==q.role||!Object.hasOwn(names,q.role))return false;
 q.answered=true;
 s.dialogueQueue.push({at:g.time+.7,speaker:names[q.role].toUpperCase(),text:pick(g,q.role)},
  {at:g.time+2.5,speaker:'BROXTON',text:pick(g,q.role==='cutter'?'cutterReply':'reply')});
 return true;
}
function save(g){const s=state(g);return{version:1,injury376:{...s.injury376},cooldown:s.cooldown,retry:s.retry,serial:s.serial,last:{...s.last}};}
function load(g,q){if(q?.version!==1||!Number.isSafeInteger(q.serial??0)||(q.serial??0)<0||![q.cooldown,q.retry].every(Number.isFinite)||q.cooldown<0||q.cooldown>config.cooldown||q.retry<0||q.retry>config.retry)return false;if(q.injury376&&Object.entries(q.injury376).some(([k,v])=>!Object.hasOwn(names,k)||!Number.isFinite(v)||v<0||v>300))return false;cleanup(g,'load');const s=state(g);s.injury376={...q.injury376};s.cooldown=q.cooldown;s.retry=q.retry;s.serial=q.serial??0;s.last={...q.last};return true;}
N.SyndicateBackup365={config,names,contacts,farewell,phases,lines,state,begin,contactBlock,closeGesture,releaseGesture,choose,menuKey,menuPad,commit,cancel,cleanup,combatReady,end,departed,answer,save,load,restricted,debug(g){const s=state(g);return{assignment:N.Backup377?4:N.Backup371?3:N.FriendlySupport370?2:1,rosterImplemented:!!N.FriendlySupport370,support370:N.FriendlySupport370?.debug(g),phase:g.player.act?.phase365||null,frame:g.player.act?.backup365?g.player.act.t*60:null,energy:g.player.defense,cooldown:s.cooldown,retry:s.retry,request:s.request,events:s.events};}};
const report=N.Audit135.report;N.Audit135.report=function(g){return{...report(g),backup365:N.SyndicateBackup365.debug(g)};};
})(globalThis);
