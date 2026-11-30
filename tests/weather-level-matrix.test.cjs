'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const {N,context}=require('./enemy-rework-runtime.cjs')();
for(const file of ['environment217.js','environment218.js','environment-view156.js']){
 vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),context,{filename:file});
}
const E=context.UrbanEnvironment156,V=context.Environment218,renderer=context.UrbanEnvironmentView156;
const owners=['Docks231','Highway234','Industrial317','Airport309','Hospital314','Stadium237',
 'Hydro243','Prison224','Feds316','PrivateAirstrip','ForestRoad','SyndicateBase','MtValor','WrestlingArena'];

function weatherCanvas(){
 const actions=[];
 const methods={
  save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},ellipse(){},
  fillRect(){actions.push('rect');},stroke(){actions.push('stroke');},fill(){actions.push('fill');},
  createRadialGradient(){return {addColorStop(){}};}
 };
 return {canvas:methods,actions};
}

test('Registered campaign sections share outdoor and indoor weather behavior',()=>{
 const summary={outdoor:0,indoor:0},sections=new Set();
 for(const name of owners){
  const owner=N[name];
  for(const [index,level] of Object.entries(owner.levels)){
   const game=new N.Brawler();
   game.selectHero('reina');
   owner.start(game,Array.isArray(owner.levels)?Number(index):index);
   const connection=name==='Highway234'&&level.id==='highway-hydro';
   const expected=connection?N.Hydro243.levels[0]:level;
   assert.equal(game.zoneDefinition.id,expected.id,name);
   const profile=E.scene(game);
   assert.equal(profile.outdoor,expected.outdoor,expected.id);
   sections.add(expected.id);
   summary[profile.outdoor?'outdoor':'indoor']++;
   const env=game.environment156;
   env.setOverride({hour:19,weather:'heavyRain',windMph:45,windDegrees:270,
    temperatureF:50,iceCover:0,puddleCover:.7,testLightningAt:-.15,clockPaused:true});
   const weather=env.effective();
   assert.equal(weather.weatherName,'Heavy Rain',expected.id);
   assert.equal(weather.hour,19,expected.id);
   const debris=V.windDebris(game,profile,weather);
   if(!profile.outdoor||profile.windExposure===0)assert.equal(debris.length,0,expected.id);
   else assert(debris.length>0,expected.id);
   const movement=V.locomotion(game,{hp:100,x:game.player.x,y:game.player.y},2,0,1/60);
   if(!profile.outdoor||profile.windExposure===0)assert.equal(movement,null,expected.id);
   else if(45*(profile.windExposure??1)>9)assert(movement.x>2,expected.id);
   const {canvas,actions}=weatherCanvas();
   renderer.beginFrame(game);renderer.worldLight(canvas,game);
   assert.equal(actions.includes('rect'),profile.outdoor,expected.id);
   actions.length=0;
   renderer.precipitation(canvas,game,profile,weather,'back');
   assert.equal(actions.includes('stroke'),profile.outdoor,expected.id);
   if(!profile.outdoor)assert.equal([...V.surfacePatches(game,profile,weather,0,960)].length,0,expected.id);
  }
 }
 assert.ok(summary.outdoor>=35&&summary.indoor>=45);
 console.log(JSON.stringify({weatherMatrix:summary,sectionEntries:summary.outdoor+summary.indoor,uniqueSections:sections.size}));
});

