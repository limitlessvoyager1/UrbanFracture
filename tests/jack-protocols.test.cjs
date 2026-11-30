'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInContext}=require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
const Q=N.JackProtocols,F=1/60;
const close=(x,y)=>assert(Math.abs(x-y)<1e-6,`${x} should equal ${y}`);
function fixture(hero='jack'){
  const g=new N.Brawler();
  assert(g.selectHero(hero));
  Object.assign(g,{playing:true,locked:false,camera:0,props:[],pending:[],enemies:[],items:[],jackProtocolSeed:1});
  g.reinforce=g.ai=()=>{};
  const p=g.player;
  Object.assign(p,{x:425,y:470,dir:1,inv:0,wakeInv:0,cd:0,defense:100});
  return {g,p};
}
function step(g,n,input={}){
  for(let f=0;f<n;f++)g.tick(F,input);
}
function target(g,dx=65,kind='thug'){
  const p=g.player,e=N.actor(kind,p.x+dx,p.y);
  Object.assign(e,{hp:500,maxHp:500,dir:dx>=0?-1:1,cd:999,activeAt:0});
  g.enemies.push(e);
  return e;
}
function use(g,id,value=100){
  const p=g.player;
  p.defense=value;
  assert(Q.selected(g,id));
  assert(g.command('unique'));
}
function aim(g,e,t){
  g.directorStarting148=true;
  try{g.start(e,'hook',.62,t,{damage:20,reach:110});}
  finally{g.directorStarting148=false;}
  assert.equal(e.act?.name,'hook');
}

test('the chosen protocol costs exactly 75% of capacity, rejects a short meter and cannot reapply while active',()=>{
  assert.equal(new Set(Q.ids.map(id=>Q.config[id].color)).size,7);
  for(const id of Q.ids){
    const {g,p}=fixture(), e=target(g,400);
    assert.equal(g.command('unique'),false);
    Q.selected(g,id);
    p.maxDefense=160;p.defense=119;
    assert.equal(g.command('unique'),false);
    assert.equal(p.defense,119);
    assert.equal(g.command('unique'),false);
    p.defense=120;
    assert(g.command('unique'));
    assert.equal(p.defense,0);
    assert.equal(Q.state(g).id,id);
    assert.equal(g.command('unique'),false);
    assert.equal(p.hp,p.maxHp);
    const lifetime=id==='reina'?33/60:Q.config[id].duration;
    close(Q.state(g).until-g.time,lifetime);
    step(g,Math.round(lifetime*60)+2);
    assert(!Q.state(g));
    assert.equal(e.hp,500);
  }
});

test('Broxton boosts every contact of the grab combo and leaves normal attacks at base damage',()=>{
  function outcome(enabled,grab){
    const {g,p}=fixture(),e=target(g,grab?36:62);
    if(enabled)use(g,'broxton');
    if(grab)assert(g.acquireGrab(e,false));
    assert(g.command('attack'));
    step(g,110);
    assert(p.hp>0);
    return 500-e.hp;
  }
  close(outcome(true,true),outcome(false,true)*1.20);
  close(outcome(true,false),outcome(false,false));
});

test('Reina lands three sword contacts against a guarding heavy and knocks it down on the third',()=>{
  const {g,p}=fixture(),e=target(g,75,'enforcer'),behind=target(g,-70);
  e.guarding=3;
  use(g,'reina');
  step(g,17);
  assert.equal(Q.combo(g),2);
  assert.equal(e.down,0);
  step(g,6);
  assert.equal(Q.combo(g),3);
  assert(e.hp<=450);
  assert(e.down>0);
  assert.equal(behind.hp,500);
  assert.equal(p.heldWeapon248,null);
});

test('combo counts a connected attack once, supports the whole roster, and resets after three seconds idle',()=>{
  for(const id of Object.keys(N.HEROES)){
    const {g,p}=fixture(id),a=target(g,52),b=target(g,63),action={hitAt:.12};
    assert(g.damage(a,5,1,false,{attacker:p,action169:action}));
    assert(g.damage(b,5,1,false,{attacker:p,action169:action}));
    assert.equal(Q.combo(g),1,id);
    step(g,90);
    assert(g.damage(b,5,1,false,{attacker:p}));
    assert.equal(Q.combo(g),2,id);
    step(g,178);
    assert.equal(Q.combo(g),2,id);
    step(g,3);
    assert.equal(Q.combo(g),0,id);
    assert.equal(p.hitComboCount,0);
  }
});

