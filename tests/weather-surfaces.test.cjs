'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');

function install(context){
 for(const name of ['environment217','environment218']) vm.runInContext(readFileSync(`dist/${name}.js`,'utf8'),context);
 return {E:context.UrbanEnvironment156,view:context.Environment218};
}
const context=vm.createContext({Math,performance});
vm.runInContext(readFileSync('dist/environment156.js','utf8'),context);
const {E,view}=install(context);
const clone=value=>JSON.parse(JSON.stringify(value));
const storm=(e,weather,temperatureF)=>e.setOverride({weather,temperatureF,intensity:1,hour:6,clockPaused:true});
const build=(weather,temp,seconds)=>{
 const e=new E.Environment('surface-fixture');
 storm(e,weather,temp);
 e.advance(seconds);
 return e;
};

test('Freezing precipitation is liquid in flight and restricted to its temperature range',()=>{
 for(const weather of ['freezingRain','iceStorm']) {
  const e=build(weather,29,12),state=e.effective();
  assert.equal(state.weather,weather);
  assert.equal(state.precipitationType,'freezingRain');
  assert.equal(state.snow,0);
  assert.equal(state.rain,state.freezingRain);
  assert(state.iceCover>0);
  e.setOverride({temperatureF:32});
  assert.equal(e.effective().freezingRain,0);
  assert.equal(e.effective().weather,weather==='iceStorm'?'heavyRain':'lightRain');
  e.setOverride({temperatureF:20});
  assert.equal(e.effective().freezingRain,0);
  assert(e.effective().snow>0);
 }
 assert(build('iceStorm',29,55).effective().iceCover>build('freezingRain',29,55).effective().iceCover);
});

test('The natural scheduler admits freezing-rain episodes only in the eligible temperature range',()=>{
 const states=[22,29,36].map(temp=>{
  const e=new E.Environment('eligible',{minWeatherSeconds:3,maxWeatherSeconds:3,
   transitions:{overcast:{freezingRain:1},freezingRain:{iceStorm:1}}},
   {hour:6,weather:'overcast',wetness:0,intensity:1,rng:812});
  e.temperatureAt229=()=>temp;
  e.seek(0);
  return e.next;
 });
 assert.deepEqual(states,['overcast','freezingRain','overcast']);
});

test('Ice and snow persist under clearing skies and gradually melt above freezing',()=>{
 const e=build('iceStorm',29,95),snow=build('heavySnow',25,95);
 const ice=e.effective().iceCover,cover=snow.effective().snowCover;
 for(const v of [e,snow]){v.setOverride({weather:'clear',hour:8});v.advance(120);}
 assert.equal(e.effective().iceCover,ice);
 assert.equal(snow.effective().snowCover,cover);
 e.setOverride({temperatureF:40});
 e.advance(60);
 assert(e.effective().iceCover>0&&e.effective().iceCover<ice);
 assert(e.effective().puddleCover>0);
});

test('Sustained heavy rain fills pools, which drain or refreeze after the rain',()=>{
 const e=build('heavyRain',53,135),before=e.effective().puddleCover;
 assert(before>.3);
 assert.equal(build('lightRain',53,135).effective().puddleCover,0);
 e.setOverride({weather:'clear'});
 e.advance(30);
 assert(e.effective().puddleCover>0&&e.effective().puddleCover<before);
 const beforeFreeze=e.effective().puddleCover;
 e.setOverride({temperatureF:27});
 e.advance(100);
 assert(e.effective().iceCover>0);
 assert(e.effective().puddleCover<beforeFreeze);
});

test('Normal saves restore accumulated outdoor surfaces; debug weather only affects replay',()=>{
 const e=new E.Environment('natural-ice',{climateOffsetF:-19},
   {hour:12,weather:'iceStorm',wetness:0,intensity:1,rng:812});
 e.climateOffset229=29-e.effective().temperatureF;
 e.climateTarget229=e.climateOffset229;
 e.advance(60);
 assert(e.effective().iceCover>.1);
 const data=clone(e.save());
 const restored=E.Environment.load(data);
 assert.equal(restored.effective().iceCover,e.effective().iceCover);
 assert.equal(restored.effective().puddleCover,e.effective().puddleCover);
 restored.advance(80);e.advance(80);
 assert.deepEqual(clone(restored.save()),clone(e.save()));
 const before=e.effective().iceCover;
 e.setOverride({iceCover:.88,puddleCover:.55});
 assert.equal(e.effective().iceCover,.88);
 assert.equal(E.Environment.load(clone(e.reproduction()),{replay:true}).effective().iceCover,.88);
 assert.equal(E.Environment.load(clone(e.save())).effective().iceCover,before);
 delete data.surfaceConditions;
 data.config.initialWeights.splice(18);
 assert.doesNotThrow(()=>E.Environment.load(data));
});

test('World-space surface marks stay anchored as camera moves and are absent in shelter',()=>{
 const patches=[{x:420,y:480,rx:32,ry:6}];
 const p={outdoor:true,key:'wet-road',surfacePatches:patches};
 const g={camera:100,groundBounds:{min:450,max:510}};
 const state={iceCover:.5,puddleCover:.3,elapsed:15,seed:'test',rain:0};
 const calls=[];
 const canvas={save(){},restore(){},beginPath(){},ellipse(...args){calls.push(args);},fill(){},stroke(){},moveTo(){},lineTo(){}};
 view.drawSurface(canvas,g,p,state);
 assert(calls.some(([x,y])=>x===320&&y===480));
 calls.length=0;g.camera+=55;
 view.drawSurface(canvas,g,p,state);
 assert(calls.some(([x,y])=>x===265&&y===480));
 calls.length=0;
 view.drawSurface(canvas,g,{...p,outdoor:false},state);
 assert.equal(calls.length,0);
});

test('Native player and enemy movement can slip on visible ice and stop drifting during attacks',()=>{
 const fixture=require('./orion228-fixture.cjs');
 const {E}=install(fixture.sb);
 const {g,p,e}=fixture.make();
 const weather=g.environment156;
 const bounds=g.groundBounds,y=(bounds.min+bounds.max)/2;
 const profile={outdoor:true,floor:bounds.min,
  surfacePatches:[{x:500,y,rx:90,ry:12},{x:680,y,rx:90,ry:12}]};
 E.registerScene('surface-test',profile);
 g.environmentSceneId='surface-test';
 Object.assign(p,{x:500,prevX:500,y,prevY:y});
 Object.assign(e,{x:680,prevX:680,y,prevY:y});
 g.ai=actor=>{actor.x+=1;actor.walk=1;};
 weather.setOverride({iceCover:1});
 fixture.run(g,1/60,{right:true});
 const slippery=p.x-500,enemySlip=e.x-680;
 assert(slippery>0&&slippery<1);
 assert(enemySlip>0&&enemySlip<.5);
 const before=p.x;
 fixture.run(g,1/60);
 assert(p.x>before);
 g.command('attack',{});
 const attack=p.act;
 fixture.run(g,1/60);
 assert.equal(p.iceVelocity,undefined);
 assert(attack&&p.act===attack);
});
