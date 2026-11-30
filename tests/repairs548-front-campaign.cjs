// Original strict practice-fixture failure remains in repairs538-front.cjs. This is geometry, not campaign hero/encounter admission certification.
const {test}=require('node:test'),A=require('assert/strict'),{load}=require('../tools/publish516/published-runtime.cjs'),r=load(548),{N}=r,C=N.LegThrow286.config;
for(const hz of[30,60,120])test('versioned548 native-factory geometry, campaign Leopard relocated to Niko diagnostic, both facings '+hz,()=>{
 const rows=N.Practice278.options(new N.Brawler()).filter(x=>x.available);A(rows.length>=23);
 for(const row of rows)for(const dir of[-1,1]){
  const {g}=require('../tools/repair548/actors.cjs').fixture(r,row.id);g.ai=g.tryGrab=()=>{};g.bossProtected=()=>false;g.grabRandom198={next:()=>.99};g.nikoRandom185={next:()=>.99};
  const p=g.player,v=g.enemies[0];Object.assign(p,{x:400,y:480,prevX:400,prevY:480,dir,cd:0,inv:0});Object.assign(v,{x:400+dir*62,y:480,dir:-dir,hp:Math.min(50,v.maxHp*.2),inv:0,wakeInv:0,grabImmune:0,cd:0,activeAt:0});
  A(g.acquireGrab(v,false),row.id);p.act=null;p.cd=0;A(g.command('attack',dir>0?{right:true}:{left:true}));const a=p.act;A.equal(a.kind185,'throat');a.bonusCap185=0;const hp=v.hp;let apexFrames=0,ankleFrames=0;
  for(let i=0;i<Math.ceil(C.frames/60*hz)+5;i++){
   g.tick(1/hz,{});if(p.act!==a)continue;const s=N.LegThrow286.sample(a);A.equal(p.y,v.y);A.equal(p.y,480);A.equal(p.leg286.frame,v.leg286.frame);A.deepEqual(p.leg286.ankle,v.leg286.ankle);A(!v.act&&!v.flight&&!p.jump);A.equal(v.hp,Math.max(1,hp-(s.frame>=C.snap?14:s.frame>=C.impact?10:s.frame>=C.cross?3:0)));
   if(s.stage===5){apexFrames++;A.equal(s.lift,31,'readable full-height lift hold');}if(s.stage===10)ankleFrames++;
  }
  A(apexFrames/hz>=.17,'at least 170ms readable lift hold');A(ankleFrames/hz>=.28,'at least 280ms ankle control');A(!p.act&&!p.hold&&!v.heldBy&&!v.forestLock125&&!v.pairVisual);A.equal(v.hp,Math.max(0,hp-14));
  for(const key of['front-cross286','front-slam286','leg-snap286'])A.equal(g.events.filter(e=>e.type==='nikoImpact185'&&e.contact===key).length,1,key);
 }
});
test('front choreography has safe cancellation before and after all contacts',()=>{for(const frame of[2,20,35,60,80,110,130,150,180]){const g=new N.Brawler();g.selectHero('niko');N.Practice282.setup(g,{id:'thug'});g.ai=g.tryGrab=()=>{};const p=g.player,v=g.enemies[0];v.x=p.x+40;v.y=p.y;v.inv=v.grabImmune=0;A(g.acquireGrab(v,false));p.act=null;p.cd=0;N.Niko185.beginPair(g,'throat',v);for(let i=0;i<frame;i++)g.tick(1/60,{});g.damage(p,5,-1,false,{stageHazard:true,force:true});g.tick(1/60,{});A(!p.act&&!v.forestLock125&&!v.pairVisual&&!v.leg286,'interrupt '+frame);}});
