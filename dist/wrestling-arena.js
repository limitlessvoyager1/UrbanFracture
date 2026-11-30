/* Side trip from the Grand Hotel rear alley. The venue follows the world clock. */
(function(root){
 'use strict';
 const N=root.NeonCombat,P=N.Brawler.prototype,clamp=N.clamp;
 const base=N.ZONES.length,hotelZone=4;
 const junction=N.ZONES[hotelZone].start+1015;
 const challengeX=483;
 const champion='Bad Boy Brandon Basher',prize=25000;
 const ring={left:105,right:855,back:246,front:428,startY:334};
 const heroes={
  reina:['Reina','a master of the blade and the high kick','dismiss'],
  broxton:['Broxton','Brandon’s own twin brother, a heavyweight brawler','stare'],
  nova:['Skylar Nova','a wrestler who knows every inch of this canvas','salute'],
  forest:['Forest','a hunter who never loses the trail','scan'],
  niko:['Niko','a sharp-dressed agent with ice in his veins','glasses'],
  orion:['Orion','a powerhouse who brings the thunder','brace'],
  nightshade:['Nightshade','a shadow the Syndicate learned to fear','shrug'],
  jack:['Jack','a street fighter who can turn anything into an advantage','crack']
 };
 const keys=['street','lobby','locker','concourse','ring'];
 const names=['Arena Side Street','Wrestling Arena Lobby','Wrestling Locker Rooms','Concessions & Floor Seats','Wrestling Ring'];
 const plans={street:['thug'],lobby:[],locker:['knifeThug','enforcer'],concourse:[],ring:[]};
 const supplies=[{id:'first',x:620,kind:'healthPack',label:'Search locker'},
  {id:'nova',x:1070,label:'Nova',locked:true},{id:'last',x:875,kind:'energyBattery',label:'Search locker'}];
 const levels=Object.fromEntries(keys.map((key,i)=>{
  const outdoor=key==='street',id='wrestling-'+key;
  const environment={template:true,windExposure:outdoor?.65:0,drawScenery:(c,g)=>root.WrestlingArenaView?.scene(c,g)};
  const d={key,id,zone:base+i,title:names[i],name:names[i],outdoor,interior:!outdoor,start:0,
   end:[1500,1500,1780,1540,960][i],surface:outdoor?'asphalt':'concrete',geometry:{start:0,floor:430},environment};
  return [key,outdoor?root.EnvironmentController162.defineOutdoor({...d,...environment,assets:[],skyHeight:190}):d];
 }));
 const active=g=>!!g.wrestlingArena&&keys[g.zone-base]===g.wrestlingArena.key;
 const level=g=>levels[g.wrestlingArena.key];
 const hour=g=>g.environment156?.effective().hour??0;
 const showTime=h=>h>=18&&h<23;
 const atHotel=g=>g.hotelRoute&&g.zone===hotelZone&&!g.uptown&&!g.practice278;
 const room=g=>g.wrestlingArena.rooms[g.wrestlingArena.key];
 const calm=g=>g.playing&&!g.practice278&&!g.transition&&N.Airport309.actionable(g);
 const clear=g=>g.zoneClear&&!g.enemiesRemaining&&g.settledDefeats();
 const quiet=g=>calm(g)&&clear(g);
 const savedFields=['zone','camera','enemies','pending','props','items','weaponDrops248','zoneClear','nextSpawn',
  'patrons','civilians','lockedBattle','director148','encounter222','encounterConfigCache222','scenario','sceneSelection',
  'targetEnemy','targetDefeatedAt','awaiting','bossStage','finScene','alleyIntro','bossEnding','hotelRoute','hotelKitchen',
  'environmentLevel162','environmentSceneId','gunnerSearchLocations173','ordnance204','gunCoordinator213'];
 const exits={
  street:[['hotel',120,'left','Grand Hotel alley'],['lobby',1340,'right','Arena entrance']],
  lobby:[['street',128,'left','Street'],['locker',590,'up','Locker rooms'],['concourse',1340,'right','Concessions & ring']],
  locker:[['lobby',135,'left','Ticket lobby']],
  concourse:[['lobby',128,'left','Ticket lobby'],['ring',1390,'right','Floor seats & ring']],
  ring:[['concourse',105,'left','Concessions']]
 };
 for(const d of Object.values(levels)){
  N.ZONES.push(d);
  if(!d.outdoor)root.EnvironmentController162.registerIndoor(d.id,{floor:430,environment:d.environment});
  N.Adaptive222.register(d.id,{matches:g=>active(g)&&g.zone===d.zone,eligibleEnemies:d.key==='ring'?['thug','biker']:plans[d.key],mode:'endpoint',maxLocks:0});
 }
 function currentDay(g){
  return g.environment156?.effective().day??0;
 }
 function receipts(g){
  const data=N.MasterItems319.state(g);
  return {claimed:data.claimed,prefix:'items319:'+data.run+':wrestling-arena:'};
 }
 function markedShow(g){
  const {claimed,prefix}=receipts(g);
  return !!claimed[prefix+'show-'+g.wrestlingArena.night];
 }
 function memory(g){
  return g.wrestlingArena??={key:null,rooms:Object.create(null),night:currentDay(g),decision:null,
   live:false,crowd:0,bout:null,intro:null,finish:null,offer:null,notice:null,armed:false,cheer:0,hotel:null};
 }
 function markClock(g,s){
  const h=hour(g);
  s.night=currentDay(g);
  return h;
 }
 function notify(g,text){g.wrestlingArena.notice={text,until:g.time+3.5};}
 function cheer(g,strength,boo=false){
  const s=g.wrestlingArena;
  s.cheer=boo===s.boo?Math.max(s.cheer,strength):strength;
  if(g.time>=(s.nextCheer??0)||boo!==s.boo){
   s.nextCheer=g.time+.25;
   g.event('wrestlingCrowd',{strength,boo});
  }
  s.boo=boo;
 }
 function updateShow(g,dt){
  const s=g.wrestlingArena,inRing=s.key==='ring',scheduled=showTime(hour(g));
  if(!scheduled)s.offer=null;
  // Never change the show state while a fight or player transition is in progress.
  if(scheduled!==s.live&&!s.bout&&!s.intro&&!s.finish&&(!inRing||quiet(g))){
   s.live=scheduled;
   if(inRing){
    if(scheduled){notify(g,'Showtime! The crowd is taking its seats.');cheer(g,.62);}
    else notify(g,'Tonight’s show has ended.');
   }
  }
  s.crowd=clamp(s.crowd+(s.live?1:-1)*dt/2.3,0,1);
  s.cheer=Math.max(0,s.cheer-dt*.7);
 }
 function clean(g){
  g.unlink(g.player);for(const e of g.enemies)g.unlink(e);
  N.Companion126?.cancel(g);g.cancelCharge();g.buffer=null;
 }
 function transient(g){
  Object.assign(g,{projectiles:[],nightshadeBullets255:[],forestBolts125:[],grenades102:[],thrownWeapons248:[],
   ordnance204:null,gunCoordinator213:null,effects:[]});
  g.contacts.clear();
 }
 function place(g,x,y=482){
  const p=g.player;
  Object.assign(p,{x,prevX:x,y,prevY:y,dir:1,act:null,walk:0,running:false,down:0,downAge:0,jump:0,
   flight:null,stun:0,shock:0,blocking:false,grappleZ:0,grappleAngle:0,pairVisual:null,inv:Math.max(p.inv,.65)});
  if(g.gunner125)Object.assign(g.gunner125,{x:x-45,y:y+4,z:0,walk:0,state:'follow'});
 }
 function enter(g,key,from){
  const s=memory(g),d=levels[key];
  clean(g);markClock(g,s);s.key=key;s.offer=null;s.armed=false;s.notice=null;
  if(!s.bout)s.live=showTime(hour(g));
  const room=s.rooms[key]??={enemies:[],pending:(key==='ring'&&!s.live?['thug','biker']:plans[key]).map(type=>({type})),
   props:[],items:[],drops:[],opened:new Set()};
  if(key==='ring'&&(room.pending.length||room.enemies.some(e=>e.hp>0)))s.live=false;
  const door=exits[key].find(row=>row[0]===from);
  const x=door?clamp(door[1]+(door[2]==='right'?-110:110),90,d.end-90):192;
  Object.assign(g,{hotelRoute:false,hotelKitchen:false,zone:d.zone,playing:true,won:false,
   camera:clamp(x-450,0,d.end-960),sceneSelection:d.id,enemies:room.enemies,pending:room.pending,
   props:room.props,items:room.items,weaponDrops248:room.drops,zoneClear:!room.pending.length&&!room.enemies.some(e=>e.hp>0),
   nextSpawn:g.time+.6,patrons:[],civilians:[],lockedBattle:null,director148:null,encounter222:null,
   encounterConfigCache222:null,targetEnemy:null,targetDefeatedAt:null,awaiting:false,bossStage:3,finScene:null,
   alleyIntro:null,bossEnding:null,gunnerSearchLocations173:[]});
  transient(g);
  place(g,x);
  s.arrival=x;
  g.enterEnvironmentLevel162(d);
  g.event('zone',{name:d.name});
  if(key==='ring'&&s.live)cheer(g,.6);
 }
 function start(g,key){
  if(!levels[key])return false;
  g.reset(0);g.downtown345=false;g.uptown=false;g.levelClear=null;g.transition=null;
  enter(g,key);
  return true;
 }
 function branch(g){
  if(!atHotel(g)||!calm(g)||Math.abs(g.player.x-junction)>72||g.player.y<477||
    g.wrestlingArena?.returnLock)return false;
  const s=memory(g);
  clean(g);
  s.hotel=Object.fromEntries(savedFields.map(key=>[key,g[key]]));
  const x=g.player.x;
  g.transition={wrestling:true,to:'street',from:'hotel',phase:'out',t:0,x};
  s.hotelX=x;
  return true;
 }
 function doors(g){
  if(!active(g))return [];
  return exits[g.wrestlingArena.key].filter(row=>row[0]!=='hotel'||g.wrestlingArena.hotel).map(row=>({
   to:row[0],x:row[1],direction:row[2],label:row[3],open:!g.wrestlingArena.bout&&!g.wrestlingArena.intro
  }));
 }
 function near(p,q){
  return q.direction==='up'?Math.abs(p.x-q.x)<65&&p.y<478:q.direction==='right'?p.x>=q.x-68:p.x<=q.x+68;
 }
 function travel(g,to){
  if(!active(g)||!calm(g)||g.wrestlingArena.bout||g.wrestlingArena.intro)return false;
  const q=doors(g).find(d=>d.to===to&&near(g.player,d));
  if(!q)return false;
  const s=g.wrestlingArena,r=room(g);
  clean(g);
  Object.assign(r,{enemies:g.enemies,pending:g.pending,props:g.props,items:g.items,drops:g.weaponDrops248});
  s.armed=false;s.offer=null;
  g.transition={wrestling:true,to,from:s.key,phase:'out',t:0};
  return true;
 }
 function search(g,locker){
  if(!active(g)||g.wrestlingArena.key!=='locker'||!calm(g)||!supplies.includes(locker)||
   Math.abs(g.player.x-locker.x)>58||g.player.y>=478)return false;
  const s=g.wrestlingArena,r=room(g);
  s.armed=false;
  if(locker.locked){notify(g,'Nova’s locker is locked.');return true;}
  if(r.opened.has(locker.id))return false;
  r.opened.add(locker.id);
  N.MasterItems319.create(g,locker.kind,locker.x+37,494,'wrestling-locker-'+locker.id);
  notify(g,'Supplies found in the locker.');
  return true;
 }
 function canChallenge(g){
  const s=g.wrestlingArena;
  return active(g)&&s.key==='ring'&&!s.intro&&!s.bout&&s.live&&showTime(hour(g))&&s.decision!==s.night&&!markedShow(g)&&quiet(g)
   &&Math.abs(g.player.x-challengeX)<100;
 }
 function introductions(g){
  const [name,blurb,reaction]=heroes[g.player.type]??[N.HEROES?.[g.player.type]?.name??g.player.name??'the challenger','a fighter brave enough to step into this ring','stare'];
  return [
   {key:'approach',length:1.22},
   {key:'fadeOut',length:.48},
   {key:'fadeIn',length:.57},
   {key:'welcome',length:4.5,speaker:'Ring Announcer',line:'Prime City! We’ve got an unscheduled bout for your entertainment tonight!'},
   {key:'challenger',length:5.4,speaker:'Ring Announcer',line:'The challenger is '+name+', '+blurb+'!'},
   {key:'boo',length:2,reaction},
   {key:'champion',length:5.35,speaker:'Ring Announcer',line:'And the champion, from right here in Prime City… Bad Boy Brandon Basher!'},
   {key:'taunt',length:4.5,speaker:'Brandon Basher',line:g.player.type==='broxton'?'Wrong ring, brother. I’m gonna smash you and send you home.':'You stepped into my ring. Now I’m gonna smash you flat. You don’t stand a chance.'},
   {key:'clearRing',length:1.65}
  ];
 }
 function choose(g,accept){
  const s=g.wrestlingArena;
  if(!s?.offer||!canChallenge(g))return false;
  s.offer=null;s.decision=s.night;s.armed=false;
  const {claimed,prefix}=receipts(g);claimed[prefix+'show-'+s.night]=true;
  if(!accept){notify(g,'Brandon Basher: The ring’s too much for you?');return true;}
  clean(g);s.notice=null;
  s.intro={stages:introductions(g),index:0,t:0,startX:g.player.x,startY:g.player.y};
  g.player.physicalAttack=false;
  g.event('wrestlingIntro');
  return true;
 }
 function createChampion(g,x,y){
  const e=N.Prison224.spawnEnemy(g,'enforcer',y,x);
  Object.assign(e,{name:champion,brandonBasher:true,hp:700,maxHp:700,x,prevX:x,y,prevY:y,dir:-1,weapon:null});
  return e;
 }
 function stageBout(g){
  const s=g.wrestlingArena,e=createChampion(g,630,ring.startY);
  e.activeAt=Infinity;
  s.bout=e;
  place(g,324,ring.startY);
  g.zoneClear=false;
 }
 function advanceIntro(g,dt){
  const s=g.wrestlingArena,i=s.intro,p=g.player;
  g.time+=dt;updateShow(g,dt);
  const stage=i.stages[i.index];
  i.t=Math.min(stage.length,i.t+dt);
  const u=i.t/stage.length;
  if(stage.key==='approach'){
   p.prevX=p.x;p.prevY=p.y;
   p.x=i.startX+(424-i.startX)*u;p.y=i.startY+(370-i.startY)*u;
   p.dir=p.x<=424?1:-1;p.walk=1;p.walkPhase=((p.walkPhase??0)+dt*1.45)%1;
  }
  if(stage.key==='fadeOut'){p.walk=0;g.transitionAlpha=u;}
  if(stage.key==='fadeIn')g.transitionAlpha=1-u;
  if(i.t<stage.length)return;
  if(stage.key==='fadeOut')stageBout(g);
  i.t=0;
  const next=i.stages[++i.index];
  if(!next){
   s.intro=null;g.transitionAlpha=0;s.bout.activeAt=g.time;
   s.unlimitedBeforeBout=g.testingUnlimited;g.testingUnlimited=false;
   g.player.physicalAttack=false;
   if(g.gunner125)Object.assign(g.gunner125,{x:315,y:ring.startY+4,z:0,walk:0});
   notify(g,'The bell rings. Fight!');
   g.event('wrestlingBell');cheer(g,.95);
   return;
  }
  if(next.line){
   const hero=p.type;
   const cue=next.key==='challenger'?next.key+'-'+hero:next.key==='taunt'&&hero==='broxton'?'taunt-broxton':next.key;
   g.event('wrestlingDialogue',{cue,phase:next.key,speaker:next.speaker,line:next.line,duration:next.length});
  }
  if(next.key==='boo')cheer(g,.95,true);
  if(next.key==='champion')cheer(g,1);
 }
 function ringScale(g,y){
  return active(g)&&g.wrestlingArena.bout?.brandonBasher
   ? .55+.19*clamp((y-ring.back)/(ring.front-ring.back),0,1) : 1;
 }
 function matEdges(y){
  const u=clamp((y-ring.back)/(ring.front-ring.back),0,1);
  return {min:ring.left+(1-u)*110,max:ring.right-(1-u)*110};
 }
 function restoreLivesMode(g,s){
  if(s&&'unlimitedBeforeBout' in s){
   g.testingUnlimited=s.unlimitedBeforeBout;delete s.unlimitedBeforeBout;
  }
 }
 function finishBout(g,won){
  const s=g.wrestlingArena,p=g.player,e=s.bout;
  const winner=won?p:e,loser=won?e:p;
  clean(g);transient(g);
  if(!won)g.lives=0;
  if(won&&p.hp<=0){g.lives--;p.hp=p.maxHp;}
  const x=clamp(loser.x,356,614),side=x<480?1:-1;
  const pose=[
   {key:'fall',length:.73},{key:'cover',length:.85},{key:'count',length:4.16},
   {key:'rise',length:.75},{key:'announce',length:4.1,speaker:'Referee',
    line:'And the winner by way of pinfall, '+(won?(heroes[p.type]?.[0]??p.name):champion)+'!'},
   {key:'celebrate',length:2.75},{key:'resultFade',length:.62},{key:'exitFade',length:.58}
  ];
  s.finish={stages:pose,index:0,t:0,won,winner,loser,x,y:clamp(loser.y,ring.back+55,ring.front-78),side,count:0,from:loser.x};
  for(const actor of [p,e]){
   Object.assign(actor,{act:null,walk:0,jump:0,flight:null,stun:0,shock:0,blocking:false,grappleZ:0,grappleAngle:0,
    pairVisual:null,fade:1,physicalAttack:false,hitFlash:0});
  }
  loser.down=12;loser.downAge=.5;loser.downTotal=12;loser.noBounce=true;
  winner.down=0;winner.dir=-side;
  g.defeatPending=0;
  g.event('wrestlingPin',{heroWon:won});
 }
 function recordWin(g){
  const M=N.MasterItems319,{claimed,prefix}=receipts(g);
  let wins=0;
  while(claimed[prefix+'pinfall-'+(wins+1)])wins++;
  claimed[prefix+'pinfall-'+(++wins)]=true;
  const paid=M.awardWallet(g,prefix+'purse',prize);
  const keepsake=wins>=3&&M.awardKeepsake(g,prefix+'brass-medallion','Brass Arena Medallion');
  g.event('wrestlingResult',{won:true,wins,prize:paid?prize:0,keepsake});
  notify(g,keepsake?'Secret reward · Brass Arena Medallion':paid?'Pinfall victory · $25,000 prize':'Pinfall victory');
 }
 function returnOutside(g,s,f){
  const p=g.player;
  restoreLivesMode(g,s);
  // The optional match ends outside the venue with the same campaign and wallet.
  if(!f.won){g.lives=1;p.hp=p.maxHp;}
  Object.assign(p,{fade:1,noBounce:false,cd:0,recovering:0,standingLock:0});
  Object.assign(s.rooms.ring,{enemies:[],pending:[],props:[],items:[],drops:[]});
  s.bout=null;
  enter(g,'street','lobby');
  if(f.won)recordWin(g);
  else{
   notify(g,'Brandon wins by pinfall · Try again at another show');
   g.event('wrestlingResult',{won:false,prize:0});
  }
 }
 function advanceFinish(g,dt){
  const s=g.wrestlingArena,f=s.finish,phase=f.stages[f.index];
  g.time+=dt;updateShow(g,dt);
  f.t=Math.min(phase.length,f.t+dt);
  const {winner:w,loser:l,x,side}=f,u=f.t/phase.length;
  if(phase.key==='fall'){
   l.prevX=l.x;l.prevY=l.y;
   l.x=f.from+(x-f.from)*u;l.y=f.y;l.downAge=.5;
  }
  if(phase.key==='cover'){
   if(f.approach===undefined)f.approach=w.x;
   const start=f.approach;
   w.prevX=w.x;w.prevY=w.y;
   w.x=start+(x+side*37-start)*u;w.y=f.y+2;
   w.dir=u<.73?Math.sign(x+side*37-start)||-side:-side;
   w.walk=+(u<.73);w.walkPhase=((w.walkPhase??0)+dt*1.5)%1;
  }
  if(phase.key==='count'){
   const count=[.65,1.93,3.21].filter(t=>f.t>=t).length;
   if(count>f.count){f.count=count;g.event('wrestlingCount',{count});}
  }
  if(phase.key==='rise'){
   w.prevX=w.x;w.x=x+side*(37+43*u);
  }
  if(phase.key==='resultFade')g.transitionAlpha=u;
  if(phase.key==='exitFade')g.transitionAlpha=1-u;
  if(f.t<phase.length)return;
  if(phase.key==='resultFade')returnOutside(g,s,f);
  f.t=0;
  const next=f.stages[++f.index];
  if(!next){s.finish=null;g.transitionAlpha=0;g.player.physicalAttack=false;return;}
  if(next.key==='count')w.walk=0;
  if(next.line){
   g.event('wrestlingDialogue',{cue:f.won?'winner-'+g.player.type:'winner-brandon',phase:next.key,speaker:next.speaker,line:next.line,duration:next.length});
  }
  if(next.key==='celebrate')cheer(g,1,f.won);
 }
 function presentation(g){
  const i=g.wrestlingArena?.intro??g.wrestlingArena?.finish;
  if(!i)return null;
  return {...i.stages[i.index],t:i.t,count:i.count};
 }
 const reset=P.reset;
 P.reset=function(...args){
  restoreLivesMode(this,this.wrestlingArena);
  this.wrestlingArena=null;return reset.apply(this,args);
 };
 const ground=Object.getOwnPropertyDescriptor(P,'groundBounds');
 Object.defineProperty(P,'groundBounds',{configurable:true,get(){
  if(!active(this))return ground.get.call(this);
  return this.wrestlingArena.bout?{min:ring.back,max:ring.front}:{min:446,max:514};
 }});
 const bounds=Object.getOwnPropertyDescriptor(P,'bounds');
 Object.defineProperty(P,'bounds',{configurable:true,get(){
  const b=bounds.get.call(this);
  return active(this)&&this.wrestlingArena.bout?{min:Math.max(ring.left,b.min),max:Math.min(ring.right,b.max)}:b;
 }});
 const combat=Object.getOwnPropertyDescriptor(P,'combatBounds');
 Object.defineProperty(P,'combatBounds',{configurable:true,get(){return active(this)?this.bounds:combat.get.call(this);}});
 const advance=P.advanceTransition;
 P.advanceTransition=function(dt){
  const t=this.transition;
  if(!t?.wrestling)return advance.call(this,dt);
  t.t+=dt;
  if(t.phase==='out'){
   this.transitionAlpha=clamp(t.t/.3,0,1);
   if(t.t<.3)return;
   // Keep the existing scene fully covered until its destination has decoded.
   if(t.to!=='hotel'&&root.WrestlingArenaView&&!root.WrestlingArenaView.isReady(t.to)){
    t.t=.3;return;
   }
   if(t.to==='hotel'){
    const s=this.wrestlingArena;
    clean(this);Object.assign(this,s.hotel);transient(this);
    place(this,s.hotelX,474);
    s.hotel=null;s.key=null;s.returnLock=true;
   }else enter(this,t.to,t.from);
   t.phase='in';t.t=0;
  }else{
   this.transitionAlpha=1-clamp(t.t/.38,0,1);
   if(t.t>=.38){this.transition=null;this.transitionAlpha=0;}
  }
 };
 const reinforce=P.reinforce;
 P.reinforce=function(...args){
  if(!active(this))return reinforce.apply(this,args);
  if(this.transition||!this.pending.length||this.time<this.nextSpawn||this.enemies.filter(e=>e.hp>0).length>=2)return;
  const d=level(this),p=this.player,dir=p.x<d.end/2?1:-1,x=clamp(p.x+dir*350,70,d.end-70);
  const y=this.enemies.length%2?497:467,type=this.pending.shift().type;
  const e=N.Prison224.spawnEnemy(this,type,y,x),fromX=this.camera+(dir>0?993:-36);
  Object.assign(e,{x:fromX,prevX:fromX,dir:-dir,activeAt:this.time+.6,entry:{fromX,fromY:y,toX:x,toY:y,t:0}});
  this.nextSpawn=this.time+1;
 };
 const finish=P.finishFinancialTick;
 P.finishFinancialTick=function(dt){
  if(!active(this))return finish.call(this,dt);
  if(this.transition||this.practice278)return;
  const s=this.wrestlingArena,d=level(this),p=this.player,i=this.input;
  if(s.bout){
   for(const a of [p,s.bout]){
    if(a.heldBy)continue;
    const edges=matEdges(a.y);
    a.x=clamp(a.x,edges.min,edges.max);
   }
  }
  this.camera+=(clamp(p.x-450,0,d.end-960)-this.camera)*Math.min(1,dt*6);
  if(!this.zoneClear&&!this.enemiesRemaining&&this.settledDefeats()){this.zoneClear=true;this.event('clear');}
  updateShow(this,dt);
  if(s.offer){
   if(!canChallenge(this)){s.offer=null;return;}
   if(!i.up&&!i.down)s.offer.ready=true;
   else if(s.offer.ready)choose(this,!!i.up);
   return;
  }
  if(canChallenge(this)){s.offer={ready:false};return;}
  if((!i.up&&!i.left&&!i.right)||Math.abs(p.x-s.arrival)>142)s.armed=true;
  if(!s.armed||!calm(this)||s.bout)return;
  if(s.key==='locker'&&i.up){
   const q=supplies.find(q=>Math.abs(q.x-p.x)<58);
   if(q&&search(this,q))return;
  }
  const q=doors(this).find(q=>i[q.direction]&&near(p,q));
  if(q)travel(this,q.to);
 };
 for(const name of ['command','attackInput','directionInput']){
  const original=P[name];
  P[name]=function(...args){
   if(!this.wrestlingArena?.intro&&!this.wrestlingArena?.finish)return original.apply(this,args);
  };
 }
 const tick=P.tick;
 P.tick=function(dt,input={}){
  if(this.wrestlingArena)markClock(this,this.wrestlingArena);
  if(atHotel(this)&&!this.transition&&!input.down&&this.wrestlingArena)this.wrestlingArena.returnLock=false;
  if(atHotel(this)&&input.down)branch(this);
  if(active(this)&&this.wrestlingArena.intro&&this.playing)return advanceIntro(this,Math.min(dt,.04));
  if(active(this)&&this.playing){
   const s=this.wrestlingArena;
   if(s.finish)return advanceFinish(this,Math.min(dt,.04));
   if(s.bout){
    const lost=this.player.hp<=0&&this.lives<=1;
    if(lost||s.bout.hp<=0){finishBout(this,!lost);return;}
   }
  }
  return tick.call(this,dt,input);
 };
 const nativeDamage=P.damage;
 P.damage=function(a,amount,dir,knock,options){
  if(this.wrestlingArena?.finish)return false;
  const old=a.hp,result=nativeDamage.call(this,a,amount,dir,knock,options);
  if(active(this)&&this.wrestlingArena.bout&&!this.wrestlingArena.intro&&a.hp<old&&(a===this.player||a===this.wrestlingArena.bout)){
   cheer(this,a.hp<=0||knock?1:Math.min(.84,.4+(old-a.hp)/45),a!==this.player);
  }
  return result;
 };
 function status(g){
  const s=g.wrestlingArena;
  if(s.offer)return 'Brandon Basher challenges you · ↑ Accept  ↓ Decline';
  if(s.intro)return 'Unscheduled bout · Fighter introductions';
  if(s.finish&&s.finish.stages[s.finish.index].key!=='exitFade')return 'Referee’s decision · Pinfall';
  if(s.notice?.until>g.time)return s.notice.text;
  if(s.bout)return showTime(hour(g))?'Live bout · Defeat Brandon Basher':'Final bout in progress · Show ends after this match';
  if(s.key==='ring')return s.live?(markedShow(g)?'Brandon returns next show':'Live wrestling · Ringside'):'Ringside · Shows nightly 6–11 PM';
  return level(g).title;
 }
 const scenes=root.NeonScenes71,prior=scenes.start;
 for(const d of Object.values(levels))scenes.scenes.push({id:d.id,zone:d.zone,name:d.name});
 scenes.start=function(g,id,...a){
  const d=Object.values(levels).find(d=>d.id===id);
  return d?start(g,d.key):prior.call(this,g,id,...a);
 };
 const report=N.Audit135.report;
 N.Audit135.report=function(g){
  const prior=report(g),s=g.wrestlingArena;
  return active(g)?{...prior,wrestling:{area:s.key,hour:hour(g),live:s.live,crowd:s.crowd,bout:s.bout?.id,
   offered:!!s.offer,doors:doors(g),night:s.night,lockers:s.key==='locker'?supplies.map(x=>({
    id:x.id,locked:x.locked??false,opened:room(g).opened.has(x.id)
   })):[]}}:prior;
 };
 root.WrestlingArena=N.WrestlingArena={active,atHotel,level,levels,junction,supplies,start,branch,doors,travel,search,
  choose,showTime,status,presentation,ring,ringScale,champion,createChampion,prize,sceneEntry:id=>Object.values(levels).some(d=>d.id===id),sceneId:g=>level(g).id,
  returning:g=>!!g.wrestlingArena?.returnLock};
})(globalThis);
