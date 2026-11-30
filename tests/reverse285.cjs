'use strict';const A=require('assert/strict'),{load}=require('../tools/qa242/runtime.cjs');let n=0;const ok=(x,m)=>{n++;A.ok(x,m)};const {N}=load(285),C=N.ReverseDDT285.config;for(const fps of[30,60,120])for(const dir of[-1,1]){const g0=new N.Brawler(),rows=N.Practice278.options(g0).filter(q=>q.available);for(const row of rows){const g=new N.Brawler();g.selectHero('niko');N.Practice282.setup(g,{id:row.id});g.ai=g.tryGrab=()=>{};const p=g.player,v=g.enemies[0];Object.assign(p,{x:400,y:480,prevX:400,prevY:480,dir,cd:0,inv:0});Object.assign(v,{x:400+dir*45,y:480,dir,hp:Math.min(50,v.maxHp*.2),inv:0,wakeInv:0,grabImmune:0,cd:0,activeAt:0});g.bossProtected=()=>false;g.grabRandom198={next:()=>.99};ok(g.acquireGrab(v,true),'rear grab '+row.id);p.act=null;p.cd=0;ok(g.command('attack',dir>0?{left:true}:{right:true})&&p.act?.kind185==='reverse','native rear away '+row.id);const a=p.act,hp=v.hp;g.nikoRandom185={next:()=>.99};const phases=new Set();let landedX,rollX,plantedX;for(let i=0;i<Math.ceil(C.frames/60*fps)+5;i++){g.tick(1/fps,{});if(p.act===a){const s=N.ReverseDDT285.sample(a);phases.add(s.stage);if(s.grounded){landedX??=v.x;ok(v.x===landedX,'roll never drags the grounded opponent');}if(s.frame>=C.rollStart&&s.frame<C.feetPlant){rollX??=p.x;ok((p.x-rollX)*dir<=1e-6,'roll retreats opposite the grab direction');}if(s.frame>=C.feetPlant){plantedX??=p.x;ok(p.x===plantedX,'both feet remain planted while rising');}ok(p.y===480&&v.y===480,'shared lane');ok(Number.isFinite(v.x)&&Number.isFinite(p.x),'finite position');ok(!v.act&&!v.flight,'one pair motion owner');ok(N.Niko283.ownsVisual(v),'generic rotation excluded');ok(v.reverse285.head.x===p.reverse285.head.x&&v.reverse285.head.y===p.reverse285.head.y,'same head anchor');if(s.phase==='Pause')ok(s.drop===0&&!s.grounded&&s.rebound===0,'hold before drop');if(s.phase==='Slight rebound'&&s.frame<C.reboundEnd)ok(s.rebound>0&&p.grappleZ===0,'only the opponent rebounds');if(s.frame<C.impact-1e-6)ok(v.hp===hp,'no premature damage');else{ok(v.down>0&&v.landed,'grounded on impact');ok(v.dir===-dir,'away fall direction');}}}ok((plantedX-rollX)*dir<0,'backward roll moves away');ok(phases.size===C.stages.length,'all phases '+row.id);ok(!p.act&&!p.hold&&!v.heldBy&&!v.forestLock125&&!v.grappleSession119?.active,'clean native release');ok(g.events.filter(e=>e.type==='reverseDDT285').length===1,'one landing event');ok(Math.abs(v.hp-Math.max(0,hp-15))<1e-6,'one 15 damage contact without neck chop '+row.id+' '+v.hp+' '+hp);}}
{const g=new N.Brawler();g.selectHero('niko');N.Practice282.setup(g,{id:'thug'});const p=g.player,v=g.enemies[0];v.x=p.x+40;v.y=p.y;v.inv=v.grabImmune=0;g.acquireGrab(v,true);p.act=null;p.cd=0;g.command('attack',{left:true});ok(p.act?.kind185==='reverse','actual rear away input selects reverse');}
for(const type of['thug','enforcer','bouncer','boss']){const e=N.actor(type,0,480),g=new N.Brawler();g.enemies=[e];e.hp=1;e.maxHp=100;g.bossProtected=()=>false;g.nikoRandom185={next:()=>.1};ok(N.Niko185.rolls(g,e,[['concussion',.8]]).length===1,'eligible high concussion '+type);g.nikoRandom185={next:()=>.9};ok(N.Niko185.rolls(g,e,[['concussion',.8]]).length===0,'chance not guaranteed '+type);}
for(const at of [2,35,98,124]){const g=new N.Brawler();g.selectHero('niko');N.Practice282.setup(g,{id:'thug'});g.ai=g.tryGrab=()=>{};const p=g.player,v=g.enemies[0];v.x=p.x+40;v.y=p.y;v.inv=v.grabImmune=0;g.acquireGrab(v,true);p.act=null;p.cd=0;N.Niko185.beginPair(g,'reverse',v);for(let i=0;i<at;i++)g.tick(1/60,{});g.damage(p,5,-1,false,{stageHazard:true,force:true});g.tick(1/60,{});ok(!p.act&&!p.hold&&!v.forestLock125&&!v.heldBy&&!v.pairVisual,'hazard interruption releases ownership at '+at);}
for(const dir of [-1,1]){
  const g=new N.Brawler();
  g.selectHero('niko');
  N.Practice282.setup(g,{id:'thug'});
  g.ai=g.tryGrab=()=>{};
  const p=g.player,v=g.enemies[0];
  p.dir=v.dir=dir;
  p.x=dir>0?g.bounds.min+25:g.bounds.max-25;
  v.x=p.x+dir*45;
  v.y=p.y;
  v.inv=v.grabImmune=0;
  ok(g.acquireGrab(v,true),'rear grab beside wall');
  p.act=null;
  p.cd=0;
  ok(g.command('attack',dir>0?{left:true}:{right:true}),'rear-away beside wall');
  let landing;
  for(let frame=0;frame<C.frames+2;frame++){
    g.tick(1/60,{});
    ok(p.x>=g.bounds.min&&p.x<=g.bounds.max,'roll remains inside the arena');
    if(p.reverse285?.grounded){
      landing??=v.x;
      ok(v.x===landing,'opponent stays planted when wall clips the roll');
    }
  }
  ok(!p.act&&!v.forestLock125,'normal recovery at arena edge');
}
console.log('PASS285',n,'all native practice enemies, both directions, 30/60/120Hz, shared head, floor, once-only impact and cleanup');