test('Nova increases the damage of normal and grab combos in proportion to the combo counter',()=>{
  for(const grabbing of [false,true]){
    const {g,p}=fixture(),old=target(g,-450),e=target(g,grabbing?36:62);
    for(let i=0;i<5;i++)g.damage(old,1,1,false,{attacker:p,force:true});
    assert.equal(Q.combo(g),5);
    use(g,'nova');
    if(grabbing)assert(g.acquireGrab(e,false));
    assert(g.command('attack'));
    step(g,grabbing?23:9);
    close(500-e.hp,(grabbing?3:6)*1.175);
    assert.equal(Q.combo(g),6);
  }
});

test('Orion adds the base boost to all attacks, electrifies enders, and chains a knockdown once per target',()=>{
  const {g,p}=fixture(),e=target(g,65),near=target(g,94),far=target(g,375);
  use(g,'orion');
  assert(g.command('attack'));
  step(g,17);
  close(500-e.hp,6*1.025);
  assert(!e.jackProtocolShock);
  // Give the finisher an isolated valid contact. The adjacent enemy is behind its victim.
  near.x=p.x+141;near.y=e.y;
  e.x=p.x+103;
  p.jackCombo={index:3,until:g.time+10};
  assert(g.command('attack'));
  step(g,13);
  assert(e.jackProtocolShock?.until>g.time);
  assert(near.hp<500);
  assert(near.down>0);
  assert(g.events.some(x=>x.type==='jackProtocolChain'&&x.to===near.id));
  assert.equal(far.hp,500);
  const damage=near.hp;
  step(g,25);
  assert.equal(near.hp,damage);
});

test('Forest reveals a real collectible once and retains it after the glasses overlay expires',()=>{
  const {g,p}=fixture();
  target(g,400);
  assert.equal(g.items.length,0);
  assert.equal(N.Weapons248.drops(g).length,0);
  use(g,'forest');
  const item=g.items[0]??N.Weapons248.drops(g)[0];
  assert(item);
  step(g,305);
  assert(!Q.is(g,'forest'));
  assert((g.items.includes(item)||N.Weapons248.drops(g).includes(item))&&!item.gone);
  use(g,'forest');
  assert.equal(g.events.filter(e=>e.type==='jackCacheRevealed').length,1);
  if(g.items.includes(item)){
    p.x=item.x;p.y=item.y;
    assert(N.MasterItems319.collect(g,item));
  }else{
    p.x=item.x;p.y=item.y;
    assert(g.command('pickup'));
    step(g,27);
    assert.equal(p.heldWeapon248?.id,item.id);
  }
});

test('Nightshade speeds up walking and a correctly timed dodge reaches the attacker’s rear',()=>{
  {
    function distance(enabled){
      const {g,p}=fixture();
      target(g,400);
      const x=p.x;
      if(enabled)use(g,'nightshade');
      step(g,20,{right:true});
      return p.x-x;
    }
    close(distance(true),distance(false)*1.20);
  }
  for(const dir of [-1,1]){
    const {g,p}=fixture(),e=target(g,73*dir);
    p.dir=dir;
    use(g,'nightshade');
    aim(g,e,.36);
    const at=g.time;
    assert(g.command('dodge'));
    close(p.jackShiftReady-at,3);
    assert.equal(p.act.jack,'phantomShift');
    step(g,24);
    assert((p.x-e.x)*dir>25);
    assert(e.jackBewilderUntil>g.time&&e.stun>0);
    assert.equal(g.command('dodge'),false);
  }
});

test('Nightshade misses when no strike is timed and the dash is vulnerable to interruption',()=>{
  {
    const {g,p}=fixture(),e=target(g,58);
    use(g,'nightshade');
    assert(g.command('dodge'));
    step(g,23);
    assert(p.x<e.x);
    assert(!e.jackBewilderUntil);
  }
  {
    const {g,p}=fixture(),e=target(g,67);
    use(g,'nightshade');
    aim(g,e,.27);
    assert(g.command('dodge'));
    step(g,5);
    assert(g.damage(p,15,-1,false,{attacker:e}));
    assert(p.hp<p.maxHp);
    assert.notEqual(p.act?.jack,'phantomShift');
    assert(!e.jackBewilderUntil);
  }
});

test('Niko doubles the counter window and admits a strike that lands after the base window',()=>{
  for(const protocol of [null,'niko']){
    const {g,p}=fixture(),e=target(g,72);
    if(protocol){use(g,protocol);p.defense=100;}
    aim(g,e,.247);
    assert(g.command('counter'));
    close(p.jackCounter.until-g.time,protocol?18/60:9/60);
    step(g,17);
    assert.equal(p.act?.jack==='arm',!!protocol);
  }
});