test('Private Airstrip hangar round trip preserves outdoor weather and surface history',()=>{
 const A=N.PrivateAirstrip,game=new N.Brawler();
 game.selectHero('reina');
 assert(A.start(game,'apron'));
 game.ai=()=>{};
 game.tryGrab=()=>false;
 game.enemies=[];game.pending=[];game.zoneClear=true;
 const env=game.environment156;
 env.setOverride({weather:'iceStorm',temperatureF:29,hour:8,clockPaused:true,intensity:1});
 env.advance(60);
 const before=env.effective().iceCover;
 assert(before>.2);
 env.setOverride({weather:'clear'});
 function stepRoom(to){
  const q=A.portals(game).find(entry=>entry.to===to);
  assert(q?.open);
  game.camera=N.clamp(q.x-395,0,game.zoneDefinition.end-960);
  Object.assign(game.player,{x:q.x,prevX:q.x,y:q.direction==='up'?464:478,inv:20});
  game.tick(1/60,{});
  for(let i=0;i<52;i++)game.tick(1/60,{[q.direction]:true});
  assert.equal(A.level(game).key,to);
  assert.equal(game.transition,null);
  assert.equal(game.environment156,env);
  assert.equal(env.effective().iceCover,before);
 }
 stepRoom('hangar');
 assert.equal(E.scene(game).outdoor,false);
 stepRoom('apron');
 assert.equal(E.scene(game).outdoor,true);
});

test('Forest Road pins puddles and ice to the same authored patches and preserves cover under clear skies',()=>{
 for(const d of Object.values(N.ForestRoad.levels)){
  const game=new N.Brawler();
  assert(N.ForestRoad.start(game,d.key));
  const env=game.environment156,profile=E.scene(game);
  const [patch]=d.surfaces;
  const at=(weather,temperatureF)=>env.setOverride({weather,temperatureF,hour:12,intensity:1,clockPaused:true});
  at('heavyRain',53);env.advance(135);
  assert(env.effective().puddleCover>.3,d.key);
  const projected=[...V.surfacePatches(game,profile,env.effective(),patch.x,patch.x)];
  assert(projected.some(p=>p===patch),d.key);
  assert(V.onSurface(game,profile,env.effective(),patch.x,patch.y,env.effective().puddleCover),d.key);
  at('iceStorm',29);env.advance(240);
  const ice=env.effective().iceCover;
  assert(ice>.2,d.key);
  const motion=actors=>actors.map(actor=>V.locomotion(game,actor,3,0,1/60,patch.x,patch.y));
  const rival=N.Adaptive222.spawnEnemy(game,'thug',patch.y,patch.x);
  const [player,enemy]=motion([game.player,rival]);
  assert(player.x>0&&player.x<3,d.key);
  assert.equal(player.x,enemy.x,d.key);
  at('clear',29);env.advance(45);
  assert.equal(env.effective().iceCover,ice,d.key);
  at('heavySnow',27);env.advance(75);
  const snow=env.effective().snowCover;
  assert(snow>0,d.key);
  at('clear',29);env.advance(30);
  assert.equal(env.effective().snowCover,snow,d.key);
  at('clear',47);env.advance(45);
  assert(env.effective().iceCover<ice,d.key);
  assert(env.effective().snowCover<snow,d.key);
  assert(env.effective().puddleCover>0,d.key);
 }
});

test('Forest weather artwork shares the global sky and directional wind renderer',()=>{
 for(const file of ['scenery230.js','forest-road-view.js']){
  vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),context,{filename:file});
 }
 const scenery=context.Scenery230;
 for(const d of Object.values(N.ForestRoad.levels)){
  const recipe=scenery.recipe('assets/forest-road/'+d.key);
  assert(recipe.clipSky,d.key);
  if(d.key==='lake-bridge')assert(!recipe.vegetation);
  else {
   assert(recipe.windZones.length,d.key);
   assert(recipe.vegetation&&recipe.branches,d.key);
  }
  for(const [x,y,w,h] of recipe.windZones)assert(x>=0&&y>=0&&x+w<=1&&y+h<=1,d.key);
  const foliage={kind:'foliage',x:12,bottom:100,w:40,h:88,phase:.1};
  const movement=windDegrees=>scenery.displacement(foliage,{windMph:40,windDegrees,elapsed:3},45);
  assert(movement(270).x>0,d.key);
  assert.equal(movement(270).x,-movement(90).x,d.key);
 }
 const view=scenery.recipe('assets/forest-road/overlook');
 assert(view.skyLimit>=.5,'the panoramic viewport retains enough sky for weather and time of day');
});
