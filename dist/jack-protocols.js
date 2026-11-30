(function (root) {
  'use strict';
  const N = root.NeonCombat;
  const P = N.Brawler.prototype;
  const J = N.JackTaylor;
  const config = Object.freeze({
    broxton: {label:'Broxton', name:'Enhanced Grapples', duration:12, color:'#c8874e', hint:'+20% grab damage · 12 s'},
    reina: {label:'Reina', name:'Virtual Sword Flurry', duration:0, color:'#528bff', hint:'3 guard- and armor-piercing strikes'},
    nova: {label:'Nova', name:'Momentum Boost', duration:12, color:'#b46af4', hint:'Combo streak increases combo damage · 12 s'},
    orion: {label:'Orion', name:'Chain Current', duration:10, color:'#54ebff', hint:'Electrified finishers, aerials and grabs · 10 s'},
    forest: {label:'Forest', name:"Hunter’s Instinct", duration:5, color:'#9cbd5d', hint:'Scan for hidden pickups · 5 s'},
    nightshade: {label:'Nightshade', name:'Phantom Shift', duration:10, color:'#eac36c', hint:'+20% movement speed and timed rear dodge · 10 s'},
    niko: {label:'Niko', name:'Counter Focus', duration:15, color:'#ff515d', hint:'Longer counter window · 15 s'}
  });
  const ids = Object.keys(config);
  const grabMoves = new Set(['shock','suplex','knife','vault','bolts','heel']);
  const airMoves = new Set(['airSword','dropkick','dive']);
  const flurryFrames = [6,13,20];
  const attackEvents = new WeakMap();
  const momentumByStrike = new WeakMap();
  const comboWindow = 3;
  const cost = .75;
  const shiftCooldown = 3;
  const electricDuration = .8;

  function selected(g,id){
    if(!Object.hasOwn(config,id))return false;
    g.jackProtocolChoice=id;
    return true;
  }
  function state(g){
    const a=g.player?.jackProtocol;
    return a?.until>g.time && g.player.hp>0 ? a : null;
  }
  function is(g,id){return state(g)?.id===id;}
  function combo(g){
    const p=g.player;
    return p.hitComboUntil>g.time ? p.hitComboCount||0 : 0;
  }
  function addHit(g,action,event){
    if(action){
      let events=attackEvents.get(action);
      if(!events)attackEvents.set(action,events=new Set());
      // A new target on the same strike extends the live display without adding a strike.
      if(events.has(event)){
        if(combo(g))g.player.hitComboUntil=g.time+comboWindow;
        return;
      }
      events.add(event);
    }
    g.player.hitComboCount=combo(g)+1;
    g.player.hitComboUntil=g.time+comboWindow;
    g.hitComboSerial=(g.hitComboSerial||0)+1;
  }
  function receipt(a,o){
    if(a?.jack==='combo')return a.index;
    if(a?.jack==='protocolSword')return a.protocolStrike;
    if(a?.weapon248==='attack')return a.slice269??0;
    // Native multi-strike actions expose their phase or active contact frame.
    return o.comboStrike ?? o.damageEvent169 ?? a?.strike ?? a?.stage279 ??
      a?.stage257 ?? a?.hitAt ?? 0;
  }

  function activate(g){
    const p=g.player,id=g.jackProtocolChoice,d=config[id];
    if(!d||state(g)||!J.active(g))return false;
    const engaged=id==='broxton'||id==='nova'||id==='orion'||id==='niko';
    const holding=engaged&&p.hold&&!p.act&&!p.down&&!p.heldBy&&!p.stun&&!p.shock&&p.cd<=0;
    if(!J.ready(g)&&!holding)return false;
    const required=p.maxDefense*cost;
    if(p.defense+1e-8<required){
      g.fx(p.x,p.y-130,'75% ENERGY REQUIRED','#ffd990');
      return false;
    }
    g.cancelCharge();
    if(id==='reina'){
      J.begin(g,'protocolSword',33,{energyClass316:'SPECIAL',attackFamily:'weapon'});
      if(p.act?.jack!=='protocolSword')return false;
    }
    g.spendDefense(required);
    p.jackProtocol={id,until:g.time+(id==='reina'?33/60:d.duration)};
    g.fx(p.x,p.y-155,d.name.toUpperCase(),d.color);
    g.event('jackProtocol',{id,cost:required});
    if(id==='forest')scan(g);
    return true;
  }

  function mark(g,e,chain){
    if(!e||e.hp<=0)return;
    e.jackProtocolShock={until:g.time+electricDuration,chain};
  }
  function random(g){
    const base=g.weaponRun248?.random??Number(g.environment156?.seed);
    let seed=g.jackProtocolSeed??((base||0)^0x98e25b5d);
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
    g.jackProtocolSeed=seed>>>0||1;
    return g.jackProtocolSeed/2**32;
  }
  function enemyActive(g,e){
    return e.hp>0&&!e.dormant&&!e.entering&&!e.entry&&!e.fleeing&&!g.bossProtected(e);
  }
  function shockHit(g,e){
    if(e.hp<=0)return;
    const live=e.jackProtocolShock;
    const chain=live?.until>g.time?live.chain:{targets:new Set([e]),left:8};
    mark(g,e,chain);
    effect(g,'spark',e.x,e.y-72,37);
    if(random(g)<.20&&enemyActive(g,e)){
      if(e.down||e.flight||e.heldBy)e.jackShockStunPending=true;
      else electricalStun(g,e);
    }
  }
  function electricalStun(g,e){
    e.jackShockStunPending=false;
    e.stun=Math.max(e.stun,.68);
    e.stagger=Math.max(e.stagger,.78);
    g.event('jackProtocolStun',{enemy:e.id});
  }
  function spread(g){
    const height=e=>N.Plane304?.height(g,e)||0;
    for(const e of g.enemies){
      if(e.jackShockStunPending&&enemyActive(g,e)&&!e.down&&!e.flight&&!e.heldBy)electricalStun(g,e);
      const q=e.jackProtocolShock;
      if(!enemyActive(g,e)||!(q?.until>g.time)||!q.chain.left)continue;
      for(const v of g.enemies){
        if(!q.chain.left||q.chain.targets.has(v)||!enemyActive(g,v)||v.down||v.heldBy||
          v.flight||v.wakeInv||Math.abs(v.x-e.x)>37||Math.abs(v.y-e.y)>23||
          Math.abs(height(v)-height(e))>64)continue;
        q.chain.targets.add(v);
        const dir=Math.sign(v.x-e.x)||g.player.dir,hp=v.hp;
        g.damage(v,6,dir,true,{force:true,attacker:g.player,electric:true,jackProtocolSecondary:true});
        if(v.hp>=hp)continue;
        if(v.hp>0&&!v.down)g.knockDown(v,dir,1.35);
        q.chain.left--;
        mark(g,v,q.chain);
        g.effects.push({kind:'jackProtocolArc',x:e.x,y:e.y-height(e)-65,to:v.x,toY:v.y-height(v)-63,life:.22,zone:g.zone});
        g.event('jackProtocolChain',{from:e.id,to:v.id});
      }
    }
  }

  const caches=['money','money','healthPack','energyBattery','pipe','knife','chain'];
  function visit(g){
    const room=N.NightshadeAmmo256?.section(g)??g.zone;
    const key=[N.Weapons248.area(g),g.zone,room].join('|');
    if(g.jackCacheVisit?.key!==key){
      g.jackCacheVisit={key,serial:(g.jackCacheVisit?.serial||0)+1,generated:false,revealed:false};
    }
    return g.jackCacheVisit;
  }
  function scan(g){
    const q=visit(g),p=g.player;
    if(!q.generated){
      q.generated=true;
      if(random(g)<.8){
        const dir=Math.abs(g.bounds.max-p.x)>140?1:-1;
        q.x=N.clamp(p.x+dir*(86+Math.floor(random(g)*98)),g.bounds.min+24,g.bounds.max-24);
        q.y=N.clamp(p.y+34*(random(g)-.5),g.groundBounds.min,g.groundBounds.max);
        q.item=caches[Math.floor(random(g)*caches.length)];
      }
    }
    if(!q.item||q.revealed||Math.abs(q.x-p.x)>315)return;
    const id='hunter:'+String(g.weaponRun248?.id??0)+':'+q.key+':'+q.serial;
    const item=N.Weapons248.category(q.item)
      ?N.Weapons248.spawn(g,q.item,q.x,q.y,id)
      :N.MasterItems319?.create(g,q.item,q.x,q.y,id);
    if(!item)return;
    q.revealed=true;
    const name=N.MasterItems319?.resolve(item)?.name??q.item;
    g.effects.push({kind:'jackCacheReveal',x:q.x,y:q.y,text:name,life:2.6,zone:g.zone});
    g.event('jackCacheRevealed',{id,item:q.item});
  }

  function incoming(g,e){
    const p=g.player,a=e.act;
    if(!enemyActive(g,e)||!a||e.down||e.flight||e.heldBy||
      (p.x-e.x)*e.dir<-10||Math.abs(e.y-p.y)>30||
      Math.abs(e.x-p.x)>Math.min((a.reach||85)+37,155))return false;
    const threat=J.classify(e,a)||a.damage>0||/grab|clinch|charge|tackle/i.test(a.name||'');
    if(!threat||!Number.isFinite(a.hitAt)||a.hitAt>=3||a.cinematic||a.unblockableCinematic)return false;
    const remaining=a.hitAt-a.t;
    return remaining<=.36 && remaining>=-.11 && (!a.done||remaining>=-.08);
  }
  function shift(g){
    const p=g.player;
    if(!J.ready(g)||g.time<(p.jackShiftReady||0))return false;
    const due=N.Energy316.defensive(g,'dodge',25);
    if(p.defense<due)return false;
    const b=g.combatBounds??g.bounds;
    const choices=g.enemies.filter(e=>incoming(g,e)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    const v=choices.find(e=>(e.x-N.clamp(e.x-e.dir*51,b.min,b.max))*e.dir>=28);
    g.cancelCharge();
    g.spendDefense(due);
    p.jackShiftReady=g.time+shiftCooldown;
    const to=v?v.x-v.dir*51:N.clamp(p.x-p.dir*27,b.min,b.max);
    J.begin(g,'phantomShift',v?23:19,{shiftTarget:v,shiftTo:to,shiftLane:v?.y??p.y,shiftFacing:v?.dir??p.dir});
    return true;
  }
  function moveShift(g,p,a){
    const f=a.t*60,v=a.shiftTarget;
    if(f<2)return;
    const u=N.clamp((f-2)/(v?14:10),0,1);
    if(u<1&&(!a.lastTrail||g.time-a.lastTrail>=.035)){
      a.lastTrail=g.time;
      g.effects.push({kind:'jackShiftTrail',x:p.x,y:p.y,dir:p.dir,life:.24,total:.24,zone:g.zone});
    }
    if(!a.shiftReached){
      p.x=N.clamp(a.fromX+(a.shiftTo-a.fromX)*u,g.combatBounds.min,g.combatBounds.max);
      p.y=a.lane+(a.shiftLane-a.lane)*u;
    }
    if(u<1||a.shiftReached)return;
    a.shiftReached=true;
    if(!v||!g.enemies.includes(v)||!enemyActive(g,v)||v.down||v.flight||v.heldBy||
      (v.x-p.x)*a.shiftFacing<20||Math.abs(v.y-p.y)>28)return;
    p.dir=Math.sign(v.x-p.x)||a.shiftFacing;
    a.dir=p.dir;
    v.act=null;
    v.turnLock=Math.max(v.turnLock,.72);
    v.stun=Math.max(v.stun,.58);
    v.stagger=Math.max(v.stagger,.78);
    v.cd=Math.max(v.cd,.68);
    v.jackBewilderUntil=g.time+.68;
    g.fx(v.x,v.y-145,'?',config.nightshade.color);
    g.event('jackPhantomSlip',{enemy:v.id});
  }

  function withShiftSpeed(g,run){
    const p=g.player;
    if(p.type!=='jack'||!is(g,'nightshade')||p.jackSpeedApplied)return run();
    const fields=['walkSpeed','runSpeed','airSpeed'];
    const original=fields.map(key=>p[key]);
    p.jackSpeedApplied=true;
    fields.forEach((key,n)=>{p[key]=original[n]*1.20;});
    try{return run();}
    finally{
      fields.forEach((key,n)=>{if(p[key]===original[n]*1.20)p[key]=original[n];});
      p.jackSpeedApplied=false;
    }
  }
  const command=P.command;
  P.command=function(key,i={}){
    if(this.player.type==='jack'){
      if(key==='unique')return activate(this);
      if(key==='dodge'&&is(this,'nightshade')&&!this.player.down&&!this.player.heldBy)return shift(this);
      if(key==='jump'||key==='attack'&&this.player.jump)return withShiftSpeed(this,()=>command.call(this,key,i));
    }
    return command.call(this,key,i);
  };
  const advance=P.advanceHeroAction;
  P.advanceHeroAction=function(p,a,dt){
    const result=advance.call(this,p,a,dt);
    if(p!==this.player||p.act!==a)return result;
    if(a.jack==='phantomShift')moveShift(this,p,a);
    if(a.jack==='protocolSword'){
      for(const [index,frame] of flurryFrames.entries())J.once(a,frame,()=>{
        a.protocolStrike=index;
        a.hits.clear();
        for(const e of J.candidates(this,a,index===2?133:124,32)){
          e.inv=0;
          this.damage(e,[13,15,22][index],a.dir,index===2,
            {attacker:p,force:true,weaponArmor249:true,jackProtocolPierce:true,comboStrike:index});
        }
        effect(this,'slash',p.x+a.dir*55,p.y-83,52);
        this.event('sword');
      });
    }
    return result;
  };
  function effect(g,name,x,y,radius){
    g.effects.push({kind:'jackProtocolEffect',name,x,y,radius,life:.26,total:.26,zone:g.zone});
  }
  function momentum(g,a,strike){
    let strikes=momentumByStrike.get(a);
    if(!strikes)momentumByStrike.set(a,strikes=new Map());
    if(!strikes.has(strike))strikes.set(strike,1+Math.min(.35,combo(g)*.035));
    return strikes.get(strike);
  }

  // One contact receipt per strike. Misses, blocked hits, status ticks and scenery leave the combo alone.
  const damage=P.damage;
  P.damage=function(e,amount,dir,knock,o={}){
    const p=this.player;
    const source=o.attacker??this.damageSource135;
    const hero=e!==p&&this.enemies.includes(e)&&(source===p||source===this.gunner125&&!!source||o.gunner125||o.gunner126);
    const a=o.action169??p.act;
    const secondary=o.jackProtocolSecondary||o.jackDeferredSettlement||o.statusTick257||o.poison177||o.burnTick205;
    const hp=e.hp, deferred=e.deferredDamage97||0;
    const protocol=hero&&!secondary&&p.type==='jack'?state(this)?.id:null;
    const grab=grabMoves.has(a?.jack)&&a.victim===e&&o.grab===true;
    const trueCombo=a?.jack==='combo'||a?.jack==='shock';
    const pairEnd=grab&&(J.pairs[a.jack].impacts.at(-1)[0]===o.damageEvent169);
    const electrical=protocol==='orion'&&(pairEnd||airMoves.has(a?.jack)||a?.jack==='combo'&&a.index===3);
    if(protocol==='broxton'&&grab)amount*=1.20;
    if(protocol==='nova'&&trueCombo)amount*=momentum(this,a,receipt(a,o));
    if(protocol==='orion'){
      amount=amount*1.025+(electrical?5:0);
      if(electrical)o={...o,electric:true};
    }
    const result=damage.call(this,e,amount,dir,knock,o);
    const connected=e.hp<hp||(e.deferredDamage97||0)>deferred;
    if(hero&&!secondary&&connected&&!o.blockedBolt169&&!o.blocked316){
      addHit(this,a,receipt(a,o));
      if(electrical)shockHit(this,e);
    }
    return result;
  };
  const hit=P.hitPlayerAttack;
  P.hitPlayerAttack=function(a,...args){
    const serial=this.hitComboSerial;
    const hp=this.enemies.map(e=>[e,e.hp,e.blockFlash]);
    const result=hit.call(this,a,...args);
    if(serial===this.hitComboSerial&&hp.some(([e,before,block])=>e.hp<before&&e.blockFlash<=block))addHit(this,a,receipt(a,{}));
    return result;
  };
  const tick=P.tick;
  P.tick=function(dt,i={}){
    const p=this.player;
    const clock=this.time;
    const result=withShiftSpeed(this,()=>tick.call(this,dt,i));
    if(this.time===clock)return result;
    if(p.hitComboUntil<=this.time){p.hitComboCount=0;p.hitComboUntil=0;}
    if(p.hp<=0){p.hitComboCount=0;p.hitComboUntil=0;p.jackProtocol=null;}
    if(p.jackProtocol&&(p.jackProtocol.until<=this.time||
      p.jackProtocol.id==='reina'&&p.act?.jack!=='protocolSword'))p.jackProtocol=null;
    if(p.type==='jack'&&this.playing&&!this.transition){
      visit(this);
      if(is(this,'forest'))scan(this);
      spread(this);
    }
    return result;
  };
  N.JackProtocols={config,ids,cost,selected,state,is,combo,counterFrames:g=>N.Counter248?.windowFrames(g)??(is(g,'niko')?18:11)};
})(globalThis);