test('character selection requires a protocol and controller confirmation selects one without starting gameplay',()=>{
  const {g}=fixture();
  const body=new Element('body');
  const label=new Element('label');
  context.document={body,createElement:tag=>new Element(tag),querySelector:sel=>sel==='#heroChoice'?label:null};
  runInContext(readFileSync(join(__dirname,'../dist/jack-protocols-view.js'),'utf8'),context);
  const view=context.JackProtocolView;
  let backs=0;
  view.choose(g,'jack',()=>{backs++;});
  assert(view.opened());
  assert.equal(view.requireChoice(g),false);
  assert(view.pad({held:{down:true},pressed:[]}));
  assert(view.pad({held:{},pressed:['jump']}));
  assert.equal(g.jackProtocolChoice,'reina');
  assert.equal(view.requireChoice(g),true);
  assert.match(label.textContent,/Virtual Sword Flurry/);
  const {Reader}=require('../dist/gamepad.js');
  const reader=new Reader();
  const sample=(indices,axes=[0,0])=>reader.sample([{
    id:'DualSense Wireless Controller',index:0,mapping:'standard',connected:true,axes,
    buttons:Array.from({length:17},(_,i)=>({pressed:indices.includes(i),value:Number(indices.includes(i))}))
  }]);
  view.choose(g,'jack',()=>{backs++;});
  g.playing=false;
  assert(view.pad(sample([0],[1,0]),true));
  assert(view.opened(),'Cross in the roster frame cannot accept the default');
  assert(view.pad(sample([],[1,0])));
  assert(view.pad(sample([0],[1,0])));
  assert.equal(g.jackProtocolChoice,'broxton','Held roster direction cannot advance the picker');
  assert(!g.playing);
  g.playing=true;
  g.player.defense=100;
  assert(sample([7]).pressed.includes('unique'));
  assert(g.command('unique'));
  assert.equal(Q.state(g).id,'broxton');
  assert.equal(g.player.defense,25);

  view.choose(g,'jack',()=>{backs++;});
  view.pad({held:{},pressed:['dodge']});
  assert.equal(backs,1);
});
test('the combo HUD draws a confirmed strike beneath energy and removes it after three seconds',()=>{
  const {g,p}=fixture('reina'),enemy=target(g);
  runInContext(readFileSync(join(__dirname,'../dist/jack-protocols-view.js'),'utf8'),context);
  const labels=[];
  const canvas={save(){},restore(){},fillText(...args){labels.push(args);}};
  context.JackProtocolView.hud(canvas,g);
  assert.deepEqual(labels,[]);
  assert(g.damage(enemy,6,1,false,{attacker:p}));
  context.JackProtocolView.hud(canvas,g);
  assert.deepEqual(labels,[['COMBO ×1',73,74]]);
  labels.length=0;
  step(g,181);
  context.JackProtocolView.hud(canvas,g);
  assert.deepEqual(labels,[]);
});

function Element(tag){
  Object.assign(this,{tag,children:[],style:{setProperty(){}},addEventListener(){},setAttribute(){}});
  this.append=(...v)=>this.children.push(...v);
  this.focus=()=>this.onfocus?.();
  this.click=()=>this.onclick?.();
}

test('Orion charges aerials and completed grabs, with a seeded 20% stun rate',t=>{
  const {g,p}=fixture(),e=target(g,36);
  use(g,'orion');
  const life={jack:'airSword'};
  const before=e.hp;
  assert(g.damage(e,11,1,false,{attacker:p,action169:life}));
  close(before-e.hp,11*1.025+5);
  assert(e.jackProtocolShock);
  assert(e.stun>=.68);
  let count=0;
  g.jackProtocolSeed=0xbccd42;
  for(let i=0;i<1000;i++){
    e.hp=500;e.inv=0;e.stun=0;e.stagger=0;
    g.damage(e,8,1,false,{attacker:p,action169:{jack:'airSword'}});
    if(e.stun>=.68)count++;
  }
  t.diagnostic(count+' electrical stuns in 1,000 eligible impacts');
  assert(Math.abs(count/1000-.20)<.04);
  {
    const {g,p}=fixture(),victim=target(g,38);
    use(g,'orion');
    assert(g.acquireGrab(victim,false));
    assert(g.command('attack',{left:true}));
    step(g,36);
    assert(victim.jackProtocolShock);
    close(500-victim.hp,23*1.025+5);
  }
});

test('Forest allows empty areas and rolls a fresh cache after visiting another area',()=>{
  const {g}=fixture();
  target(g,400);
  g.jackProtocolSeed=13824;
  use(g,'forest');
  const first=g.jackCacheVisit;
  assert(first.generated);
  assert(!first.item);
  step(g,302);
  g.zone=1;
  g.jackProtocolSeed=1;
  use(g,'forest');
  const another=g.jackCacheVisit;
  assert(another!==first&&another.item&&another.revealed);
});
