/* Jack Taylor's move timelines. Combat contacts use the campaign damage and energy systems. */
(function (root) {
  'use strict';
  const N = root.NeonCombat;
  const P = N.Brawler.prototype;
  const {clamp} = N;
  const FPS = 60;
  const attributes = Object.freeze({strength:60, speed:65, defense:60, unarmedDamage:55, agility:70, weaponProficiency:95});
  const hero = {name:'Jack Taylor', hp:115, walk:185, run:278, air:255, apex:120, attributes};
  N.HEROES.jack = hero;
  const combo = [
    {frame:7, duration:17, damage:6, reach:83, pose:'punch', family:'punch'},
    {frame:7, duration:18, damage:7, reach:87, pose:'cross', family:'punch'},
    {frame:9, duration:21, damage:9, reach:105, pose:'kick', family:'kick'},
    {frame:12, duration:30, damage:13, reach:115, pose:'spin', family:'kick', knock:true}
  ];
  const pairs = {
    shock:{duration:102, impacts:[[22,3],[33,3],[44,3],[55,3],[66,3],[83,13]]},
    suplex:{duration:64, floor:34, impacts:[[34,23]]},
    knife:{duration:83, floor:23, impacts:[[23,6],[34,4],[44,4],[54,4],[65,7]]},
    vault:{duration:62, floor:39, impacts:[[39,25]]},
    bolts:{duration:83, impacts:[[25,5],[39,5],[51,5],[64,11]]},
    heel:{duration:106, floor:45, impacts:[[45,21],[79,20]]},
    arm:{duration:69, floor:24, impacts:[[24,8],[43,11]]},
    leg:{duration:70, floor:25, impacts:[[25,8],[44,11]]}
  };
  const ease = (frame, start, end) => {
    const t = clamp((frame-start)/(end-start),0,1);
    return t*t*(3-2*t);
  };
  const arc = (frame,start,end,height) => Math.sin(ease(frame,start,end)*Math.PI)*height;
  const relative = (p,i) => ((i.right?1:0)-(i.left?1:0))*p.dir;
  const active = g => g.playing && g.player.hp>0 && !g.transition && !g.destination183 &&
    !g.uptownFade && !g.finScene && !g.alleyIntro && !g.bossEnding && !g.levelClear &&
    !N.Lab149?.cinematic(g) && !N.Sterling152?.locked(g);
  function ready(g,air=false) {
    const p=g.player;
    return active(g)&&!p.act&&!p.hold&&!p.heldBy&&!p.down&&!p.flight&&!p.stun&&!p.shock&&
      !p.guardBreak&&!p.blocking&&!p.standingLock&&!p.poolState193&&!p.pitFall202&&p.cd<=0&&
      (air||!p.jump);
  }
  function begin(g,move,frames,info={}) {
    const p=g.player;
    g.start(p,'jackAction',frames/FPS,999,{
      jack:move, dir:p.dir, fromX:p.x, lane:p.y, frameEvents:new Set(),
      energyClass316:'NONE', ...info
    });
    return p.act;
  }
  const bounds = g => g.combatBounds ?? g.bounds;
  const position = (g,x) => clamp(x,bounds(g).min,bounds(g).max);
  function candidates(g,a,reach,lane=26,both=false,previousX=g.player.x) {
    const p=g.player;
    return g.enemies.filter(e=>{
      const x=(e.x-p.x)*a.dir, previous=(e.x-previousX)*a.dir;
      return e.hp>0&&!e.fleeing&&!e.down&&!e.flight&&!e.heldBy&&!e.dormant&&!e.entering&&!e.entry&&
        !g.bossProtected(e)&&Math.abs(e.y-p.y)<=lane&&
        (both?Math.abs(x)<=reach:previous>=-18&&x<=reach);
    });
  }
  function launch(g,e,distance,dir) {
    if(e.hp<=0)return;
    if(e.down) {
      e.fallTo=position(g,e.x+distance*dir);
      return;
    }
    e.act=null;
    e.stun=0;
    e.flight={style:'jackBlast',bornAt:g.time,t:0,total:.46,from:e.x,to:position(g,e.x+distance*dir),
      startZ:22,arc:50,startAngle:.38,hits:new Set(),collateral:0};
    e.grabImmune=1.5;
  }
  function strike(g,a,{damage,reach,wide=false,knock=false,electric=false,air=false,force=false,previousX,blast=0}) {
    const p=g.player;
    let hit=false;
    for(const e of candidates(g,a,reach,wide?52:27,wide,previousX)){
      if(a.hits.has(e.id))continue;
      if(air && N.Plane304?.height(g,p)>120)continue;
      a.hits.add(e.id);
      const dir=wide?(Math.sign(e.x-p.x)||a.dir):a.dir;
      if(g.damage(e,damage,dir,knock&&!blast,{attacker:p,force,electric,damageEvent169:a.jack})){
        hit=true;
        if(blast)launch(g,e,blast,dir);
        if(a.jack==='dive'&&e.hp>0){
          e.stun=Math.max(e.stun,.58);
          e.stagger=Math.max(e.stagger,.85);
          p.kneeGrabUntil=g.time+.7;
          p.kneeFollowTarget=e;
        }
      }
    }
    return hit;
  }
  function once(a,frame,fn) {
    if(a.t*FPS+1e-6<frame||a.frameEvents.has(frame))return;
    a.frameEvents.add(frame);
    fn();
  }
  function paired(g,move,v,info={}) {
    const p=g.player, d=pairs[move];
    if(!v||v.hp<=0||v.dormant||g.bossProtected(v))return false;
    const rear=p.hold?.rear;
    if(p.hold?.victim!==v)p.hold={victim:v,counter:true,counterUntil:g.time+2,strikes:0,age:0,idle:0};
    v.heldBy=p;
    v.act=null;
    v.inv=v.guarding=0;
    const a=begin(g,move,d.duration,{victim:v, victimX:v.x, victimDir:v.dir, rear,
      energyClass316:info.counter?'COUNTER':move==='heel'?'SPECIAL':'THROW', ...info});
    p.jackPair=a;
    return a;
  }
  function detach(g,p,a) {
    const v=a.victim;
    if(p.hold?.victim===v)g.release(p);
    if(v.heldBy===p)v.heldBy=null;
    if(v.pairVisual?.action===a)v.pairVisual=null;
  }
  function floor(g,a) {
    const e=a.victim;
    g.knockDown(e,a.dir,1.65,true);
    e.fallTo=e.fallFrom=e.x;
    e.y=a.lane;
    e.heldBy=g.player;
    a.grounded=true;
  }
  function pairedHit(g,a,amount,frame) {
    const p=g.player,e=a.victim;
    if(e.hp<=0)return;
    e.inv=e.guarding=0;
    g.damage(e,amount,a.dir,false,{attacker:p,force:true,grab:true,ground:a.grounded,
      deferDefeat97:true,electric:a.jack==='shock',damageEvent169:frame});
    if(a.jack==='shock')effect(g,'spark',e.x,e.y-91,30);
    if(a.jack==='bolts'&&frame>25)g.event('jackProjectionBolt',{enemy:e.id,frame});
    if((a.jack==='arm'||a.jack==='leg')&&frame>30){
      root.Niko185?.apply(g,e,[{key:a.jack,seconds:a.jack==='arm'?12:10}]);
    }
    if(frame===pairs[a.jack].floor)floor(g,a);
    g.event(frame===pairs[a.jack].floor?'powerSlam':'powerHit');
    if(frame===pairs[a.jack].impacts.at(-1)[0] && ['shock','bolts'].includes(a.jack)){
      detach(g,p,a);
      p.jackPair=null;
      a.released=true;
      launch(g,e,185,a.dir);
      effect(g,a.jack==='shock'?'burst':'spark',e.x,e.y-70,48);
    }
  }
  function pairStep(g,p,a,f) {
    const e=a.victim,move=a.jack;
    if(a.released)return;
    if(!g.enemies.includes(e)||e.heldBy!==p||!active(g)){
      cleanup(g,p,a,true);
      return;
    }
    let x=32,z=0,rotation=0,travel=0;
    if(move==='shock'){z=31*ease(f,0,16);x=43;}
    if(move==='suplex'){rotation=-Math.PI*.94*ease(f,10,34);x=36-93*ease(f,10,34);z=arc(f,10,34,58);}
    if(move==='knife'){x=40+23*ease(f,4,23);rotation=1.5*ease(f,5,23);}
    if(move==='vault'){
      travel=86*ease(f,6,37); p.grappleZ=arc(f,6,40,85);
      x=36-travel;rotation=-1.6*ease(f,23,39);
    }
    if(move==='bolts'){travel=-34*ease(f,5,25);x=43+44*ease(f,20,31);z=arc(f,18,72,100);rotation=.65* Math.sin((f-18)*.13);}
    if(move==='heel'){
      p.grappleZ=arc(f,12,45,96)+arc(f,53,79,102);
      x=43;z=57*ease(f,0,13)+p.grappleZ;rotation=2.2*ease(f,29,45);
    }
    if(move==='arm'||move==='leg'){x=45+24*ease(f,5,25);rotation=(move==='arm'?1:-1)*1.53*ease(f,4,25);}
    p.x=position(g,a.fromX+a.dir*travel);
    p.y=a.lane;
    e.x=position(g,a.fromX+a.dir*(travel+x));
    e.y=a.lane;
    e.act=null;
    e.walk=0;
    if(!a.grounded){
      const scale=N.Forest125.scale(e);
      e.pairVisual={owner:p,action:a,cx:e.x,cy:e.y-z-63*scale,pivot:63,angle:rotation*a.dir,sourceDir:a.victimDir,groundY:a.lane};
    }else{
      e.pairVisual=null;
      e.fallFrom=e.fallTo=e.x;
      e.down=Math.max(e.down,.7);
    }
    if(move==='bolts')for(const frame of [36,48,61])once(a,frame,()=>{
      g.effects.push({kind:'jackVfx',name:'bolt',x:p.x+a.dir*42,y:p.y-78,
        targetX:e.x,targetY:e.y-z-89,total:.27,life:.27,zone:g.zone});
    });
    for(const [frame,damage] of pairs[move].impacts)once(a,frame,()=>pairedHit(g,a,damage,frame));
  }
  function cleanup(g,p,a,interrupted=false) {
    const e=a.victim;
    detach(g,p,a);
    p.jackPair=null;
    p.grappleZ=0;
    if(e.hp<=0)return;
    if(!interrupted&&!a.released&&!e.flight&&!e.down)g.knockDown(e,a.dir,1.35,true);
    if(!interrupted)N.Grab223?.markThrow(g,e,a);
    if(e.deferredDamage97>0){
      const pending=e.deferredDamage97;
      e.deferredDamage97=0;
      e.inv=0;
      g.damage(e,pending,a.dir,false,{attacker:p,force:true,grab:true,ground:!!e.down,jackDeferredSettlement:true});
    }
    e.grabImmune=Math.max(e.grabImmune,.85);
  }
  function effect(g,name,x,y,radius){
    g.effects.push({kind:'jackVfx',name,x,y,radius,total:.43,life:.43,zone:g.zone});
  }
  function comboAttack(g,index) {
    const m=combo[index];
    return begin(g,'combo',m.duration,{index,attackFamily:m.family,attackKind:m.family,
      energyClass316:index===3?'COMBO_FINISHER':index===2?'MEDIUM':'LIGHT'});
  }
  function classify(e,a) {
    const family=a?.attackFamily||a?.attackKind||a?.attackType;
    return ['punch','kick','short','long'].includes(family)?family:N.Counter248?.kind(e,a);
  }
  function deflect(g,e,projectile=false) {
    const p=g.player,a=p.act;
    if(a?.jack!=='shield'||a.t<3/FPS||a.t>16/FPS||a.deflected||(e.x-p.x)*p.dir< -5)return false;
    a.deflected=true;
    if(!projectile){
      e.act=null;
      e.stun=Math.max(e.stun,.50);
      e.stagger=Math.max(e.stagger,.75);
      e.cd=Math.max(e.cd,.70);
      e.x=position(g,e.x+p.dir*19);
    }
    effect(g,'spark',p.x+p.dir*38,p.y-83,34);
    g.event('jackShieldDeflect',{enemy:e.id,projectile});
    return true;
  }
  function contact(g,e,a) {
    const p=g.player,k=classify(e,a);
    if(p.type!=='jack'||!a||!active(g)||!k||p.down||p.jump||e.hp<=0||g.bossProtected(e)||
      e.heldBy||(e.x-p.x)*p.dir< -5||Math.abs(e.y-p.y)>29||
      Math.abs(e.x-p.x)>Math.min(200,(a.reach||110)+20))return false;
    if(!a.unblockableCinematic&&!a.unbreakable&&!a.uncounterable&&!a.uninterruptible&&deflect(g,e))return true;
    const q=p.jackCounter;
    if(!q||g.time>q.until||!ready(g)||N.Counter248.heavy(e)&&e.hp/e.maxHp>=.40||
      a.uncounterable||a.counterable===false||a.uninterruptible)return false;
    const w=N.Weapons248;
    const weapon=k==='short'||k==='long';
    if(weapon&&!w.canSteal(g,e,a))return false;
    const cost=N.Counter248.config.successCost;
    if(p.defense<cost)return false;
    N.Counter248.debit(g,cost,'counter capture');
    p.jackCounter=null;
    p.dir=q.dir;
    return N.Counter248.beginHold(g,e,a,k,q.dir);
  }
  N.Counter248.adapters.jack={execute(g,a){
    const p=g.player,e=a.victim,k=a.kind248;
    if(!e||e.hp<=0||e.heldBy!==p||!g.enemies.includes(e))return N.Counter248.breakHold(g,a,'CAPTURE BROKEN');
    const w=N.Weapons248;
    if(k==='short'||k==='long'){
      const item=w.steal(g,e,a.incoming248);
      if(!item)return N.Counter248.breakHold(g,a,'CAPTURE BROKEN');
      N.Counter248.clear(g,a);
      w.equip(g,item);
      begin(g,'steal',29,{energyClass316:'COUNTER'});
      e.stun=.55;
      e.stagger=.70;
    }else{
      if(a.grappleSession119)N.GrappleRecovery119.end(g,a.grappleSession119);
      if(!paired(g,k==='kick'?'leg':'arm',e,{counter:true}))
        return N.Counter248.breakHold(g,a,'CAPTURE BROKEN');
      delete p.counterHold248;
      delete p.hold.counter248;
    }
    p.counterCue=.6;
    g.event('parry');
    return true;
  }};
  const command=P.command;
  P.command=function(key,i={}){
    const p=this.player;
    if(p.type!=='jack')return command.call(this,key,i);
    if(key==='unique')return false;
    if(!['attack','special','counter','dodge'].includes(key)||p.down||p.heldBy)return command.call(this,key,i);
    if(!active(this))return false;
    if(p.hold)return this.holdAction(key,i);
    if(key==='attack'&&p.act?.jack==='combo'){
      if(p.act.index<3&&p.act.t>=.06)p.act.queued=true;
      return true;
    }
    if(key==='attack'&&p.jump){
      if(!ready(this,true)||p.airHit)return false;
      p.airHit=true;
      const move=i.down?'dive':p.jumpNeutral&&!i.left&&!i.right?'airSword':'dropkick';
      begin(this,move,Math.max(11,Math.ceil(p.jump*FPS)+6),
        {attackFamily:move==='airSword'?'weapon':move==='dive'?'punch':'kick',energyClass316:'HEAVY'});
      if(move==='dropkick')p.jumpVx=p.dir*p.airSpeed;
      if(move==='dive'){p.jumpVx*=.52;p.jump=Math.min(p.jump,.21);}
      return true;
    }
    if(p.heldWeapon248&&['attack','special'].includes(key))return command.call(this,key,i);
    if(!ready(this)||i.block)return false;
    if(key==='attack'){
      const running=p.running||i.run||this.time<=p.blitzUntil;
      if(running&&p.blitzRecovery<=0){
        if(this.time<=p.blitzUntil)p.dir=p.blitzDir;
        p.blitzRecovery=2.4;
        return !!begin(this,'blitz',44,{energyClass316:'BLITZ',attackFamily:'kick'});
      }
      const index=p.jackCombo?.until>=this.time?p.jackCombo.index:0;
      return !!comboAttack(this,index);
    }
    if(key==='special'){
      const dash=relative(p,i)>0,kind=dash?'powerful':'standard',move=dash?'dash':'burst';
      if(p.specialCd>0||!N.Energy316.can(this,kind,'jack-'+move))return false;
      this.cancelCharge();
      begin(this,move,dash?49:55,{energyClass316:'SPECIAL',attackFamily:dash?'weapon':'electric'});
      N.Energy316.pay(this,kind,'jack-'+move);
      p.specialCd=1.45;
      return true;
    }
    if(key==='counter'){
      if(p.counterCd>0||p.defense<N.Counter248.config.attemptCost||i.block||this.input?.block)return false;
      this.cancelCharge();
      N.Counter248.debit(this,N.Counter248.config.attemptCost,'counter attempt');
      p.jackCounter={until:this.time+N.Counter248.windowFrames(this)/FPS,dir:p.dir};
      p.counterCd=.65;
      this.event('counterAttempt');
      return true;
    }
    const cost=N.Energy316.defensive(this,'dodge',25);
    if(p.dodgeCd>0||p.defense<cost)return false;
    this.cancelCharge();
    this.spendDefense(cost);
    p.dodgeCd=2;
    begin(this,'shield',24);
    return true;
  };
  const hold=P.holdAction;
  P.holdAction=function(key,i={}){
    const p=this.player,h=p.hold;
    if(p.type!=='jack'||!h||!['attack','special'].includes(key))return hold.call(this,key,i);
    if(!active(this)||p.act||p.cd>0)return false;
    const dir=relative(p,i);
    const move=key==='special'?'heel':h.rear?(dir>0?'vault':dir<0?'bolts':'shock'):(dir>0?'knife':dir<0?'suplex':'shock');
    if(move==='heel'&&(p.specialCd>0||!N.Energy316.can(this,'grab','jack-heel')))return false;
    const a=paired(this,move,h.victim);
    if(a&&move==='heel'){
      N.Energy316.pay(this,'grab','jack-heel');
      p.specialCd=1.45;
    }
    return !!a;
  };
  const advance=P.advanceHeroAction;
  P.advanceHeroAction=function(p,a,dt){
    const result=advance.call(this,p,a,dt);
    if(p!==this.player||p.type!=='jack'||!a.jack||p.act!==a)return result;
    const f=a.t*FPS,m=a.jack;
    p.dir=a.dir;
    if(a.victim){
      pairStep(this,p,a,f);
    }else if(m==='combo'){
      const d=combo[a.index];
      once(a,d.frame,()=>{a.connected=strike(this,a,d);});
    }else if(m==='blitz'||m==='dash'){
      const previousX=p.x, dash=m==='dash';
      p.x=position(this,a.fromX+a.dir*(dash?265:158)*ease(f,6,dash?28:21));
      if(f>=8&&f<=(dash?33:25))strike(this,a,{damage:dash?28:16,reach:dash?98:92,knock:!dash,force:dash,previousX});
    }else if(m==='burst'){
      once(a,24,()=>{
        effect(this,'burst',p.x,p.y,166);
        strike(this,a,{damage:32,reach:166,wide:true,blast:138,electric:true,force:true});
        this.event('powerSlam');
      });
    }else if(['airSword','dropkick','dive'].includes(m)){
      if(!p.jump){a.total=Math.min(a.total,a.t+.07);return;}
      if(f>=4&&f<20)strike(this,a,{damage:m==='dropkick'?13:11,reach:m==='airSword'?125:94,knock:m==='dropkick',air:true});
    }
    return result;
  };
  const finish=P.finishHeroAction;
  P.finishHeroAction=function(p,a){
    if(p===this.player&&a.jack){
      if(a.victim)cleanup(this,p,a);
      if(a.jack==='combo'){
        const next=a.connected&&a.index<3?a.index+1:0;
        p.jackCombo={index:next,until:this.time+.6};
        if(a.queued&&next)p.jackQueued=next;
      }
    }
    return finish.call(this,p,a);
  };
  const tick=P.tick;
  P.tick=function(dt,i={}){
    const p=this.player;
    if(p.type==='jack'&&p.jackCounter){
      if(this.time>p.jackCounter.until)p.jackCounter=null;
      else {p.dir=p.jackCounter.dir;i={...i,left:false,right:false,up:false,down:false};}
    }
    const result=tick.call(this,dt,i);
    if(p.type==='jack'){
      if(p.jackPair&&p.act!==p.jackPair)cleanup(this,p,p.jackPair,true);
      if(p.jackQueued&&ready(this)){const next=p.jackQueued;p.jackQueued=0;comboAttack(this,next);}
    }
    return result;
  };
  const caught=P.catchPunch;
  P.catchPunch=function(e,a=e.act){
    return this.player.type==='jack'?contact(this,e,a):caught.call(this,e,a);
  };
  const damage=P.damage;
  const buff=g=>(g.player.jackArmorUntil??0)>g.time;
  P.damage=function(e,amount,dir,knock,o={}){
    const p=this.player;
    if(p.type==='jack'){
      if(e===p&&o.attacker){
        if(o.projectile102||o.bullet255){
          if(deflect(this,o.attacker,true))return false;
        }else if(!o.grab&&!o.statusTick257&&contact(this,o.attacker,o.attacker.act))return false;
      }
      if(buff(this)){
        if(e===p)o={...o,jackDamageReduction:.6};
        if(e!==p&&o.attacker===p&&!o.statusTick257)amount*=1.15;
        if(e===p&&p.act?.jack!=='phantomShift'&&o.attacker&&!o.grab&&!o.cinematic&&!o.force)o={...o,hypeArmor:true,weaponArmor249:false};
      }
    }
    return damage.call(this,e,amount,dir,knock,o);
  };
  N.Charge130.register('jack',{
    seconds:1, name:'AUGMENTED ARMOR', color:'#ffbf61', walk:.6, ordinary:a=>a.jack==='combo'||a.attackClass248==='normal',
    execute(g){
      if(!active(g)||buff(g)){
        const q=N.Charge130.state(g.player);
        Object.assign(q,{state:'Idle',ready:false,age:0,stored:false,held:false});
        return false;
      }
      begin(g,'armor',29);
      g.player.jackArmorUntil=g.time+10;
      effect(g,'spark',g.player.x,g.player.y-85,64);
      g.fx(g.player.x,g.player.y-139,'AUGMENTED ARMOR','#ffbf61');
      return true;
    }
  });
  const reset=P.reset;
  P.reset=function(...args){
    const r=reset.apply(this,args),p=this.player;
    if(p.type==='jack')Object.assign(p,{walkSpeed:hero.walk,runSpeed:hero.run,airSpeed:hero.air,jumpApex:hero.apex});
    return r;
  };
  function weaponPose(a,t=a.t){
    const f=t*60,d=a.profile249;
    const slice=d.slices?.findLast(n=>f>=n)??d.startup;
    if(f<slice)return a.attackClass248==='blitz'?'runB':'guard';
    if(f<slice+d.active+3)return a.weaponInfo248.kind==='chain'?'cross':a.weaponInfo248.category==='short'?'slash':'dash';
    return 'guard';
  }
  const attributeText=Object.entries(attributes).map(([key,value])=>
    key[0].toUpperCase()+key.slice(1).replace(/[A-Z]/g,letter=>' '+letter.toLowerCase())+' '+value).join(' · ');
  N.JackTaylor={weaponPose,attributeText,attributes,hero,combo,pairs,buff,classify,active,ready,begin,once,candidates};
})(globalThis);
